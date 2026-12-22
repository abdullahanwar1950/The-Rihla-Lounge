(() => {
  'use strict';

  const state = {
    preset: 'today',
    start: '',
    end: '',
    report: 'daily-sales',
    search: '',
    page: 1,
    pageSize: 10,
    sortColumn: 0,
    sortDirection: 'asc',
    lastDataset: null,
    charts: {}
  };

  function api() {
    return window.RihlaPosAPI || null;
  }

  function dateKey(value) {
    const d = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(d.getTime())) return '';
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function shiftDate(key, delta) {
    const [y, m, d] = key.split('-').map(Number);
    const value = new Date(y, m - 1, d);
    value.setDate(value.getDate() + delta);
    return dateKey(value);
  }

  function resolvePeriod(preset = state.preset) {
    const today = dateKey(new Date());
    if (preset === 'yesterday') {
      const day = shiftDate(today, -1);
      return { start: day, end: day, label: 'Yesterday' };
    }
    if (preset === 'last7') {
      return { start: shiftDate(today, -6), end: today, label: 'Last 7 Days' };
    }
    if (preset === 'month') {
      return { start: `${today.slice(0, 7)}-01`, end: today, label: 'This Month' };
    }
    if (preset === 'custom') {
      const start = state.start || today;
      const end = state.end || start;
      return { start, end, label: start === end ? start : `${start} to ${end}` };
    }
    return { start: today, end: today, label: 'Today' };
  }

  function isInPeriod(recordDate, period) {
    const key = dateKey(recordDate);
    return key && key >= period.start && key <= period.end;
  }

  function number(value) {
    const parsed = Number(value || 0);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  function roundMoney(value) {
    return Math.round((number(value) + Number.EPSILON) * 100) / 100;
  }

  function money(value) {
    return `৳ ${Math.round(number(value)).toLocaleString('en-US')}`;
  }

  function normalizePaymentMethod(method) {
    const value = String(method || '').trim();
    const lower = value.toLowerCase();
    if (lower === 'cash') return 'Cash';
    if (lower === 'card') return 'Card';
    if (lower.includes('bkash') || lower.includes('nagad')) return 'bKash / Nagad';
    if (value) return value;
    return 'Unknown';
  }

  function getPaymentSplits(order) {
    const fields = [order?.paymentSplits, order?.payments, order?.tenders, order?.paymentDetails];
    for (const field of fields) {
      if (Array.isArray(field) && field.length) {
        const splits = field
          .map(split => ({
            method: normalizePaymentMethod(split.method || split.paymentMethod || split.type),
            amount: number(split.amount ?? split.paidAmount ?? split.value)
          }))
          .filter(split => split.amount > 0);
        if (splits.length) return splits;
      }
    }
    return [{
      method: normalizePaymentMethod(order?.paymentMethod),
      amount: Math.max(0, number(order?.total) - number(order?.refundedAmount))
    }];
  }

  function completedOrders(posApi, period) {
    return (posApi.getOrders() || []).filter(order =>
      order &&
      order.status !== 'voided' &&
      isInPeriod(order.createdAt, period)
    );
  }

  function allRefunds(posApi, period) {
    const activeOrderIds = new Set((posApi.getOrders() || [])
      .filter(order => order.status !== 'voided')
      .map(order => order.id)
      .filter(Boolean));
    return (posApi.getRefunds() || []).filter(refund =>
      isInPeriod(refund.refundedAt, period) &&
      (!refund.orderId || activeOrderIds.has(refund.orderId))
    );
  }

  function refundTotalForOrders(orders, refunds) {
    const refundByOrder = new Map();
    refunds.forEach(refund => {
      refundByOrder.set(refund.orderId, (refundByOrder.get(refund.orderId) || 0) + number(refund.amount));
    });
    let total = refunds.reduce((sum, refund) => sum + number(refund.amount), 0);
    const recordedIds = new Set(refunds.map(refund => refund.orderId).filter(Boolean));
    orders.forEach(order => {
      if (recordedIds.has(order.id)) return;
      const storedRefund = number(order.refundedAmount);
      if (storedRefund > 0) total += storedRefund;
      refundByOrder.set(order.id, storedRefund);
    });
    return { total: roundMoney(total), refundByOrder };
  }

  function calculateSummary(posApi, period) {
    const allOrders = posApi.getOrders() || [];
    const orders = completedOrders(posApi, period);
    const refunds = allRefunds(posApi, period);
    const refundInfo = refundTotalForOrders(orders, refunds);
    const grossSales = roundMoney(orders.reduce((sum, order) => sum + number(order.subtotal), 0));
    const discounts = roundMoney(orders.reduce((sum, order) => sum + number(order.discountAmount), 0));
    const tax = roundMoney(orders.reduce((sum, order) => sum + number(order.taxAmount), 0));
    const netSales = roundMoney(Math.max(0, grossSales - discounts - refundInfo.total));
    const settings = posApi.getBillingSettings ? posApi.getBillingSettings() : {};
    const vatPct = number(settings.vatPct);
    const servicePct = number(settings.servicePct);
    const taxSplit = vatPct + servicePct > 0
      ? tax * vatPct / (vatPct + servicePct)
      : 0;
    return {
      grossSales,
      discounts,
      refunds: refundInfo.total,
      netSales,
      orderCount: orders.length,
      aov: orders.length ? roundMoney(netSales / orders.length) : 0,
      vat: roundMoney(taxSplit),
      serviceCharge: roundMoney(tax - taxSplit),
      tax,
      orders,
      refunds,
      allOrders
    };
  }

  function destroyChart(id) {
    if (state.charts[id]) {
      state.charts[id].destroy();
      delete state.charts[id];
    }
  }

  function chartFallback(canvasId, message) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;
    let fallback = parent.querySelector('.essential-chart-fallback');
    if (!fallback) {
      fallback = document.createElement('div');
      fallback.className = 'essential-chart-fallback absolute inset-0 flex items-center justify-center text-xs text-neutral-500';
      parent.appendChild(fallback);
    }
    fallback.textContent = message;
    fallback.classList.toggle('hidden', !message);
  }

  function renderDashboard() {
    const posApi = api();
    if (!posApi) return;
    const period = resolvePeriod();
    const summary = calculateSummary(posApi, period);

    document.getElementById('essentialReportPeriodLabel').textContent =
      `${period.label} • actual recorded transactions`;

    const kpis = [
      ['Gross Sales', money(summary.grossSales)],
      ['Net Sales', money(summary.netSales)],
      ['Total Orders', String(summary.orderCount)],
      ['Average Order Value', money(summary.aov)],
      ['Total Discounts', money(summary.discounts)],
      ['Total Refunds', money(summary.refunds)]
    ];
    document.getElementById('essentialKpiGrid').innerHTML = kpis.map(([label, value]) =>
      `<div class="rounded-xl border border-white/10 bg-dark-400/70 p-4">
        <span class="text-[10px] uppercase tracking-wider text-neutral-500">${posApi.escapeHtml(label)}</span>
        <p class="font-display text-xl font-semibold text-gold-400 mt-1">${posApi.escapeHtml(value)}</p>
      </div>`
    ).join('');

    const trendMap = new Map();
    summary.orders.forEach(order => {
      const key = dateKey(order.createdAt);
      const net = Math.max(0, number(order.subtotal) - number(order.discountAmount));
      trendMap.set(key, (trendMap.get(key) || 0) + net);
    });
    summary.refunds.forEach(refund => {
      const key = dateKey(refund.refundedAt);
      trendMap.set(key, (trendMap.get(key) || 0) - number(refund.amount));
    });
    const trendLabels = [];
    const trendValues = [];
    for (let key = period.start; key <= period.end; key = shiftDate(key, 1)) {
      trendLabels.push(key);
      trendValues.push(roundMoney(Math.max(0, trendMap.get(key) || 0)));
    }

    if (window.Chart) {
      chartFallback('essentialSalesTrendChart', '');
      const salesCtx = document.getElementById('essentialSalesTrendChart').getContext('2d');
      destroyChart('essentialSalesTrendChart');
      state.charts.essentialSalesTrendChart = new Chart(salesCtx, {
        type: 'line',
        data: { labels: trendLabels, datasets: [{ label: 'Net Sales (BDT)', data: trendValues, borderColor: '#D4AF37', backgroundColor: 'rgba(212,175,55,0.12)', fill: true, tension: 0.3 }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: '#D1D5DB' } } }, scales: { x: { ticks: { color: '#9CA3AF' }, grid: { color: 'rgba(255,255,255,0.04)' } }, y: { beginAtZero: true, ticks: { color: '#9CA3AF' }, grid: { color: 'rgba(255,255,255,0.06)' } } } }
      });
    } else {
      chartFallback('essentialSalesTrendChart', 'Chart.js is unavailable.');
    }

    const typeTotals = new Map();
    summary.orders.forEach(order => {
      const type = String(order.orderType || 'Dine-In');
      const net = Math.max(0, number(order.subtotal) - number(order.discountAmount));
      typeTotals.set(type, (typeTotals.get(type) || 0) + net);
    });
    const typeLabels = Array.from(typeTotals.keys());
    const typeValues = typeLabels.map(label => roundMoney(typeTotals.get(label)));
    if (window.Chart) {
      chartFallback('essentialOrderTypeChart', typeLabels.length ? '' : 'No completed sales in this period.');
      if (typeLabels.length) {
        const typeCtx = document.getElementById('essentialOrderTypeChart').getContext('2d');
        destroyChart('essentialOrderTypeChart');
        state.charts.essentialOrderTypeChart = new Chart(typeCtx, {
          type: 'doughnut',
          data: { labels: typeLabels, datasets: [{ data: typeValues, backgroundColor: ['#D4AF37', '#34D399', '#60A5FA', '#F87171'], borderWidth: 0 }] },
          options: { responsive: true, maintainAspectRatio: false, cutout: '65%', plugins: { legend: { position: 'bottom', labels: { color: '#D1D5DB', boxWidth: 10 } } } }
        });
      } else {
        destroyChart('essentialOrderTypeChart');
      }
    } else {
      chartFallback('essentialOrderTypeChart', 'Chart.js is unavailable.');
    }

    const paymentTotals = new Map();
    summary.orders.forEach(order => {
      getPaymentSplits(order).forEach(split => {
        paymentTotals.set(split.method, (paymentTotals.get(split.method) || 0) + split.amount);
      });
    });
    summary.refunds.forEach(refund => {
      const method = normalizePaymentMethod(refund.paymentMethod);
      paymentTotals.set(method, (paymentTotals.get(method) || 0) - number(refund.amount));
    });
    const paymentHtml = Array.from(paymentTotals.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([method, amount]) =>
        `<div class="flex items-center justify-between rounded-lg border border-white/5 bg-dark-500/50 px-3 py-2 text-xs">
          <span class="text-neutral-300">${posApi.escapeHtml(method)}</span>
          <span class="font-semibold text-white">${money(Math.max(0, amount))}</span>
        </div>`
      ).join('');
    document.getElementById('essentialPaymentBreakdown').innerHTML =
      paymentHtml || '<p class="text-xs text-neutral-500">No payment activity in this period.</p>';

    const inventory = posApi.getInventory() || [];
    const lowStock = inventory.filter(item => number(item.qty) <= number(item.min));
    document.getElementById('essentialLowStockList').innerHTML = lowStock.length
      ? lowStock.slice(0, 8).map(item => {
          const out = number(item.qty) <= 0;
          return `<div class="flex items-center justify-between rounded-lg border ${out ? 'border-red-500/25' : 'border-amber-500/25'} bg-dark-500/50 px-3 py-2 text-xs">
            <span class="text-neutral-300">${posApi.escapeHtml(item.name)}</span>
            <span class="${out ? 'text-red-300' : 'text-amber-300'}">${number(item.qty)} ${posApi.escapeHtml(item.unit || '')}</span>
          </div>`;
        }).join('')
      : '<p class="text-xs text-neutral-500">No low-stock items.</p>';

    document.getElementById('essentialRecentRefunds').innerHTML = summary.refunds.length
      ? summary.refunds.slice().sort((a, b) => String(b.refundedAt).localeCompare(String(a.refundedAt))).slice(0, 8).map(refund =>
          `<div class="flex items-start justify-between gap-3 rounded-lg border border-white/5 bg-dark-500/50 px-3 py-2 text-xs">
            <div><span class="text-gold-400">${posApi.escapeHtml(refund.orderId || '—')}</span><p class="text-neutral-500 mt-0.5">${posApi.escapeHtml(refund.reason || 'No reason')}</p></div>
            <div class="text-right"><span class="text-white">${money(refund.amount)}</span><p class="text-neutral-500 mt-0.5">${posApi.escapeHtml(refund.refundedBy || refund.soldBy || '—')}</p></div>
          </div>`
        ).join('')
      : '<p class="text-xs text-neutral-500">No refunds in this period.</p>';

    const voidEvents = (posApi.getAuditEvents() || [])
      .filter(event => event.action === 'order-voided' && isInPeriod(event.occurredAt, period))
      .sort((a, b) => String(b.occurredAt).localeCompare(String(a.occurredAt)))
      .slice(0, 8);
    document.getElementById('essentialRecentVoids').innerHTML = voidEvents.length
      ? voidEvents.map(event =>
          `<div class="flex items-start justify-between gap-3 rounded-lg border border-white/5 bg-dark-500/50 px-3 py-2 text-xs">
            <div><span class="text-red-300">${posApi.escapeHtml(event.orderId || '—')}</span><p class="text-neutral-500 mt-0.5">${posApi.escapeHtml(new Date(event.occurredAt).toLocaleString())}</p></div>
            <div class="text-right"><span class="text-white">${money(event.total)}</span><p class="text-neutral-500 mt-0.5">${posApi.escapeHtml(event.staffId || '—')}</p></div>
          </div>`
        ).join('')
      : '<p class="text-xs text-neutral-500">No voids in this period.</p>';
  }

  function buildReportDataset() {
    const posApi = api();
    const period = resolvePeriod();
    const summary = calculateSummary(posApi, period);
    const titleById = {
      'daily-sales': 'Daily Sales Summary',
      transactions: 'Sales Transaction Report',
      'item-sales': 'Item-wise Sales Report',
      payments: 'Payment Summary',
      cashier: 'Cashier Closing Report',
      'refunds-voids': 'Refund & Void Report',
      stock: 'Current Stock & Stock Movement Report',
      purchasing: 'Purchase & GRN Report'
    };
    let headers = [];
    let rows = [];

    if (state.report === 'daily-sales') {
      headers = ['Metric', 'Value'];
      rows = [
        ['Report Period', period.label],
        ['Gross Sales (BDT)', summary.grossSales],
        ['Discounts (BDT)', summary.discounts],
        ['Net Sales (BDT)', summary.netSales],
        ['VAT (BDT)', summary.vat],
        ['Service Charge (BDT)', summary.serviceCharge],
        ['Total Orders', summary.orderCount],
        ['Average Order Value (BDT)', summary.aov],
        ['Refunds (BDT)', summary.refunds]
      ];
    } else if (state.report === 'transactions') {
      headers = ['Order Number', 'Date / Time', 'Items', 'Staff', 'Order Type', 'Amount (BDT)', 'Payment', 'Status'];
      rows = summary.orders.map(order => [
        order.id || '',
        new Date(order.createdAt).toLocaleString(),
        (order.items || []).map(item => `${number(item.qty)}x ${item.name || 'Item'}`).join('; '),
        order.soldBy || '',
        order.orderType || '',
        roundMoney(number(order.total) - number(order.refundedAmount)),
        getPaymentSplits(order).map(split => `${split.method}: ${roundMoney(split.amount)}`).join(' + '),
        order.status === 'partially_refunded' ? 'Partially Refunded' : order.status === 'refunded' ? 'Refunded' : 'Completed'
      ]);
    } else if (state.report === 'item-sales') {
      const itemMap = new Map();
      summary.orders.forEach(order => {
        (order.items || []).forEach(item => {
          const name = String(item.name || 'Custom Item');
          const key = `${item.menuItemId || ''}|${name}`;
          const current = itemMap.get(key) || { item: name, category: item.category || 'Menu', quantity: 0, revenue: 0 };
          const quantity = number(item.qty);
          current.quantity += quantity;
          current.revenue += roundMoney(number(item.price) * quantity);
          itemMap.set(key, current);
        });
      });
      headers = ['Item', 'Category', 'Quantity Sold', 'Revenue (BDT)'];
      rows = Array.from(itemMap.values()).map(row => [row.item, row.category, row.quantity, roundMoney(row.revenue)]);
    } else if (state.report === 'payments') {
      const paymentMap = new Map();
      summary.orders.forEach(order => {
        getPaymentSplits(order).forEach(split => {
          const row = paymentMap.get(split.method) || { method: split.method, collected: 0, refunds: 0, count: 0 };
          row.collected += split.amount;
          row.count += 1;
          paymentMap.set(split.method, row);
        });
      });
      summary.refunds.forEach(refund => {
        const method = normalizePaymentMethod(refund.paymentMethod);
        const row = paymentMap.get(method) || { method, collected: 0, refunds: 0, count: 0 };
        row.refunds += number(refund.amount);
        paymentMap.set(method, row);
      });
      headers = ['Payment Method', 'Transactions / Splits', 'Collections (BDT)', 'Refunds (BDT)', 'Net Collection (BDT)', 'Split Supported'];
      rows = Array.from(paymentMap.values()).map(row => [
        row.method,
        row.count,
        roundMoney(row.collected),
        roundMoney(row.refunds),
        roundMoney(Math.max(0, row.collected - row.refunds)),
        'Yes'
      ]);
    } else if (state.report === 'cashier') {
      const cashSales = new Map();
      summary.orders.forEach(order => {
        const staff = order.soldBy || 'Unknown';
        let cashAmount = 0;
        getPaymentSplits(order).forEach(split => {
          if (split.method === 'Cash') cashAmount += split.amount;
        });
        cashSales.set(staff, (cashSales.get(staff) || 0) + cashAmount);
      });
      const cashRefunds = new Map();
      summary.refunds.forEach(refund => {
        if (normalizePaymentMethod(refund.paymentMethod) === 'Cash') {
          const staff = refund.refundedBy || refund.soldBy || 'Unknown';
          cashRefunds.set(staff, (cashRefunds.get(staff) || 0) + number(refund.amount));
        }
      });
      const closings = (posApi.getCashClosings() || []).filter(closing => isInPeriod(closing.closingDate, period));
      const staffSet = new Set([...cashSales.keys(), ...cashRefunds.keys(), ...closings.map(closing => closing.staffId)]);
      headers = ['Date', 'Cashier', 'Opening Cash', 'Cash Sales', 'Refunds', 'Expenses', 'Expected Closing', 'Actual Closing', 'Variance'];
      rows = Array.from(staffSet).sort().map(staff => {
        const closing = closings.find(item => item.staffId === staff) || {};
        const cashSale = roundMoney(cashSales.get(staff) || 0);
        const refund = roundMoney(cashRefunds.get(staff) || 0);
        const opening = number(closing.openingCash);
        const expenses = number(closing.expenses);
        const expected = closing.expectedClosingCash !== undefined
          ? number(closing.expectedClosingCash)
          : roundMoney(opening + cashSale - refund - expenses);
        const actual = number(closing.actualClosingCash);
        const variance = closing.actualClosingCash !== undefined
          ? roundMoney(actual - expected)
          : 0;
        return [closing.closingDate || period.end, staff, opening, cashSale, refund, expenses, expected,
          closing.actualClosingCash !== undefined ? actual : '',
          closing.actualClosingCash !== undefined ? variance : 'Not recorded'];
      });
      if (!rows.length) {
        rows = [[period.end, 'No cash activity', 0, 0, 0, 0, 0, '', 'Not recorded']];
      }
    } else if (state.report === 'refunds-voids') {
      headers = ['Type', 'Reference', 'Date / Time', 'Amount (BDT)', 'Reason', 'Responsible Staff', 'Approval'];
      rows = [];
      summary.refunds.forEach(refund => rows.push([
        'Refund',
        refund.orderId || refund.id || '',
        new Date(refund.refundedAt).toLocaleString(),
        number(refund.amount),
        refund.reason || '',
        refund.refundedBy || refund.soldBy || '',
        refund.approvedBy || 'Recorded'
      ]));
      (posApi.getAuditEvents() || []).filter(event =>
        event.action === 'order-voided' && isInPeriod(event.occurredAt, period)
      ).forEach(event => rows.push([
        'Void',
        event.orderId || '',
        new Date(event.occurredAt).toLocaleString(),
        number(event.total),
        event.details?.reason || '',
        event.staffId || '',
        event.approvedBy || 'Management Approval'
      ]));
    } else if (state.report === 'stock') {
      const inventory = posApi.getInventory() || [];
      const ledger = posApi.getStockLedger() || [];
      headers = ['Item', 'Unit', 'Current Balance', 'Stock IN', 'Stock OUT', 'Adjustments', 'Low Stock', 'Status'];
      rows = inventory.map(item => {
        const movements = ledger.filter(entry =>
          entry.inventoryId === item.id && isInPeriod(entry.timestamp, period)
        );
        let stockIn = 0;
        let stockOut = 0;
        let adjustments = 0;
        movements.forEach(entry => {
          const change = number(entry.qtyChange);
          if (change > 0) stockIn += change;
          if (change < 0) stockOut += Math.abs(change);
          if (['STOCK_ADJUSTMENT', 'PHYSICAL_COUNT', 'WASTAGE_ADJUSTMENT'].includes(entry.type)) adjustments += change;
        });
        const qty = number(item.qty);
        const low = qty <= number(item.min);
        return [
          item.name || '',
          item.unit || '',
          qty,
          roundMoney(stockIn),
          roundMoney(stockOut),
          roundMoney(adjustments),
          qty <= number(item.min) ? 'Yes' : 'No',
          qty <= 0 ? 'Out of Stock' : low ? 'Low Stock' : 'In Stock'
        ];
      });
    } else if (state.report === 'purchasing') {
      const vendors = new Map((posApi.getVendors() || []).map(vendor => [vendor.id, vendor.name]));
      const purchaseOrders = posApi.getPurchaseOrders() || [];
      const grns = posApi.getGoodsReceivedNotes() || [];
      headers = ['Supplier', 'PO', 'Ordered Qty', 'Received Qty', 'Accepted Qty', 'Rejected Qty', 'Purchase Value (BDT)', 'Status'];
      rows = [];
      const poMap = new Map(purchaseOrders.map(order => [order.id, order]));
      const grnsInPeriod = grns.filter(note => isInPeriod(note.receivedAt, period));
      grnsInPeriod.forEach(note => {
        const po = note.poId ? poMap.get(note.poId) : null;
        let ordered = 0;
        let received = 0;
        let accepted = 0;
        let rejected = 0;
        let value = 0;
        (note.items || []).forEach(item => {
          const acceptedQty = number(item.acceptedQty);
          const rejectedQty = number(item.rejectedQty);
          const receivedQty = acceptedQty + rejectedQty;
          ordered += number(item.orderedQty);
          received += receivedQty;
          accepted += acceptedQty;
          rejected += rejectedQty;
          value += acceptedQty * number(item.unitCost);
        });
        rows.push([
          vendors.get(note.vendorId) || 'Unknown supplier',
          po?.poNumber || 'Direct Purchase',
          ordered,
          received,
          accepted,
          rejected,
          roundMoney(value),
          po?.status || 'Received'
        ]);
      });
      purchaseOrders.filter(order => isInPeriod(order.createdAt, period) && !grnsInPeriod.some(note => note.poId === order.id)).forEach(order => {
        let ordered = 0;
        (order.items || []).forEach(item => { ordered += number(item.orderedQty); });
        rows.push([
          vendors.get(order.vendorId) || 'Unknown supplier',
          order.poNumber || '',
          ordered,
          0,
          0,
          0,
          0,
          order.status || ''
        ]);
      });
    }

    return { title: titleById[state.report] || 'Report', period, headers, rows };
  }

  function escapeCsv(value) {
    const text = String(value ?? '');
    const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
    return `"${safe.replace(/"/g, '""')}"`;
  }

  function downloadCsv(dataset) {
    const lines = [
      dataset.headers.map(escapeCsv).join(','),
      ...dataset.rows.map(row => row.map(escapeCsv).join(','))
    ];
    const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Rihla-${state.report}-${dataset.period.start}-to-${dataset.period.end}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function downloadXlsx(dataset) {
    const posApi = api();
    if (!posApi?.buildXlsxWorkbook) return;
    const blob = posApi.buildXlsxWorkbook([{ name: dataset.title.slice(0, 31), rows: [dataset.headers, ...dataset.rows] }]);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Rihla-${state.report}-${dataset.period.start}-to-${dataset.period.end}.xlsx`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function printDataset(dataset) {
    const posApi = api();
    const esc = posApi?.escapeHtml || (value => String(value ?? ''));
    const win = window.open('', '_blank', 'width=960,height=700');
    if (!win) {
      posApi?.showToast('Allow popups to open the print-friendly report.');
      return;
    }
    const head = dataset.headers.map(header => `<th>${esc(header)}</th>`).join('');
    const body = dataset.rows.map(row => `<tr>${row.map(cell => `<td>${esc(cell)}</td>`).join('')}</tr>`).join('');
    win.document.write(`<!DOCTYPE html><html><head><title>${esc(dataset.title)}</title><style>@page{size:A4;margin:12mm}body{font-family:Arial,sans-serif;color:#111;padding:16px}h1{font-size:18px;margin:0 0 4px}p{font-size:11px;color:#555;margin:0 0 14px}table{width:100%;border-collapse:collapse;font-size:10px}th,td{border:1px solid #ccc;padding:5px;text-align:left}th{background:#f1dfad}thead{display:table-header-group}tr{break-inside:avoid}</style></head><body><h1>The Rihla Lounge — ${esc(dataset.title)}</h1><p>Period: ${esc(dataset.period.label)} (${esc(dataset.period.start)} to ${esc(dataset.period.end)})</p><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table><script>window.onload=()=>window.print();<\/script></body></html>`);
    win.document.close();
  }

  function applyReportFilter(dataset) {
    const query = state.search.trim().toLowerCase();
    let filtered = query
      ? dataset.rows.filter(row => row.some(cell => String(cell ?? '').toLowerCase().includes(query)))
      : dataset.rows.slice();
    if (state.sortColumn >= 0) {
      const column = state.sortColumn;
      filtered.sort((a, b) => {
        const left = String(a[column] ?? '').toLowerCase();
        const right = String(b[column] ?? '').toLowerCase();
        const leftNum = Number(a[column]);
        const rightNum = Number(b[column]);
        const result = Number.isFinite(leftNum) && Number.isFinite(rightNum)
          ? leftNum - rightNum
          : left.localeCompare(right);
        return state.sortDirection === 'asc' ? result : -result;
      });
    }
    return filtered;
  }

  function renderReportTable() {
    const posApi = api();
    if (!posApi) return;
    const dataset = buildReportDataset();
    state.lastDataset = dataset;
    const filtered = applyReportFilter(dataset);
    const totalPages = Math.max(1, Math.ceil(filtered.length / state.pageSize));
    state.page = Math.min(state.page, totalPages);
    const start = (state.page - 1) * state.pageSize;
    const paged = filtered.slice(start, start + state.pageSize);

    const head = dataset.headers.map((header, index) =>
      `<th class="py-3 px-3 cursor-pointer whitespace-nowrap" data-sort="${index}">
        ${posApi.escapeHtml(header)}
        ${state.sortColumn === index ? (state.sortDirection === 'asc' ? ' ▲' : ' ▼') : ''}
      </th>`
    ).join('');
    const body = paged.length
      ? paged.map(row =>
          `<tr class="border-t border-white/5 hover:bg-white/[0.02]">${row.map(cell =>
            `<td class="py-2.5 px-3 text-xs text-neutral-300 align-top">${posApi.escapeHtml(cell)}</td>`
          ).join('')}</tr>`
        ).join('')
      : `<tr><td colspan="${dataset.headers.length}" class="py-10 text-center text-neutral-500 text-sm">No records found for this report period.</td></tr>`;
    document.getElementById('essentialReportTable').innerHTML =
      `<table class="w-full text-left text-sm"><thead class="border-b border-white/10 text-[10px] uppercase tracking-wider text-neutral-500 bg-dark-500/60"><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
    document.getElementById('essentialReportCount').textContent =
      `${filtered.length} ${filtered.length === 1 ? 'record' : 'records'} • ${dataset.period.label}`;
    document.getElementById('essentialReportPage').textContent = `Page ${state.page} of ${totalPages}`;
    document.getElementById('essentialReportPrev').disabled = state.page <= 1;
    document.getElementById('essentialReportNext').disabled = state.page >= totalPages;

    const cashierEntry = document.getElementById('cashierClosingEntry');
    cashierEntry.classList.toggle('hidden', state.report !== 'cashier');
  }

  function bindEvents() {
    document.querySelectorAll('.essential-date-preset').forEach(button => {
      button.addEventListener('click', () => {
        state.preset = button.dataset.preset;
        document.querySelectorAll('.essential-date-preset').forEach(item => {
          const active = item === button;
          item.classList.toggle('border-gold-500/40', active);
          item.classList.toggle('bg-gold-500/15', active);
          item.classList.toggle('text-gold-400', active);
          item.classList.toggle('border-white/10', !active);
          item.classList.toggle('text-neutral-300', !active);
        });
        state.page = 1;
        renderDashboard();
        renderReportTable();
      });
    });

    document.getElementById('essentialReportApplyRange')?.addEventListener('click', () => {
      const start = document.getElementById('essentialReportStart').value;
      const end = document.getElementById('essentialReportEnd').value;
      if (!start || !end || start > end) return;
      state.preset = 'custom';
      state.start = start;
      state.end = end;
      state.page = 1;
      document.querySelectorAll('.essential-date-preset').forEach(item => {
        item.classList.remove('border-gold-500/40', 'bg-gold-500/15', 'text-gold-400');
        item.classList.add('border-white/10', 'text-neutral-300');
      });
      renderDashboard();
      renderReportTable();
    });

    document.querySelectorAll('.essential-report-tab').forEach(button => {
      button.addEventListener('click', () => {
        state.report = button.dataset.report;
        state.page = 1;
        state.sortColumn = 0;
        state.sortDirection = 'asc';
        document.querySelectorAll('.essential-report-tab').forEach(item => {
          const active = item === button;
          item.classList.toggle('border-gold-500/40', active);
          item.classList.toggle('bg-gold-500/15', active);
          item.classList.toggle('text-gold-400', active);
          item.classList.toggle('border-white/10', !active);
          item.classList.toggle('text-neutral-300', !active);
        });
        renderReportTable();
      });
    });

    document.getElementById('essentialReportSearch')?.addEventListener('input', event => {
      state.search = event.target.value;
      state.page = 1;
      renderReportTable();
    });
    document.getElementById('essentialPageSize')?.addEventListener('change', event => {
      state.pageSize = Number(event.target.value);
      state.page = 1;
      renderReportTable();
    });
    document.getElementById('essentialReportPrev')?.addEventListener('click', () => {
      state.page = Math.max(1, state.page - 1);
      renderReportTable();
    });
    document.getElementById('essentialReportNext')?.addEventListener('click', () => {
      state.page += 1;
      renderReportTable();
    });
    document.getElementById('essentialReportTable')?.addEventListener('click', event => {
      const header = event.target.closest('[data-sort]');
      if (!header) return;
      const column = Number(header.dataset.sort);
      if (state.sortColumn === column) {
        state.sortDirection = state.sortDirection === 'asc' ? 'desc' : 'asc';
      } else {
        state.sortColumn = column;
        state.sortDirection = 'asc';
      }
      renderReportTable();
    });
    document.querySelectorAll('.essential-report-action').forEach(button => {
      button.addEventListener('click', () => {
        if (!state.lastDataset) return;
        if (button.dataset.action === 'csv') downloadCsv(state.lastDataset);
        if (button.dataset.action === 'xlsx') downloadXlsx(state.lastDataset);
        if (button.dataset.action === 'print') printDataset(state.lastDataset);
      });
    });

    document.getElementById('cashierClosingForm')?.addEventListener('submit', event => {
      event.preventDefault();
      const posApi = api();
      if (!posApi?.saveCashClosing) return;
      const period = resolvePeriod();
      const closingDate = document.getElementById('cashierClosingDate').value;
      const staffId = document.getElementById('cashierClosingStaff').value.trim();
      const openingCash = number(document.getElementById('cashierOpeningCash').value);
      const expenses = number(document.getElementById('cashierExpenses').value);
      const actualClosingCash = number(document.getElementById('cashierActualClosing').value);
      if (!closingDate || !staffId) return;

      let cashSales = 0;
      let cashRefunds = 0;
      (posApi.getOrders() || []).filter(order =>
        order.status !== 'voided' && dateKey(order.createdAt) === closingDate
      ).forEach(order => {
        getPaymentSplits(order).forEach(split => {
          if (split.method === 'Cash' && (order.soldBy || 'Unknown') === staffId) cashSales += split.amount;
        });
      });
      (posApi.getRefunds() || []).filter(refund =>
        dateKey(refund.refundedAt) === closingDate &&
        normalizePaymentMethod(refund.paymentMethod) === 'Cash'
      ).forEach(refund => {
        if ((refund.refundedBy || refund.soldBy || 'Unknown') === staffId) cashRefunds += number(refund.amount);
      });
      const expectedClosingCash = roundMoney(openingCash + cashSales - cashRefunds - expenses);
      posApi.saveCashClosing({
        closingDate,
        staffId,
        openingCash,
        cashSales,
        refunds: cashRefunds,
        expenses,
        expectedClosingCash,
        actualClosingCash,
        variance: roundMoney(actualClosingCash - expectedClosingCash)
      });
      posApi.showToast('Cashier closing recorded.');
      renderDashboard();
      renderReportTable();
    });

    document.getElementById('cashierClosingDate')?.addEventListener('focus', event => {
      if (!event.target.value) event.target.value = dateKey(new Date());
    });
  }

  function initialize() {
    const posApi = api();
    if (!posApi) {
      setTimeout(initialize, 50);
      return;
    }
    const today = dateKey(new Date());
    document.getElementById('essentialReportStart').value = today;
    document.getElementById('essentialReportEnd').value = today;
    document.getElementById('cashierClosingDate').value = today;
    document.getElementById('cashierClosingStaff').value = posApi.getStaffId() || '';
    bindEvents();
    renderDashboard();
    renderReportTable();
  }

  document.addEventListener('DOMContentLoaded', () => setTimeout(initialize, 100));
})();

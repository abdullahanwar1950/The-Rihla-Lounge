(() => {
  'use strict';

  const uiState = {
    view: 'basic', // 'basic' | 'advanced'
    preset: 'today', // 'today' | 'yesterday' | 'last7' | 'mtd' | 'all' | 'custom'
    customStart: '',
    customEnd: '',
    compare: true,
    initialized: false,
    charts: {}
  };

  function getApi() {
    return window.RihlaPosAPI || null;
  }

  function getAnalytics() {
    return window.RihlaAnalytics || null;
  }

  function destroyChart(id) {
    if (uiState.charts[id]) {
      uiState.charts[id].destroy();
      delete uiState.charts[id];
    }
  }

  function formatDeltaBadge(deltaPct, invertGood = false) {
    if (!uiState.compare) return '';
    if (deltaPct === null) {
      return `<span class="inline-block text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-neutral-400 ml-1">New</span>`;
    }
    const rounded = deltaPct.toFixed(1);
    const isPositive = deltaPct > 0.05;
    const isNegative = deltaPct < -0.05;
    if (!isPositive && !isNegative) {
      return `<span class="inline-block text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-neutral-400 ml-1">0.0%</span>`;
    }
    const good = invertGood ? isNegative : isPositive;
    const cls = good ? 'bg-emerald-500/15 text-emerald-300' : 'bg-red-500/15 text-red-300';
    const arrow = isPositive ? '▲ +' : '▼ ';
    return `<span class="inline-block text-[10px] px-1.5 py-0.5 rounded ${cls} ml-1">${arrow}${rounded}%</span>`;
  }

  function chartFallbackMessage(canvasId, message) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;
    let fallback = parent.querySelector('.chart-fallback-msg');
    if (!fallback) {
      fallback = document.createElement('div');
      fallback.className = 'chart-fallback-msg absolute inset-0 flex items-center justify-center text-xs text-neutral-500 text-center px-4';
      parent.appendChild(fallback);
    }
    fallback.textContent = message;
    fallback.classList.toggle('hidden', !message);
  }

  // ==========================================================================
  // EXPORT HELPERS (CSV, EXCEL, PDF) FOR EVERY REPORT
  // ==========================================================================
  function triggerBlobDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function csvCell(val) {
    const str = String(val ?? '');
    const safe = /^[=+\-@]/.test(str) ? `'${str}` : str;
    return `"${safe.replace(/"/g, '""')}"`;
  }

  function exportCsv(headers, rows, filename) {
    const lines = [headers.map(csvCell).join(','), ...rows.map(r => r.map(csvCell).join(','))];
    const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], { type: 'text/csv;charset=utf-8;' });
    triggerBlobDownload(blob, filename);
  }

  function exportXlsx(sheetName, headers, rows, filename) {
    const api = getApi();
    if (!api?.buildXlsxWorkbook) return;
    const blob = api.buildXlsxWorkbook([{ name: sheetName.slice(0, 31), rows: [headers, ...rows] }]);
    triggerBlobDownload(blob, filename);
  }

  function exportPdf(title, subtitle, headers, rows, filename) {
    const api = getApi();
    const esc = api?.escapeHtml || (v => String(v ?? ''));
    if (window.jspdf && typeof window.jspdf.jsPDF === 'function') {
      const doc = new window.jspdf.jsPDF({ orientation: headers.length > 6 ? 'landscape' : 'portrait' });
      doc.setFontSize(14);
      doc.text(`The Rihla Lounge — ${title}`, 14, 16);
      doc.setFontSize(9);
      doc.setTextColor(110);
      doc.text(subtitle, 14, 22);
      if (typeof doc.autoTable === 'function') {
        doc.autoTable({
          startY: 27,
          head: [headers],
          body: rows.map(r => r.map(c => String(c ?? ''))),
          styles: { fontSize: 8 },
          headStyles: { fillColor: [200, 169, 81], textColor: [15, 15, 15] }
        });
      }
      doc.save(filename);
      return;
    }

    // Offline printable PDF fallback when jsPDF CDN is unreachable
    const win = window.open('', '_blank', 'width=960,height=700');
    if (!win) {
      api?.showToast('Allow popups or connect to internet for PDF export.');
      return;
    }
    const headHtml = headers.map(h => `<th>${esc(h)}</th>`).join('');
    const bodyHtml = rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('');
    win.document.write(`<!DOCTYPE html><html><head><title>${esc(title)}</title><style>body{font-family:sans-serif;padding:24px;color:#111}h1{margin:0 0 4px;font-size:18px}p{margin:0 0 16px;font-size:12px;color:#555}table{width:100%;border-collapse:collapse;font-size:11px}th,td{border:1px solid #ddd;padding:6px 8px;text-align:left}th{background:#f5e6b3}</style></head><body><h1>The Rihla Lounge — ${esc(title)}</h1><p>${esc(subtitle)}</p><table><thead><tr>${headHtml}</tr></thead><tbody>${bodyHtml}</tbody></table><script>window.onload=function(){window.print();};</script></body></html>`);
    win.document.close();
  }

  // Latest computed datasets cached for instant per-report exports
  let lastSnapshot = null;

  function handleReportExport(reportId, format) {
    const api = getApi();
    if (!lastSnapshot || !api) return;
    const { period, summary, salesTrend, channels, heatmap, paymentAudit, menuMatrix, primeCost, variance, retentionForecast } = lastSnapshot;
    const slug = `${reportId}-${period.start}-to-${period.end}`;

    let title = 'Report';
    let headers = [];
    let rows = [];

    if (reportId === 'sales-trend') {
      title = 'Sales Trend Analysis';
      headers = ['Bucket', 'Current Net Sales (BDT)', ...(uiState.compare ? ['Previous Net Sales (BDT)'] : [])];
      rows = salesTrend.labels.map((lbl, idx) => [
        lbl,
        salesTrend.currentSeries[idx] || 0,
        ...(uiState.compare ? [salesTrend.previousSeries[idx] || 0] : [])
      ]);
      rows.push(['SUMMARY Gross Sales', Math.round(summary.grossSales), ...(uiState.compare ? [''] : [])]);
      rows.push(['SUMMARY Net Sales', Math.round(summary.netSales), ...(uiState.compare ? [''] : [])]);
      rows.push(['SUMMARY Discounts', Math.round(summary.discounts), ...(uiState.compare ? [''] : [])]);
      rows.push(['SUMMARY Taxes', Math.round(summary.taxes), ...(uiState.compare ? [''] : [])]);
      rows.push(['SUMMARY AOV', Math.round(summary.aov), ...(uiState.compare ? [''] : [])]);
    } else if (reportId === 'channels') {
      title = 'Order Channel Distribution';
      headers = ['Channel', 'Orders', 'Net Sales (BDT)', 'Share %', 'AOV (BDT)', ...(uiState.compare ? ['Prior Net Sales (BDT)'] : [])];
      rows = channels.map(c => [
        c.channel,
        c.count,
        Math.round(c.netSales),
        c.sharePct.toFixed(1),
        Math.round(c.aov),
        ...(uiState.compare ? [Math.round(c.prevNetSales)] : [])
      ]);
    } else if (reportId === 'heatmap') {
      title = 'Peak Hours Heatmap (7x24)';
      headers = ['Day', ...Array.from({ length: 24 }, (_, h) => `${String(h).padStart(2, '0')}:00`)];
      rows = heatmap.dayLabels.map((day, dIdx) => [
        day,
        ...heatmap.grid[dIdx].map(cell => cell.count)
      ]);
    } else if (reportId === 'payment-audit') {
      title = 'Payment & Audit Summary';
      headers = ['Record Type', 'Method / Staff', 'Count', 'Detail / Refunds', 'Amount (BDT)'];
      rows = [
        ...paymentAudit.paymentBreakdown.map(p => ['Payment Tender', p.method, p.count, `Refunded ${Math.round(p.refunded)}`, Math.round(p.netCollected)]),
        ...paymentAudit.staffAuditSummary.map(s => ['Staff Audit', s.staffId, s.voidCount + s.refundCount + s.highDiscountCount, `Voids:${s.voidCount} Refunds:${s.refundCount} HighDisc:${s.highDiscountCount}`, Math.round(s.voidAmount + s.refundAmount + s.highDiscountAmount)])
      ];
    } else if (reportId === 'menu-matrix') {
      title = 'Menu Engineering Matrix';
      headers = ['Item Name', 'Category', 'Qty Sold', 'Revenue (BDT)', 'COGS (BDT)', 'Profit (BDT)', 'Margin %', 'Quadrant', 'Recommendation'];
      rows = menuMatrix.items.map(i => [
        i.name, i.category, i.qtySold, Math.round(i.revenue), Math.round(i.cogs), Math.round(i.profit), i.marginPct.toFixed(1), i.quadrant, i.recommendation
      ]);
    } else if (reportId === 'prime-cost') {
      title = 'Prime Cost Trend Analysis';
      headers = ['Date', 'Net Sales (BDT)', 'Ingredient Cost (BDT)', 'Labor Cost (BDT)', 'Prime Cost (BDT)', 'Food Cost %', 'Labor Cost %', 'Prime Cost %'];
      rows = primeCost.series.map(d => [
        d.date, Math.round(d.netSales), Math.round(d.ingredientCost), Math.round(d.laborCost), Math.round(d.primeCost), d.foodCostPct.toFixed(1), d.laborCostPct.toFixed(1), d.primeCostPct.toFixed(1)
      ]);
    } else if (reportId === 'inventory-variance') {
      title = 'Inventory Variance & Wastage';
      headers = ['Ingredient', 'Unit', 'Theoretical Usage', 'Actual Usage', 'Wastage', 'Physical Variance', 'Discrepancy', 'Shrinkage %', 'Variance Cost (BDT)'];
      rows = variance.map(r => [
        r.name, r.unit, r.theoreticalUsage.toFixed(3), r.actualUsage.toFixed(3), r.wastageQty.toFixed(3), r.physicalVarianceQty.toFixed(3), r.varianceQty.toFixed(3), r.shrinkagePct.toFixed(1), Math.round(r.varianceCost)
      ]);
    } else if (reportId === 'retention-forecast') {
      title = 'Customer Retention & 7-Day Forecast';
      headers = ['Type', 'Date', 'New / Actual (BDT)', 'Returning / Projected (BDT)'];
      rows = [
        ...retentionForecast.retentionSeries.map(r => ['Retention', r.date, r.newCount, r.returningCount]),
        ...retentionForecast.historySeries.map(h => ['Actual Net Sales', h.date, h.netSales, '']),
        ...retentionForecast.forecastSeries.map(f => ['7-Day Forecast', f.date, '', f.projectedSales])
      ];
    }

    if (format === 'csv') {
      exportCsv(headers, rows, `Rihla-${slug}.csv`);
      api.showToast(`${title} CSV downloaded.`);
    } else if (format === 'xlsx') {
      exportXlsx(title, headers, rows, `Rihla-${slug}.xlsx`);
      api.showToast(`${title} Excel (.xlsx) downloaded.`);
    } else if (format === 'pdf') {
      exportPdf(title, `Period: ${period.label} (${period.start} to ${period.end})`, headers, rows, `Rihla-${slug}.pdf`);
    }
  }

  // ==========================================================================
  // RENDERERS
  // ==========================================================================
  function renderSmartInsights(alerts, esc) {
    const panel = document.getElementById('analyticsAlertsPanel');
    if (!panel) return;
    const styles = {
      danger: 'border-red-500/35 bg-red-500/10 text-red-200',
      warning: 'border-amber-500/35 bg-amber-500/10 text-amber-200',
      info: 'border-blue-500/30 bg-blue-500/10 text-blue-200',
      success: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
    };
    const icons = {
      danger: 'lucide:alert-octagon',
      warning: 'lucide:alert-triangle',
      info: 'lucide:info',
      success: 'lucide:check-circle-2'
    };
    panel.innerHTML = alerts.map(a => `
      <div class="rounded-xl border px-4 py-3 flex items-start gap-2.5 text-xs ${styles[a.severity] || styles.info}">
        <span class="iconify flex-shrink-0 mt-0.5" data-icon="${icons[a.severity] || 'lucide:info'}" data-width="15"></span>
        <div>
          <p class="font-semibold">${esc(a.title)}</p>
          <p class="opacity-85 mt-0.5 leading-relaxed">${esc(a.message)}</p>
        </div>
      </div>
    `).join('');
  }

  function renderSalesTrendSection(summary, prevSummary, trend, api) {
    const kpiBox = document.getElementById('basicSalesKpis');
    const esc = api.escapeHtml;
    const kpis = [
      { label: 'Gross Sales', val: api.formatMoney(summary.grossSales), delta: getAnalytics().pctDelta(summary.grossSales, prevSummary.grossSales), invert: false, accent: 'text-white' },
      { label: 'Net Sales', val: api.formatMoney(summary.netSales), delta: getAnalytics().pctDelta(summary.netSales, prevSummary.netSales), invert: false, accent: 'text-gold-400' },
      { label: 'Discounts', val: api.formatMoney(summary.discounts), delta: getAnalytics().pctDelta(summary.discounts, prevSummary.discounts), invert: true, accent: 'text-amber-300' },
      { label: 'Taxes (VAT/Svc)', val: api.formatMoney(summary.taxes), delta: getAnalytics().pctDelta(summary.taxes, prevSummary.taxes), invert: false, accent: 'text-white' },
      { label: 'Avg Order Value', val: api.formatMoney(summary.aov), delta: getAnalytics().pctDelta(summary.aov, prevSummary.aov), invert: false, accent: 'text-emerald-300' }
    ];
    kpiBox.innerHTML = kpis.map(k => `
      <div class="rounded-xl border border-white/10 bg-dark-500/60 p-3.5">
        <span class="text-[10px] uppercase tracking-wider text-neutral-500">${esc(k.label)}</span>
        <p class="font-display text-xl font-semibold ${k.accent} mt-1">${esc(k.val)}</p>
        <div class="mt-1">${formatDeltaBadge(k.delta, k.invert)}</div>
      </div>
    `).join('');

    document.getElementById('salesTrendSubtitle').textContent = `${trend.granularity === 'hourly' ? 'Hourly' : 'Daily'} net sales • ${summary.orderCount} order(s), ${summary.customers} guest(s)`;

    destroyChart('salesTrend');
    if (typeof window.Chart === 'undefined') {
      chartFallbackMessage('chartSalesTrend', 'Chart.js is unavailable offline. Export CSV/Excel or connect to internet to view charts.');
      return;
    }
    chartFallbackMessage('chartSalesTrend', '');

    const datasets = [{
      label: 'Current Period (৳)',
      data: trend.currentSeries,
      borderColor: '#D4AF37',
      backgroundColor: 'rgba(212, 175, 55, 0.16)',
      fill: true,
      tension: 0.35,
      borderWidth: 2,
      pointRadius: 2.5
    }];

    if (uiState.compare && trend.previousSeries.length) {
      datasets.push({
        label: 'Previous Period (৳)',
        data: trend.previousSeries,
        borderColor: '#94A3B8',
        borderDash: [5, 5],
        fill: false,
        tension: 0.35,
        borderWidth: 1.5,
        pointRadius: 1.5
      });
    }

    const ctx = document.getElementById('chartSalesTrend').getContext('2d');
    uiState.charts.salesTrend = new window.Chart(ctx, {
      type: 'line',
      data: { labels: trend.labels, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: { legend: { labels: { color: '#D1D5DB', font: { size: 11 } } } },
        scales: {
          x: { ticks: { color: '#9CA3AF', maxRotation: 0, autoSkip: true }, grid: { color: 'rgba(255,255,255,0.04)' } },
          y: { beginAtZero: true, ticks: { color: '#9CA3AF' }, grid: { color: 'rgba(255,255,255,0.06)' } }
        }
      }
    });
  }

  function renderChannelSection(channels, api) {
    const esc = api.escapeHtml;
    const tbl = document.getElementById('channelDistTable');
    const colors = ['#D4AF37', '#38BDF8', '#34D399', '#F472B6'];

    tbl.innerHTML = channels.map((c, idx) => `
      <div class="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-dark-500/60 border border-white/5">
        <div class="flex items-center gap-2 min-w-0">
          <span class="w-2.5 h-2.5 rounded-full flex-shrink-0" style="background:${colors[idx % colors.length]}"></span>
          <span class="font-medium text-white">${esc(c.channel)}</span>
          <span class="text-neutral-500">(${c.count} · ${c.sharePct.toFixed(0)}%)</span>
        </div>
        <div class="text-right whitespace-nowrap">
          <span class="font-semibold text-white">${api.formatMoney(c.netSales)}</span>
          ${formatDeltaBadge(c.deltaPct)}
        </div>
      </div>
    `).join('');

    destroyChart('channelDist');
    if (typeof window.Chart === 'undefined') {
      chartFallbackMessage('chartChannelDist', 'Chart.js is unavailable offline.');
      return;
    }
    const totalOrders = channels.reduce((s, c) => s + c.count, 0);
    if (!totalOrders) {
      chartFallbackMessage('chartChannelDist', 'No orders in selected period.');
      return;
    }
    chartFallbackMessage('chartChannelDist', '');

    const ctx = document.getElementById('chartChannelDist').getContext('2d');
    uiState.charts.channelDist = new window.Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: channels.map(c => c.channel),
        datasets: [{
          data: channels.map(c => Math.round(c.netSales)),
          backgroundColor: colors,
          borderColor: '#111111',
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '62%',
        plugins: { legend: { position: 'bottom', labels: { color: '#D1D5DB', font: { size: 11 } } } }
      }
    });
  }

  function renderHeatmapSection(heatmap, api) {
    const gridEl = document.getElementById('peakHoursHeatmapGrid');
    const summaryEl = document.getElementById('peakHoursTopSummary');
    const esc = api.escapeHtml;
    const max = heatmap.maxCount || 1;

    const headerCells = Array.from({ length: 24 }, (_, h) =>
      `<th class="text-[9px] font-normal text-neutral-500 px-0.5 py-1 text-center">${String(h).padStart(2, '0')}</th>`
    ).join('');

    const rowsHtml = heatmap.dayLabels.map((day, dIdx) => {
      const cells = heatmap.grid[dIdx].map((cell, hIdx) => {
        const intensity = cell.count === 0 ? 0 : Math.max(0.2, cell.count / max);
        const bg = cell.count === 0 ? 'rgba(255,255,255,0.03)' : `rgba(212, 175, 55, ${intensity.toFixed(2)})`;
        const textCls = intensity >= 0.55 ? 'text-dark-900 font-bold' : 'text-neutral-300';
        const tip = `${day} ${String(hIdx).padStart(2, '0')}:00 — ${cell.count} order(s) · ${api.formatMoney(cell.netSales)}`;
        return `<td class="p-0.5"><div class="h-6 min-w-[20px] rounded flex items-center justify-center text-[9px] ${textCls}" style="background:${bg}" title="${esc(tip)}">${cell.count || ''}</div></td>`;
      }).join('');
      return `<tr><td class="text-[10px] font-medium text-neutral-400 pr-2 py-0.5 whitespace-nowrap">${day}</td>${cells}</tr>`;
    }).join('');

    gridEl.innerHTML = `<table class="w-full border-collapse"><thead><tr><th></th>${headerCells}</tr></thead><tbody>${rowsHtml}</tbody></table>`;

    summaryEl.innerHTML = heatmap.topWindows.length
      ? `<span class="text-neutral-500 py-1">Top Peak Hours:</span>` + heatmap.topWindows.map(w =>
        `<span class="px-2.5 py-1 rounded-full border border-gold-500/30 bg-gold-500/10 text-gold-300">${esc(w.label)} (${w.count} orders)</span>`
      ).join('')
      : `<span class="text-neutral-500">No hourly activity in selected period.</span>`;
  }

  function renderPaymentAuditSection(paymentAudit, api) {
    const esc = api.escapeHtml;
    document.getElementById('paymentBreakdownBox').innerHTML = `
      <h4 class="text-xs uppercase tracking-widest text-neutral-500 mb-2">Tender Reconciliation</h4>
      ${paymentAudit.paymentBreakdown.map(p => `
        <div class="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-dark-500/60 border border-white/5 text-xs">
          <div>
            <span class="font-medium text-white">${esc(p.method)}</span>
            <span class="text-neutral-500 ml-1.5">(${p.count} txns)</span>
            ${p.refunded > 0 ? `<span class="block text-[10px] text-amber-300">Gross ${api.formatMoney(p.grossCollected)} − Refunded ${api.formatMoney(p.refunded)}</span>` : ''}
          </div>
          <span class="font-semibold text-gold-400">${api.formatMoney(p.netCollected)}</span>
        </div>
      `).join('')}
    `;

    const staffRows = paymentAudit.staffAuditSummary;
    document.getElementById('staffAuditSummaryBox').innerHTML = `
      <h4 class="text-xs uppercase tracking-widest text-neutral-500 mb-2">Security &amp; Audit by Cashier / Server</h4>
      ${staffRows.length ? `
        <table class="w-full text-left text-xs border border-white/10 rounded-xl overflow-hidden">
          <thead class="bg-dark-500/80 text-[10px] uppercase tracking-wider text-neutral-500">
            <tr><th class="py-2 px-3">Staff ID</th><th class="py-2 px-3">Voids</th><th class="py-2 px-3">Refunds</th><th class="py-2 px-3">High Disc (&ge;15%)</th><th class="py-2 px-3">Cart Removals</th></tr>
          </thead>
          <tbody class="divide-y divide-white/5">
            ${staffRows.map(s => `
              <tr>
                <td class="py-2 px-3 font-medium text-white">${esc(s.staffId)}</td>
                <td class="py-2 px-3 ${s.voidCount ? 'text-red-300' : 'text-neutral-400'}">${s.voidCount} (${api.formatMoney(s.voidAmount)})</td>
                <td class="py-2 px-3 ${s.refundCount ? 'text-amber-300' : 'text-neutral-400'}">${s.refundCount} (${api.formatMoney(s.refundAmount)})</td>
                <td class="py-2 px-3 ${s.highDiscountCount ? 'text-amber-300' : 'text-neutral-400'}">${s.highDiscountCount} (${api.formatMoney(s.highDiscountAmount)})</td>
                <td class="py-2 px-3 text-neutral-400">${s.cartRemovalCount}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      ` : `<div class="rounded-xl border border-white/5 bg-dark-500/40 px-4 py-6 text-center text-xs text-neutral-500">No voids, refunds, or high-discount exceptions in this period.</div>`}
    `;
  }

  function renderMenuEngineeringSection(matrix, api) {
    const esc = api.escapeHtml;
    const quadMeta = [
      { key: 'Stars', desc: 'High Popularity · High Margin', cls: 'border-emerald-500/30 bg-emerald-500/5 text-emerald-300' },
      { key: 'Plowhorses', desc: 'High Popularity · Lower Margin', cls: 'border-blue-500/30 bg-blue-500/5 text-blue-300' },
      { key: 'Puzzles', desc: 'Lower Popularity · High Margin', cls: 'border-gold-500/30 bg-gold-500/5 text-gold-300' },
      { key: 'Dogs', desc: 'Low Popularity · Low Margin', cls: 'border-red-500/30 bg-red-500/5 text-red-300' }
    ];
    document.getElementById('menuMatrixQuadrants').innerHTML = quadMeta.map(q => `
      <div class="rounded-xl border p-3.5 ${q.cls}">
        <span class="text-[11px] uppercase tracking-wider font-semibold">${q.key}</span>
        <p class="font-display text-2xl font-semibold mt-1">${matrix.quadrantCounts[q.key] || 0}</p>
        <p class="text-[10px] opacity-80 mt-0.5">${q.desc}</p>
      </div>
    `).join('');

    const unmappedEl = document.getElementById('menuMatrixUnmappedNote');
    if (matrix.unmappedItems.length) {
      unmappedEl.classList.remove('hidden');
      unmappedEl.textContent = `Items sold without a mapped recipe (excluded from margin matrix): ${matrix.unmappedItems.join(', ')}. Map their ingredients in the Menu tab to include them automatically.`;
    } else {
      unmappedEl.classList.add('hidden');
    }

    document.getElementById('menuMatrixTable').innerHTML = matrix.items.length ? `
      <table class="w-full text-left text-xs border border-white/10 rounded-xl overflow-hidden">
        <thead class="bg-dark-500/80 text-[10px] uppercase tracking-wider text-neutral-500">
          <tr><th class="py-2.5 px-3">Dish</th><th class="py-2.5 px-3">Qty Sold</th><th class="py-2.5 px-3">Revenue</th><th class="py-2.5 px-3">COGS</th><th class="py-2.5 px-3">Margin %</th><th class="py-2.5 px-3">Quadrant</th><th class="py-2.5 px-3">Actionable Recommendation</th></tr>
        </thead>
        <tbody class="divide-y divide-white/5">
          ${matrix.items.map(item => `
            <tr class="hover:bg-white/[0.02]">
              <td class="py-2.5 px-3 font-medium text-white">${esc(item.name)}<span class="block text-[10px] text-neutral-500">${esc(item.category)}</span></td>
              <td class="py-2.5 px-3 text-neutral-200">${item.qtySold}</td>
              <td class="py-2.5 px-3 text-neutral-200">${api.formatMoney(item.revenue)}</td>
              <td class="py-2.5 px-3 text-neutral-400">${api.formatMoney(item.cogs)}</td>
              <td class="py-2.5 px-3 font-semibold text-gold-400">${item.marginPct.toFixed(1)}%</td>
              <td class="py-2.5 px-3 font-semibold text-white">${esc(item.quadrant)}</td>
              <td class="py-2.5 px-3 text-neutral-400 max-w-md">${esc(item.recommendation)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    ` : `<div class="rounded-xl border border-white/5 bg-dark-500/40 px-4 py-6 text-center text-xs text-neutral-500">No recipe-mapped dishes sold in this period yet.</div>`;

    destroyChart('menuMatrix');
    if (typeof window.Chart === 'undefined') {
      chartFallbackMessage('chartMenuMatrix', 'Chart.js is unavailable offline.');
      return;
    }
    if (!matrix.items.length) {
      chartFallbackMessage('chartMenuMatrix', 'Map recipes on sold dishes to display the 4-quadrant scatter plot.');
      return;
    }
    chartFallbackMessage('chartMenuMatrix', '');

    const qColors = { Stars: '#34D399', Plowhorses: '#60A5FA', Puzzles: '#D4AF37', Dogs: '#F87171' };
    const datasets = ['Stars', 'Plowhorses', 'Puzzles', 'Dogs'].map(quad => ({
      label: quad,
      data: matrix.items.filter(i => i.quadrant === quad).map(i => ({ x: i.qtySold, y: Number(i.marginPct.toFixed(1)), name: i.name })),
      backgroundColor: qColors[quad],
      pointRadius: 7,
      pointHoverRadius: 9
    }));

    const crosshairPlugin = {
      id: 'rihlaMatrixCrosshairs',
      afterDraw(chart) {
        const { ctx, chartArea, scales } = chart;
        if (!chartArea || !scales.x || !scales.y) return;
        const xPos = scales.x.getPixelForValue(matrix.avgPopularity);
        const yPos = scales.y.getPixelForValue(matrix.avgMarginPct);
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1;
        if (xPos >= chartArea.left && xPos <= chartArea.right) {
          ctx.beginPath(); ctx.moveTo(xPos, chartArea.top); ctx.lineTo(xPos, chartArea.bottom); ctx.stroke();
        }
        if (yPos >= chartArea.top && yPos <= chartArea.bottom) {
          ctx.beginPath(); ctx.moveTo(chartArea.left, yPos); ctx.lineTo(chartArea.right, yPos); ctx.stroke();
        }
        ctx.restore();
      }
    };

    const ctx = document.getElementById('chartMenuMatrix').getContext('2d');
    uiState.charts.menuMatrix = new window.Chart(ctx, {
      type: 'scatter',
      data: { datasets },
      plugins: [crosshairPlugin],
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: '#D1D5DB', font: { size: 11 } } },
          tooltip: {
            callbacks: {
              label: ctxItem => `${ctxItem.raw.name}: ${ctxItem.raw.x} sold, ${ctxItem.raw.y}% margin`
            }
          }
        },
        scales: {
          x: { title: { display: true, text: 'Quantity Sold (Popularity)', color: '#9CA3AF' }, ticks: { color: '#9CA3AF' }, grid: { color: 'rgba(255,255,255,0.05)' } },
          y: { title: { display: true, text: 'Profit Margin (%)', color: '#9CA3AF' }, ticks: { color: '#9CA3AF' }, grid: { color: 'rgba(255,255,255,0.05)' } }
        }
      }
    });
  }

  function renderPrimeCostSection(primeCost, laborEntries, period, api) {
    const esc = api.escapeHtml;
    const t = primeCost.totals;
    const overThreshold = t.primeCostPct > 65;

    document.getElementById('primeCostKpis').innerHTML = `
      <div class="rounded-xl border ${overThreshold ? 'border-red-500/40 bg-red-500/10' : 'border-emerald-500/30 bg-emerald-500/5'} p-3.5">
        <span class="text-[10px] uppercase tracking-wider text-neutral-400">Prime Cost %</span>
        <p class="font-display text-xl font-semibold ${overThreshold ? 'text-red-300' : 'text-emerald-300'} mt-1">${t.primeCostPct.toFixed(1)}%</p>
        <p class="text-[10px] text-neutral-400 mt-0.5">${api.formatMoney(t.primeCost)} total</p>
      </div>
      <div class="rounded-xl border border-white/10 bg-dark-500/60 p-3.5">
        <span class="text-[10px] uppercase tracking-wider text-neutral-500">Ingredient Cost %</span>
        <p class="font-display text-xl font-semibold text-white mt-1">${t.foodCostPct.toFixed(1)}%</p>
        <p class="text-[10px] text-neutral-500 mt-0.5">${api.formatMoney(t.ingredientCost)}</p>
      </div>
      <div class="rounded-xl border border-white/10 bg-dark-500/60 p-3.5">
        <span class="text-[10px] uppercase tracking-wider text-neutral-500">Labor Cost %</span>
        <p class="font-display text-xl font-semibold text-white mt-1">${t.laborCostPct.toFixed(1)}%</p>
        <p class="text-[10px] text-neutral-500 mt-0.5">${api.formatMoney(t.laborCost)}</p>
      </div>
      <div class="rounded-xl border border-white/10 bg-dark-500/60 p-3.5">
        <span class="text-[10px] uppercase tracking-wider text-neutral-500">Days &gt; 65% Limit</span>
        <p class="font-display text-xl font-semibold ${primeCost.exceedsThresholdDays ? 'text-amber-300' : 'text-white'} mt-1">${primeCost.exceedsThresholdDays}</p>
        <p class="text-[10px] text-neutral-500 mt-0.5">of ${primeCost.series.length} day(s)</p>
      </div>
    `;

    const scopedLabor = getAnalytics().filterRecordsByDateProp(laborEntries, 'shiftDate', period.start, period.end)
      .sort((a, b) => String(b.shiftDate).localeCompare(String(a.shiftDate)));
    document.getElementById('laborEntriesBox').innerHTML = scopedLabor.length ? `
      <table class="w-full text-left text-xs border border-white/10 rounded-xl overflow-hidden">
        <thead class="bg-dark-500/80 text-[10px] uppercase tracking-wider text-neutral-500">
          <tr><th class="py-2 px-3">Date</th><th class="py-2 px-3">Department</th><th class="py-2 px-3">Staff</th><th class="py-2 px-3">Labor Cost</th><th class="py-2 px-3">Notes</th><th class="py-2 px-3 text-right">Action</th></tr>
        </thead>
        <tbody class="divide-y divide-white/5">
          ${scopedLabor.map(e => `
            <tr>
              <td class="py-2 px-3 text-white">${esc(e.shiftDate)}</td>
              <td class="py-2 px-3 text-neutral-300">${esc(e.department)}</td>
              <td class="py-2 px-3 text-neutral-400">${Number(e.staffCount || 1)}</td>
              <td class="py-2 px-3 font-semibold text-gold-400">${api.formatMoney(e.laborCost)}</td>
              <td class="py-2 px-3 text-neutral-500">${esc(e.notes || '—')}</td>
              <td class="py-2 px-3 text-right"><button type="button" class="labor-del-btn text-red-400 hover:underline" data-id="${esc(e.id)}">Remove</button></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    ` : `<p class="text-xs text-neutral-500">No labor cost entries logged for this period. Click "+ Log Labor Cost" above to add shift payroll.</p>`;

    destroyChart('primeCost');
    if (typeof window.Chart === 'undefined') {
      chartFallbackMessage('chartPrimeCost', 'Chart.js is unavailable offline.');
      return;
    }
    chartFallbackMessage('chartPrimeCost', '');

    const labels = primeCost.series.map(d => d.date);
    const ctx = document.getElementById('chartPrimeCost').getContext('2d');
    uiState.charts.primeCost = new window.Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Prime Cost %',
            data: primeCost.series.map(d => Number(d.primeCostPct.toFixed(1))),
            borderColor: '#D4AF37',
            backgroundColor: 'rgba(212, 175, 55, 0.14)',
            fill: true,
            tension: 0.3,
            borderWidth: 2
          },
          {
            label: 'Ingredient Cost %',
            data: primeCost.series.map(d => Number(d.foodCostPct.toFixed(1))),
            borderColor: '#38BDF8',
            fill: false,
            tension: 0.3,
            borderWidth: 1.8
          },
          {
            label: '65% Threshold',
            data: labels.map(() => 65),
            borderColor: '#EF4444',
            borderDash: [6, 4],
            pointRadius: 0,
            fill: false,
            borderWidth: 1.5
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { labels: { color: '#D1D5DB', font: { size: 11 } } } },
        scales: {
          x: { ticks: { color: '#9CA3AF' }, grid: { color: 'rgba(255,255,255,0.04)' } },
          y: { beginAtZero: true, ticks: { color: '#9CA3AF', callback: v => `${v}%` }, grid: { color: 'rgba(255,255,255,0.06)' } }
        }
      }
    });
  }

  function renderInventoryVarianceSection(variance, api) {
    const esc = api.escapeHtml;
    const container = document.getElementById('inventoryVarianceTable');
    if (!variance.length) {
      container.innerHTML = `<div class="rounded-xl border border-white/5 bg-dark-500/40 px-4 py-6 text-center text-xs text-neutral-500">No recipe deductions, wastage, or physical stock count variances in this period.</div>`;
      return;
    }

    container.innerHTML = `
      <table class="w-full text-left text-xs border border-white/10 rounded-xl overflow-hidden">
        <thead class="bg-dark-500/80 text-[10px] uppercase tracking-wider text-neutral-500">
          <tr>
            <th class="py-2.5 px-3">Ingredient</th>
            <th class="py-2.5 px-3">Theoretical BOM</th>
            <th class="py-2.5 px-3">Actual Usage</th>
            <th class="py-2.5 px-3">Wastage</th>
            <th class="py-2.5 px-3">Count / Adj Var</th>
            <th class="py-2.5 px-3">Shrinkage %</th>
            <th class="py-2.5 px-3 text-right">Variance Cost</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-white/5">
          ${variance.map(r => {
            const high = r.shrinkagePct >= 10 || r.wastagePct >= 10;
            return `
              <tr class="hover:bg-white/[0.02]">
                <td class="py-2.5 px-3 font-medium text-white">${esc(r.name)}</td>
                <td class="py-2.5 px-3 text-neutral-300">${r.theoreticalUsage.toFixed(2)} ${esc(r.unit)}</td>
                <td class="py-2.5 px-3 text-white font-medium">${r.actualUsage.toFixed(2)} ${esc(r.unit)}</td>
                <td class="py-2.5 px-3 ${r.wastageQty > 0 ? 'text-amber-300' : 'text-neutral-400'}">${r.wastageQty.toFixed(2)} ${esc(r.unit)} (${r.wastagePct.toFixed(1)}%)</td>
                <td class="py-2.5 px-3 ${r.physicalVarianceQty > 0 ? 'text-red-300' : 'text-neutral-400'}">${r.physicalVarianceQty > 0 ? '+' : ''}${r.physicalVarianceQty.toFixed(2)} ${esc(r.unit)}</td>
                <td class="py-2.5 px-3 font-semibold ${high ? 'text-red-300' : 'text-emerald-300'}">${r.shrinkagePct.toFixed(1)}%</td>
                <td class="py-2.5 px-3 text-right font-semibold ${r.varianceCost > 0 ? 'text-red-300' : 'text-neutral-300'}">${api.formatMoney(r.varianceCost)}</td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    `;
  }

  function renderRetentionForecastSection(rf, api) {
    const s = rf.summary;
    document.getElementById('retentionForecastKpis').innerHTML = `
      <div class="rounded-xl border border-white/10 bg-dark-500/60 p-3.5">
        <span class="text-[10px] uppercase tracking-wider text-neutral-500">New Customers</span>
        <p class="font-display text-xl font-semibold text-white mt-1">${s.newCustomers}</p>
      </div>
      <div class="rounded-xl border border-white/10 bg-dark-500/60 p-3.5">
        <span class="text-[10px] uppercase tracking-wider text-neutral-500">Returning Customers</span>
        <p class="font-display text-xl font-semibold text-gold-400 mt-1">${s.returningCustomers}</p>
      </div>
      <div class="rounded-xl border border-white/10 bg-dark-500/60 p-3.5">
        <span class="text-[10px] uppercase tracking-wider text-neutral-500">Retention Rate</span>
        <p class="font-display text-xl font-semibold text-emerald-300 mt-1">${s.retentionRatePct.toFixed(1)}%</p>
      </div>
      <div class="rounded-xl border border-gold-500/20 bg-gold-500/5 p-3.5">
        <span class="text-[10px] uppercase tracking-wider text-gold-400/80">Next 7 Days Forecast</span>
        <p class="font-display text-xl font-semibold text-gold-400 mt-1">${api.formatMoney(s.next7DaysProjectedTotal)}</p>
      </div>
    `;

    destroyChart('retention');
    destroyChart('forecast');
    if (typeof window.Chart === 'undefined') {
      chartFallbackMessage('chartRetention', 'Chart.js is unavailable offline.');
      chartFallbackMessage('chartForecast', 'Chart.js is unavailable offline.');
      return;
    }
    chartFallbackMessage('chartRetention', '');
    chartFallbackMessage('chartForecast', '');

    const rCtx = document.getElementById('chartRetention').getContext('2d');
    uiState.charts.retention = new window.Chart(rCtx, {
      type: 'bar',
      data: {
        labels: rf.retentionSeries.map(d => d.date),
        datasets: [
          { label: 'New Customers', data: rf.retentionSeries.map(d => d.newCount), backgroundColor: '#38BDF8' },
          { label: 'Returning Customers', data: rf.retentionSeries.map(d => d.returningCount), backgroundColor: '#D4AF37' }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { labels: { color: '#D1D5DB', font: { size: 11 } } } },
        scales: {
          x: { stacked: true, ticks: { color: '#9CA3AF' }, grid: { color: 'rgba(255,255,255,0.04)' } },
          y: { stacked: true, beginAtZero: true, ticks: { color: '#9CA3AF', stepSize: 1 }, grid: { color: 'rgba(255,255,255,0.06)' } }
        }
      }
    });

    const fLabels = [...rf.historySeries.map(h => h.date), ...rf.forecastSeries.map(f => f.date)];
    const actualData = [...rf.historySeries.map(h => h.netSales), ...rf.forecastSeries.map(() => null)];
    const forecastData = [
      ...rf.historySeries.slice(0, -1).map(() => null),
      rf.historySeries[rf.historySeries.length - 1]?.netSales ?? null,
      ...rf.forecastSeries.map(f => f.projectedSales)
    ];

    const fCtx = document.getElementById('chartForecast').getContext('2d');
    uiState.charts.forecast = new window.Chart(fCtx, {
      type: 'line',
      data: {
        labels: fLabels,
        datasets: [
          { label: 'Actual Net Sales (৳)', data: actualData, borderColor: '#D4AF37', tension: 0.3, borderWidth: 2 },
          { label: '7-Day Moving Avg Forecast (৳)', data: forecastData, borderColor: '#34D399', borderDash: [6, 4], tension: 0.3, borderWidth: 2 }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { labels: { color: '#D1D5DB', font: { size: 11 } } } },
        scales: {
          x: { ticks: { color: '#9CA3AF', autoSkip: true }, grid: { color: 'rgba(255,255,255,0.04)' } },
          y: { beginAtZero: true, ticks: { color: '#9CA3AF' }, grid: { color: 'rgba(255,255,255,0.06)' } }
        }
      }
    });
  }

  // ==========================================================================
  // MAIN RENDER & EVENT BINDINGS
  // ==========================================================================
  function bindEvents() {
    if (uiState.initialized) return;
    uiState.initialized = true;

    document.querySelectorAll('.analytics-view-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        uiState.view = btn.dataset.analyticsView;
        document.querySelectorAll('.analytics-view-btn').forEach(b => {
          const active = b === btn;
          b.classList.toggle('bg-gold-500/20', active);
          b.classList.toggle('text-gold-400', active);
          b.classList.toggle('text-neutral-400', !active);
        });
        document.getElementById('analytics-panel-basic').classList.toggle('hidden', uiState.view !== 'basic');
        document.getElementById('analytics-panel-advanced').classList.toggle('hidden', uiState.view !== 'advanced');
        render();
      });
    });

    document.querySelectorAll('.analytics-preset-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        uiState.preset = btn.dataset.preset;
        document.querySelectorAll('.analytics-preset-btn').forEach(b => {
          const active = b === btn;
          b.classList.toggle('border-gold-500/40', active);
          b.classList.toggle('bg-gold-500/15', active);
          b.classList.toggle('text-gold-400', active);
          b.classList.toggle('border-white/10', !active);
          b.classList.toggle('text-neutral-300', !active);
        });
        document.getElementById('dailyRangeError')?.classList.add('hidden');
        render();
      });
    });

    document.getElementById('dailyApplyRangeBtn')?.addEventListener('click', () => {
      const start = document.getElementById('dailyRangeStart').value;
      const end = document.getElementById('dailyRangeEnd').value;
      if (!start || !end || start > end) return;
      uiState.preset = 'custom';
      uiState.customStart = start;
      uiState.customEnd = end;
      document.querySelectorAll('.analytics-preset-btn').forEach(b => {
        b.classList.remove('border-gold-500/40', 'bg-gold-500/15', 'text-gold-400');
        b.classList.add('border-white/10', 'text-neutral-300');
      });
      render();
    });

    document.getElementById('analyticsCompareToggle')?.addEventListener('change', e => {
      uiState.compare = e.target.checked;
      render();
    });

    document.getElementById('openLaborModalBtn')?.addEventListener('click', () => getApi()?.openLaborModal());
    document.getElementById('variancePhysicalCountBtn')?.addEventListener('click', () => getApi()?.openPhysicalCountModal());

    document.getElementById('laborEntriesBox')?.addEventListener('click', e => {
      const del = e.target.closest('.labor-del-btn');
      if (del) getApi()?.deleteLaborEntry(del.dataset.id);
    });

    document.getElementById('tab-daily')?.addEventListener('click', e => {
      const exp = e.target.closest('.report-export-btn');
      if (exp) handleReportExport(exp.dataset.report, exp.dataset.format);
    });
  }

  function render() {
    const api = getApi();
    const analytics = getAnalytics();
    if (!api || !analytics) return;

    bindEvents();
    if (api.getRole() !== 'admin') return;

    const orders = api.getOrders();
    const refunds = api.getRefunds();
    const laborEntries = api.getLaborEntries();
    const inventory = api.getInventory();
    const stockLedger = api.getStockLedger();
    const auditEvents = api.getAuditEvents();
    const menuData = api.getCurrentMenuData();

    const period = analytics.resolveDateRange(uiState.preset, uiState.customStart, uiState.customEnd, orders);
    const prevRange = analytics.getPreviousPeriodRange(period);

    const startInput = document.getElementById('dailyRangeStart');
    const endInput = document.getElementById('dailyRangeEnd');
    if (startInput && uiState.preset !== 'custom') startInput.value = period.start;
    if (endInput && uiState.preset !== 'custom') endInput.value = period.end;

    const summary = analytics.computeSalesSummary(orders, refunds, period.start, period.end);
    const prevSummary = analytics.computeSalesSummary(orders, refunds, prevRange.start, prevRange.end);
    const salesTrend = analytics.computeSalesTrend(orders, refunds, period, uiState.compare);
    const channels = analytics.computeChannelDistribution(summary.orders, prevSummary.orders);
    const heatmap = analytics.computePeakHoursHeatmap(summary.orders);
    const paymentAudit = analytics.computePaymentAndAuditSummary(summary.orders, summary.refunds, auditEvents, period);
    const menuMatrix = analytics.computeMenuEngineeringMatrix(summary.orders, menuData, inventory);
    const primeCost = analytics.computePrimeCostTrend(summary.orders, summary.refunds, laborEntries, menuData, inventory, period);
    const variance = analytics.computeInventoryVariance(summary.orders, stockLedger, inventory, menuData, period);
    const retentionForecast = analytics.computeCustomerRetentionAndForecast(orders, period);

    const alerts = analytics.computeSmartInsights({
      currentSummary: summary,
      prevSummary,
      channels,
      paymentAudit,
      primeCost,
      menuMatrix,
      inventoryVariance: variance,
      inventory
    });

    lastSnapshot = { period, summary, salesTrend, channels, heatmap, paymentAudit, menuMatrix, primeCost, variance, retentionForecast };

    renderSmartInsights(alerts, api.escapeHtml);
    if (uiState.view === 'basic') {
      renderSalesTrendSection(summary, prevSummary, salesTrend, api);
      renderChannelSection(channels, api);
      renderHeatmapSection(heatmap, api);
      renderPaymentAuditSection(paymentAudit, api);
    } else {
      renderMenuEngineeringSection(menuMatrix, api);
      renderPrimeCostSection(primeCost, laborEntries, period, api);
      renderInventoryVarianceSection(variance, api);
      renderRetentionForecastSection(retentionForecast, api);
    }
  }

  window.RihlaReportsUI = { render };
})();

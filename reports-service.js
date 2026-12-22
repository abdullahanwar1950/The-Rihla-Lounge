/**
 * The Rihla Lounge — Reports & Trend Analytics Aggregation Engine
 *
 * Works both in the browser (attached to window.RihlaAnalytics) and as a
 * Node.js module exporting SQL query templates + pure-JS aggregation functions
 * for Sales Trend Analysis, Peak Hours Heatmap, Menu Engineering Matrix,
 * Prime Cost Trend, Inventory Variance & Wastage, Customer Retention,
 * 7-Day Moving Average Forecast, and Automated Anomaly Alerts.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.RihlaAnalytics = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // ==========================================================================
  // 1. REFERENCE POSTGRESQL QUERIES (FOR SERVER / API DEPLOYMENT)
  // ==========================================================================
  const SQL_QUERIES = {
    salesTrendAnalysis: `
      WITH scoped_orders AS (
        SELECT
          DATE(o.created_at AT TIME ZONE 'Asia/Dhaka') AS bucket_date,
          o.gross_sales,
          o.discount_amount,
          o.tax_amount,
          o.net_sales,
          o.total_collected,
          o.status
        FROM orders o
        WHERE o.location_id = $1
          AND o.created_at >= $2
          AND o.created_at < $3
          AND o.status <> 'voided'
      ),
      scoped_refunds AS (
        SELECT
          DATE(r.refunded_at AT TIME ZONE 'Asia/Dhaka') AS bucket_date,
          SUM(r.amount) AS refund_total
        FROM order_refunds r
        JOIN orders o ON o.id = r.order_id
        WHERE o.location_id = $1
          AND r.refunded_at >= $2
          AND r.refunded_at < $3
        GROUP BY 1
      )
      SELECT
        s.bucket_date,
        COUNT(*) AS order_count,
        COALESCE(SUM(s.gross_sales), 0) AS gross_sales,
        COALESCE(SUM(s.discount_amount), 0) AS discounts,
        COALESCE(SUM(s.tax_amount), 0) AS taxes,
        COALESCE(SUM(s.net_sales), 0) - COALESCE(MAX(rf.refund_total), 0) AS net_sales,
        COALESCE(AVG(s.net_sales), 0) AS avg_order_value
      FROM scoped_orders s
      LEFT JOIN scoped_refunds rf ON rf.bucket_date = s.bucket_date
      GROUP BY s.bucket_date
      ORDER BY s.bucket_date ASC;
    `,

    peakHoursHeatmap: `
      SELECT
        EXTRACT(ISODOW FROM (o.created_at AT TIME ZONE 'Asia/Dhaka'))::INT AS iso_day, -- 1=Mon..7=Sun
        EXTRACT(HOUR FROM (o.created_at AT TIME ZONE 'Asia/Dhaka'))::INT AS hour_of_day, -- 0..23
        COUNT(*) AS order_count,
        COALESCE(SUM(o.net_sales), 0) AS net_sales
      FROM orders o
      WHERE o.location_id = $1
        AND o.created_at >= $2
        AND o.created_at < $3
        AND o.status <> 'voided'
      GROUP BY 1, 2
      ORDER BY 1, 2;
    `,

    menuEngineeringMatrix: `
      WITH item_sales AS (
        SELECT
          mi.id AS menu_item_id,
          mi.name AS item_name,
          mc.name AS category_name,
          SUM(oi.quantity) AS qty_sold,
          SUM(oi.line_total) AS item_revenue,
          SUM(oi.quantity * oi.ingredient_cost_unit) AS item_cogs
        FROM order_items oi
        JOIN orders o ON o.id = oi.order_id
        JOIN menu_items mi ON mi.id = oi.menu_item_id
        JOIN menu_subcategories msc ON msc.id = mi.subcategory_id
        JOIN menu_categories mc ON mc.id = msc.category_id
        WHERE o.location_id = $1
          AND o.created_at >= $2
          AND o.created_at < $3
          AND o.status <> 'voided'
        GROUP BY mi.id, mi.name, mc.name
      )
      SELECT
        menu_item_id,
        item_name,
        category_name,
        qty_sold,
        item_revenue,
        item_cogs,
        (item_revenue - item_cogs) AS contribution_margin,
        CASE WHEN item_revenue > 0
          THEN ROUND(((item_revenue - item_cogs) / item_revenue) * 100, 2)
          ELSE 0 END AS profit_margin_pct
      FROM item_sales
      ORDER BY qty_sold DESC;
    `
  };

  // ==========================================================================
  // 2. DATE & PERIOD HELPERS (LOCAL CALENDAR TIME)
  // ==========================================================================
  function toLocalDateKey(dateInput) {
    const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function addDays(dateKey, delta) {
    const [y, m, d] = dateKey.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + delta);
    return toLocalDateKey(dt);
  }

  function enumerateDateKeys(startKey, endKey) {
    if (!startKey || !endKey || startKey > endKey) return [];
    const keys = [];
    let cur = startKey;
    let guard = 0;
    while (cur <= endKey && guard < 400) {
      keys.push(cur);
      cur = addDays(cur, 1);
      guard += 1;
    }
    return keys;
  }

  function diffDaysInclusive(startKey, endKey) {
    const [y1, m1, d1] = startKey.split('-').map(Number);
    const [y2, m2, d2] = endKey.split('-').map(Number);
    const t1 = new Date(y1, m1 - 1, d1).getTime();
    const t2 = new Date(y2, m2 - 1, d2).getTime();
    return Math.max(1, Math.round((t2 - t1) / 86400000) + 1);
  }

  function resolveDateRange(preset, customStart, customEnd, orders = []) {
    const todayKey = toLocalDateKey(new Date());
    if (preset === 'today') {
      return { preset, start: todayKey, end: todayKey, label: 'Today' };
    }
    if (preset === 'yesterday') {
      const y = addDays(todayKey, -1);
      return { preset, start: y, end: y, label: 'Yesterday' };
    }
    if (preset === 'last7') {
      return { preset, start: addDays(todayKey, -6), end: todayKey, label: 'Last 7 Days' };
    }
    if (preset === 'mtd') {
      const start = `${todayKey.slice(0, 7)}-01`;
      return { preset, start, end: todayKey, label: 'Month-to-Date' };
    }
    if (preset === 'all') {
      const dates = orders
        .map(o => o.createdAt ? toLocalDateKey(o.createdAt) : null)
        .filter(Boolean)
        .sort();
      const start = dates[0] || todayKey;
      const end = dates[dates.length - 1] && dates[dates.length - 1] > todayKey ? dates[dates.length - 1] : todayKey;
      return { preset, start, end, label: 'All Time' };
    }
    const start = customStart || todayKey;
    const end = customEnd && customEnd >= start ? customEnd : start;
    return { preset: 'custom', start, end, label: start === end ? start : `${start} to ${end}` };
  }

  function getPreviousPeriodRange(period) {
    const span = diffDaysInclusive(period.start, period.end);
    const prevEnd = addDays(period.start, -1);
    const prevStart = addDays(prevEnd, -(span - 1));
    return { start: prevStart, end: prevEnd, span };
  }

  function pctDelta(current, previous) {
    if (!Number.isFinite(previous) || previous === 0) {
      return current > 0 ? null : 0;
    }
    return ((current - previous) / Math.abs(previous)) * 100;
  }

  // ==========================================================================
  // 3. MENU & RECIPE COST LOOKUP
  // ==========================================================================
  function buildMenuLookup(menuData, inventory) {
    const inventoryById = new Map((inventory || []).map(item => [item.id, item]));
    const byId = new Map();
    const byName = new Map();

    (menuData || []).forEach(cat => {
      (cat.subCategories || []).forEach(sub => {
        (sub.items || []).forEach(item => {
          const recipe = Array.isArray(item.recipe) ? item.recipe : [];
          let unitCost = 0;
          let hasMissingIngredient = false;
          recipe.forEach(line => {
            const inv = inventoryById.get(line.inventoryId);
            if (!inv) {
              hasMissingIngredient = true;
              return;
            }
            const cost = Number(inv.cost ?? inv.lastUnitCost ?? 0);
            unitCost += Number(line.quantity || 0) * cost;
          });
          const entry = {
            id: item.id,
            name: item.name,
            category: cat.tab,
            subCategory: sub.name,
            unitPrice: Number(String(item.price || '0').replace(/,/g, '').match(/\d+(\.\d+)?/)?.[0] || 0),
            recipe,
            hasRecipe: recipe.length > 0 && !hasMissingIngredient,
            ingredientCostUnit: unitCost
          };
          if (item.id) byId.set(item.id, entry);
          if (item.name) byName.set(item.name.toLowerCase(), entry);
        });
      });
    });

    return { byId, byName, inventoryById };
  }

  function filterOrdersByRange(orders, startKey, endKey, staffIdFilter = null) {
    return (orders || []).filter(o => {
      if (!o || !o.createdAt) return false;
      if (staffIdFilter && o.soldBy !== staffIdFilter) return false;
      const key = toLocalDateKey(o.createdAt);
      return key >= startKey && key <= endKey;
    });
  }

  function filterRecordsByDateProp(records, prop, startKey, endKey) {
    return (records || []).filter(r => {
      if (!r || !r[prop]) return false;
      const key = toLocalDateKey(r[prop]);
      return key >= startKey && key <= endKey;
    });
  }

  // ==========================================================================
  // 4. CORE ANALYTICS COMPUTATIONS
  // ==========================================================================
  function computeSalesSummary(orders, refunds, startKey, endKey, staffIdFilter = null) {
    const scopedOrders = filterOrdersByRange(orders, startKey, endKey, staffIdFilter);
    const scopedRefunds = filterRecordsByDateProp(refunds, 'refundedAt', startKey, endKey)
      .filter(r => !staffIdFilter || r.soldBy === staffIdFilter);

    let grossSales = 0;
    let discounts = 0;
    let taxes = 0;
    let totalCollected = 0;
    let customers = 0;

    scopedOrders.forEach(o => {
      const sub = Number(o.subtotal || 0);
      const disc = Number(o.discountAmount || 0);
      const tax = Number(o.taxAmount || 0);
      const tot = Number(o.total || 0);
      grossSales += sub;
      discounts += disc;
      taxes += tax;
      totalCollected += tot;
      customers += Math.max(1, Number(o.guests || 1));
    });

    const refundTotal = scopedRefunds.reduce((s, r) => s + Number(r.amount || 0), 0);
    const netSales = Math.max(0, grossSales - discounts - refundTotal);
    const orderCount = scopedOrders.length;
    const aov = orderCount > 0 ? netSales / orderCount : 0;

    return {
      orderCount,
      customers,
      grossSales,
      discounts,
      taxes,
      refundTotal,
      netSales,
      totalCollected: Math.max(0, totalCollected - refundTotal),
      aov,
      orders: scopedOrders,
      refunds: scopedRefunds
    };
  }

  function computeSalesTrend(orders, refunds, period, compareEnabled, staffIdFilter = null) {
    const dateKeys = enumerateDateKeys(period.start, period.end);
    const prevRange = getPreviousPeriodRange(period);
    const prevKeys = enumerateDateKeys(prevRange.start, prevRange.end);

    const bucketOrderMap = new Map();
    const bucketRefundMap = new Map();
    const addBucket = (map, key, val) => map.set(key, (map.get(key) || 0) + val);

    filterOrdersByRange(orders, period.start, period.end, staffIdFilter).forEach(o => {
      const key = toLocalDateKey(o.createdAt);
      const net = Number(o.subtotal || 0) - Number(o.discountAmount || 0);
      addBucket(bucketOrderMap, key, net);
    });
    filterRecordsByDateProp(refunds, 'refundedAt', period.start, period.end).forEach(r => {
      if (staffIdFilter && r.soldBy !== staffIdFilter) return;
      addBucket(bucketRefundMap, toLocalDateKey(r.refundedAt), Number(r.amount || 0));
    });

    const prevBucketOrderMap = new Map();
    const prevBucketRefundMap = new Map();
    if (compareEnabled) {
      filterOrdersByRange(orders, prevRange.start, prevRange.end, staffIdFilter).forEach(o => {
        const key = toLocalDateKey(o.createdAt);
        const net = Number(o.subtotal || 0) - Number(o.discountAmount || 0);
        addBucket(prevBucketOrderMap, key, net);
      });
      filterRecordsByDateProp(refunds, 'refundedAt', prevRange.start, prevRange.end).forEach(r => {
        if (staffIdFilter && r.soldBy !== staffIdFilter) return;
        addBucket(prevBucketRefundMap, toLocalDateKey(r.refundedAt), Number(r.amount || 0));
      });
    }

    // If single day (Today/Yesterday), provide hourly buckets for a meaningful trend curve!
    if (dateKeys.length === 1) {
      const dayKey = dateKeys[0];
      const prevDayKey = prevKeys[0];
      const labels = [];
      const currentSeries = [];
      const previousSeries = [];
      const hourCur = new Array(24).fill(0);
      const hourPrev = new Array(24).fill(0);

      filterOrdersByRange(orders, dayKey, dayKey, staffIdFilter).forEach(o => {
        const h = new Date(o.createdAt).getHours();
        hourCur[h] += Math.max(0, Number(o.subtotal || 0) - Number(o.discountAmount || 0));
      });
      if (compareEnabled && prevDayKey) {
        filterOrdersByRange(orders, prevDayKey, prevDayKey, staffIdFilter).forEach(o => {
          const h = new Date(o.createdAt).getHours();
          hourPrev[h] += Math.max(0, Number(o.subtotal || 0) - Number(o.discountAmount || 0));
        });
      }

      for (let h = 0; h < 24; h++) {
        labels.push(`${String(h).padStart(2, '0')}:00`);
        currentSeries.push(Math.round(hourCur[h]));
        previousSeries.push(Math.round(hourPrev[h]));
      }
      return { labels, currentSeries, previousSeries, granularity: 'hourly' };
    }

    const labels = dateKeys;
    const currentSeries = dateKeys.map(k =>
      Math.max(0, Math.round((bucketOrderMap.get(k) || 0) - (bucketRefundMap.get(k) || 0)))
    );
    const previousSeries = compareEnabled
      ? prevKeys.map(k =>
          Math.max(0, Math.round((prevBucketOrderMap.get(k) || 0) - (prevBucketRefundMap.get(k) || 0)))
        )
      : [];

    return { labels, currentSeries, previousSeries, granularity: 'daily' };
  }

  function computeChannelDistribution(orders, prevOrders = []) {
    const channels = ['Dine-In', 'Takeaway', 'Delivery', 'Third-Party'];
    const map = new Map(channels.map(c => [c, { channel: c, count: 0, netSales: 0, prevNetSales: 0 }]));

    orders.forEach(o => {
      const ch = channels.includes(o.orderType) ? o.orderType : 'Dine-In';
      const entry = map.get(ch);
      entry.count += 1;
      entry.netSales += Math.max(0, Number(o.subtotal || 0) - Number(o.discountAmount || 0));
    });

    prevOrders.forEach(o => {
      const ch = channels.includes(o.orderType) ? o.orderType : 'Dine-In';
      const entry = map.get(ch);
      entry.prevNetSales += Math.max(0, Number(o.subtotal || 0) - Number(o.discountAmount || 0));
    });

    const totalNet = Array.from(map.values()).reduce((s, e) => s + e.netSales, 0);
    return Array.from(map.values()).map(e => ({
      ...e,
      sharePct: totalNet > 0 ? (e.netSales / totalNet) * 100 : 0,
      aov: e.count > 0 ? e.netSales / e.count : 0,
      deltaPct: pctDelta(e.netSales, e.prevNetSales)
    }));
  }

  function computePeakHoursHeatmap(orders) {
    // 7 days (Mon=0 .. Sun=6) x 24 hours (0..23)
    const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const grid = Array.from({ length: 7 }, () =>
      Array.from({ length: 24 }, () => ({ count: 0, netSales: 0 }))
    );

    let maxCount = 0;
    orders.forEach(o => {
      const dt = new Date(o.createdAt);
      if (Number.isNaN(dt.getTime())) return;
      const jsDay = dt.getDay(); // 0=Sun..6=Sat
      const dayIdx = jsDay === 0 ? 6 : jsDay - 1; // Mon=0..Sun=6
      const hour = dt.getHours();
      grid[dayIdx][hour].count += 1;
      grid[dayIdx][hour].netSales += Math.max(0, Number(o.subtotal || 0) - Number(o.discountAmount || 0));
      if (grid[dayIdx][hour].count > maxCount) maxCount = grid[dayIdx][hour].count;
    });

    const topWindows = [];
    for (let d = 0; d < 7; d++) {
      for (let h = 0; h < 24; h++) {
        if (grid[d][h].count > 0) {
          topWindows.push({
            day: dayLabels[d],
            hour: h,
            label: `${dayLabels[d]} ${String(h).padStart(2, '0')}:00–${String((h + 1) % 24).padStart(2, '0')}:00`,
            count: grid[d][h].count,
            netSales: grid[d][h].netSales
          });
        }
      }
    }
    topWindows.sort((a, b) => b.count - a.count || b.netSales - a.netSales);

    return { dayLabels, grid, maxCount, topWindows: topWindows.slice(0, 5) };
  }

  function computePaymentAndAuditSummary(orders, refunds, auditEvents, period, staffIdFilter = null) {
    const methods = ['Cash', 'Card', 'bKash / Nagad'];
    const paymentMap = new Map(methods.map(m => [m, { method: m, count: 0, grossCollected: 0, refunded: 0, netCollected: 0 }]));

    orders.forEach(o => {
      const m = paymentMap.has(o.paymentMethod) ? o.paymentMethod : 'Cash';
      const entry = paymentMap.get(m);
      entry.count += 1;
      entry.grossCollected += Number(o.total || 0);
    });

    refunds.forEach(r => {
      const m = paymentMap.has(r.paymentMethod) ? r.paymentMethod : 'Cash';
      const entry = paymentMap.get(m);
      entry.refunded += Number(r.amount || 0);
    });

    const paymentBreakdown = Array.from(paymentMap.values()).map(e => ({
      ...e,
      netCollected: Math.max(0, e.grossCollected - e.refunded)
    }));

    // Security & Audit by cashier/staff: Voids, Refunds, High-Discounts (>=15%)
    const staffStats = new Map();
    const ensureStaff = staffId => {
      const key = staffId || 'unknown';
      if (!staffStats.has(key)) {
        staffStats.set(key, {
          staffId: key,
          voidCount: 0,
          voidAmount: 0,
          refundCount: 0,
          refundAmount: 0,
          highDiscountCount: 0,
          highDiscountAmount: 0,
          cartRemovalCount: 0
        });
      }
      return staffStats.get(key);
    };

    const exceptionRows = [];

    orders.forEach(o => {
      if (Number(o.discountPct || 0) >= 15) {
        const s = ensureStaff(o.soldBy);
        s.highDiscountCount += 1;
        s.highDiscountAmount += Number(o.discountAmount || 0);
        exceptionRows.push({
          occurredAt: o.createdAt,
          staffId: o.soldBy || 'unknown',
          type: 'High Discount',
          ref: o.id,
          detail: `${o.discountPct}% discount`,
          amount: Number(o.discountAmount || 0)
        });
      }
    });

    refunds.forEach(r => {
      const s = ensureStaff(r.refundedBy || r.soldBy);
      s.refundCount += 1;
      s.refundAmount += Number(r.amount || 0);
      exceptionRows.push({
        occurredAt: r.refundedAt,
        staffId: r.refundedBy || r.soldBy || 'unknown',
        type: 'Refund',
        ref: r.orderId,
        detail: `${r.refundType === 'full' ? 'Full' : 'Partial'} · ${r.reason || 'No reason'}`,
        amount: Number(r.amount || 0)
      });
    });

    filterRecordsByDateProp(auditEvents, 'occurredAt', period.start, period.end)
      .filter(ev => !staffIdFilter || ev.staffId === staffIdFilter)
      .forEach(ev => {
        if (ev.action === 'order-voided') {
          const s = ensureStaff(ev.staffId);
          s.voidCount += 1;
          s.voidAmount += Number(ev.total || 0);
          exceptionRows.push({
            occurredAt: ev.occurredAt,
            staffId: ev.staffId || 'unknown',
            type: 'Order Void',
            ref: ev.orderId || '—',
            detail: `${(ev.items || []).length} line(s) voided`,
            amount: Number(ev.total || 0)
          });
        } else if (ev.action === 'cart-item-removed' || ev.action === 'cart-cleared') {
          const s = ensureStaff(ev.staffId);
          s.cartRemovalCount += 1;
        }
      });

    exceptionRows.sort((a, b) => String(b.occurredAt || '').localeCompare(String(a.occurredAt || '')));

    return {
      paymentBreakdown,
      staffAuditSummary: Array.from(staffStats.values()),
      exceptionRows
    };
  }

  function computeMenuEngineeringMatrix(orders, menuData, inventory) {
    const lookup = buildMenuLookup(menuData, inventory);
    const salesMap = new Map();
    const unmappedItems = new Set();

    orders.forEach(o => {
      const orderSub = Number(o.subtotal || 0);
      const orderDisc = Number(o.discountAmount || 0);
      const discountFactor = orderSub > 0 ? Math.max(0, (orderSub - orderDisc) / orderSub) : 1;

      (o.items || []).forEach(line => {
        const menuEntry = (line.menuItemId && lookup.byId.get(line.menuItemId))
          || lookup.byName.get(String(line.name || '').toLowerCase());
        const key = menuEntry?.id || `name:${String(line.name || '').toLowerCase()}`;
        const qty = Number(line.qty || 0);
        const lineRevenue = Number(line.price || 0) * qty * discountFactor;

        if (!menuEntry || !menuEntry.hasRecipe) {
          unmappedItems.add(line.name || 'Custom Item');
          return;
        }

        const lineCost = menuEntry.ingredientCostUnit * qty;
        const cur = salesMap.get(key) || {
          id: key,
          name: menuEntry.name,
          category: menuEntry.category,
          qtySold: 0,
          revenue: 0,
          cogs: 0
        };
        cur.qtySold += qty;
        cur.revenue += lineRevenue;
        cur.cogs += lineCost;
        salesMap.set(key, cur);
      });
    });

    const items = Array.from(salesMap.values()).map(item => {
      const profit = item.revenue - item.cogs;
      const marginPct = item.revenue > 0 ? (profit / item.revenue) * 100 : 0;
      const unitMargin = item.qtySold > 0 ? profit / item.qtySold : 0;
      return {
        ...item,
        profit,
        marginPct,
        unitMargin
      };
    });

    if (!items.length) {
      return {
        items: [],
        avgPopularity: 0,
        avgMarginPct: 0,
        unmappedItems: Array.from(unmappedItems),
        quadrantCounts: { Stars: 0, Plowhorses: 0, Puzzles: 0, Dogs: 0 }
      };
    }

    const totalQty = items.reduce((s, i) => s + i.qtySold, 0);
    const avgPopularity = (totalQty / items.length) * 0.7; // Industry standard 70% average popularity mix threshold
    const avgMarginPct = items.reduce((s, i) => s + i.marginPct, 0) / items.length;

    const recommendations = {
      Stars: 'High popularity & high margin: feature prominently, protect recipe consistency, and avoid discounting.',
      Plowhorses: 'High popularity & lower margin: test slight price increase, optimize portion/BOM cost, or pair with high-margin sides.',
      Puzzles: 'Lower popularity & high margin: train staff to upsell, highlight on specials/menu, or adjust naming/description.',
      Dogs: 'Low popularity & low margin: consider removing, re-pricing, or reworking ingredients to simplify prep.'
    };

    const quadrantCounts = { Stars: 0, Plowhorses: 0, Puzzles: 0, Dogs: 0 };
    const classified = items.map(item => {
      const highPop = item.qtySold >= avgPopularity;
      const highMargin = item.marginPct >= avgMarginPct;
      const quadrant = highPop && highMargin
        ? 'Stars'
        : highPop && !highMargin
          ? 'Plowhorses'
          : !highPop && highMargin
            ? 'Puzzles'
            : 'Dogs';
      quadrantCounts[quadrant] += 1;
      return {
        ...item,
        quadrant,
        recommendation: recommendations[quadrant]
      };
    }).sort((a, b) => b.profit - a.profit);

    return {
      items: classified,
      avgPopularity,
      avgMarginPct,
      unmappedItems: Array.from(unmappedItems),
      quadrantCounts
    };
  }

  function computePrimeCostTrend(orders, refunds, laborEntries, menuData, inventory, period) {
    const dateKeys = enumerateDateKeys(period.start, period.end);
    const lookup = buildMenuLookup(menuData, inventory);

    const dayMap = new Map(dateKeys.map(k => [k, {
      date: k,
      netSales: 0,
      ingredientCost: 0,
      laborCost: 0,
      primeCost: 0,
      primeCostPct: 0,
      foodCostPct: 0,
      laborCostPct: 0
    }]));

    orders.forEach(o => {
      const k = toLocalDateKey(o.createdAt);
      const bucket = dayMap.get(k);
      if (!bucket) return;
      bucket.netSales += Math.max(0, Number(o.subtotal || 0) - Number(o.discountAmount || 0));

      if (Array.isArray(o.inventoryDeductions) && o.inventoryDeductions.length) {
        o.inventoryDeductions.forEach(ded => {
          const inv = lookup.inventoryById.get(ded.inventoryId);
          bucket.ingredientCost += Number(ded.quantity || 0) * Number(inv?.cost ?? inv?.lastUnitCost ?? 0);
        });
      } else {
        (o.items || []).forEach(line => {
          const menuEntry = (line.menuItemId && lookup.byId.get(line.menuItemId))
            || lookup.byName.get(String(line.name || '').toLowerCase());
          if (menuEntry?.hasRecipe) {
            bucket.ingredientCost += menuEntry.ingredientCostUnit * Number(line.qty || 0);
          }
        });
      }
    });

    refunds.forEach(r => {
      const k = toLocalDateKey(r.refundedAt);
      const bucket = dayMap.get(k);
      if (bucket) bucket.netSales = Math.max(0, bucket.netSales - Number(r.amount || 0));
    });

    filterRecordsByDateProp(laborEntries, 'shiftDate', period.start, period.end).forEach(entry => {
      const bucket = dayMap.get(entry.shiftDate);
      if (bucket) bucket.laborCost += Number(entry.laborCost || 0);
    });

    const series = Array.from(dayMap.values()).map(b => {
      b.primeCost = b.ingredientCost + b.laborCost;
      b.primeCostPct = b.netSales > 0 ? (b.primeCost / b.netSales) * 100 : 0;
      b.foodCostPct = b.netSales > 0 ? (b.ingredientCost / b.netSales) * 100 : 0;
      b.laborCostPct = b.netSales > 0 ? (b.laborCost / b.netSales) * 100 : 0;
      return b;
    });

    const totals = series.reduce((acc, b) => {
      acc.netSales += b.netSales;
      acc.ingredientCost += b.ingredientCost;
      acc.laborCost += b.laborCost;
      return acc;
    }, { netSales: 0, ingredientCost: 0, laborCost: 0 });

    const totalPrimeCost = totals.ingredientCost + totals.laborCost;
    const avgPrimeCostPct = totals.netSales > 0 ? (totalPrimeCost / totals.netSales) * 100 : 0;
    const avgFoodCostPct = totals.netSales > 0 ? (totals.ingredientCost / totals.netSales) * 100 : 0;
    const avgLaborCostPct = totals.netSales > 0 ? (totals.laborCost / totals.netSales) * 100 : 0;

    return {
      series,
      totals: {
        ...totals,
        primeCost: totalPrimeCost,
        primeCostPct: avgPrimeCostPct,
        foodCostPct: avgFoodCostPct,
        laborCostPct: avgLaborCostPct
      },
      thresholdPct: 65,
      exceedsThresholdDays: series.filter(d => d.netSales > 0 && d.primeCostPct > 65).length
    };
  }

  function computeInventoryVariance(orders, stockLedger, inventory, menuData, period) {
    const lookup = buildMenuLookup(menuData, inventory);
    const rowsMap = new Map((inventory || []).map(item => [item.id, {
      inventoryId: item.id,
      name: item.name,
      unit: item.unit,
      unitCost: Number(item.cost ?? item.lastUnitCost ?? 0),
      theoreticalUsage: 0,
      recordedDeductions: 0,
      wastageQty: 0,
      physicalVarianceQty: 0,
      actualUsage: 0,
      varianceQty: 0,
      varianceCost: 0,
      shrinkagePct: 0,
      wastagePct: 0
    }]));

    // 1. Theoretical usage from BOMs x sold items in period
    orders.forEach(o => {
      (o.items || []).forEach(line => {
        const menuEntry = (line.menuItemId && lookup.byId.get(line.menuItemId))
          || lookup.byName.get(String(line.name || '').toLowerCase());
        if (!menuEntry || !menuEntry.hasRecipe) return;
        menuEntry.recipe.forEach(ing => {
          const row = rowsMap.get(ing.inventoryId);
          if (row) row.theoreticalUsage += Number(ing.quantity || 0) * Number(line.qty || 0);
        });
      });
    });

    // 2. Actual stock movements in period from Stock Ledger
    filterRecordsByDateProp(stockLedger, 'timestamp', period.start, period.end).forEach(entry => {
      const row = rowsMap.get(entry.inventoryId);
      if (!row) return;
      const delta = Number(entry.qtyChange || 0);
      if (entry.type === 'SALE_DEDUCTION') {
        row.recordedDeductions += Math.abs(delta);
      } else if (entry.type === 'ORDER_VOID_RESTORE') {
        row.recordedDeductions = Math.max(0, row.recordedDeductions - Math.abs(delta));
      } else if (entry.type === 'WASTAGE_ADJUSTMENT') {
        row.wastageQty += Math.abs(delta);
      } else if (entry.type === 'PHYSICAL_COUNT' || entry.type === 'STOCK_ADJUSTMENT') {
        // Negative adjustment/count variance means extra shrinkage (more stock used/lost than book)
        row.physicalVarianceQty += (-delta);
      }
    });

    const rows = Array.from(rowsMap.values()).map(row => {
      const baseActual = row.recordedDeductions > 0 ? row.recordedDeductions : row.theoreticalUsage;
      row.actualUsage = Math.max(0, baseActual + row.wastageQty + row.physicalVarianceQty);
      row.varianceQty = row.actualUsage - row.theoreticalUsage;
      row.varianceCost = row.varianceQty * row.unitCost;
      row.shrinkagePct = row.theoreticalUsage > 0
        ? (row.varianceQty / row.theoreticalUsage) * 100
        : (row.actualUsage > 0 ? 100 : 0);
      row.wastagePct = row.actualUsage > 0 ? (row.wastageQty / row.actualUsage) * 100 : 0;
      return row;
    }).filter(r => r.theoreticalUsage > 0 || r.actualUsage > 0 || r.wastageQty > 0 || Math.abs(r.physicalVarianceQty) > 0);

    rows.sort((a, b) => Math.abs(b.varianceCost) - Math.abs(a.varianceCost));
    return rows;
  }

  function getCustomerIdentity(order) {
    const phone = String(order.customerPhone || '').trim();
    if (phone) return `phone:${phone}`;
    const member = String(order.membershipNo || '').trim().toLowerCase();
    if (member) return `member:${member}`;
    const name = String(order.customerName || '').trim().toLowerCase();
    if (name) return `name:${name}`;
    return null;
  }

  function computeCustomerRetentionAndForecast(allOrders, period) {
    // Determine first-seen date for every identifiable customer across all orders
    const firstSeenMap = new Map();
    const sortedAsc = [...(allOrders || [])].sort((a, b) => String(a.createdAt || '').localeCompare(String(b.createdAt || '')));

    sortedAsc.forEach(o => {
      const cid = getCustomerIdentity(o);
      if (!cid || !o.createdAt) return;
      const key = toLocalDateKey(o.createdAt);
      if (!firstSeenMap.has(cid) || key < firstSeenMap.get(cid)) {
        firstSeenMap.set(cid, key);
      }
    });

    const dateKeys = enumerateDateKeys(period.start, period.end);
    const dailyCustomers = new Map(dateKeys.map(k => [k, { date: k, newCount: 0, returningCount: 0, anonymousCount: 0 }]));
    const periodNewSet = new Set();
    const periodReturningSet = new Set();

    filterOrdersByRange(sortedAsc, period.start, period.end).forEach(o => {
      const key = toLocalDateKey(o.createdAt);
      const bucket = dailyCustomers.get(key);
      if (!bucket) return;
      const cid = getCustomerIdentity(o);
      if (!cid) {
        bucket.anonymousCount += 1;
        return;
      }
      const firstKey = firstSeenMap.get(cid);
      if (firstKey === key && !periodNewSet.has(cid)) {
        bucket.newCount += 1;
        periodNewSet.add(cid);
      } else {
        bucket.returningCount += 1;
        periodReturningSet.add(cid);
      }
    });

    // 7-Day Moving Average Forecast from trailing 21 actual days up to today
    const todayKey = toLocalDateKey(new Date());
    const historyStart = addDays(todayKey, -20);
    const historyKeys = enumerateDateKeys(historyStart, todayKey);
    const salesByDay = new Map(historyKeys.map(k => [k, 0]));

    filterOrdersByRange(allOrders, historyStart, todayKey).forEach(o => {
      const k = toLocalDateKey(o.createdAt);
      if (salesByDay.has(k)) {
        salesByDay.set(k, salesByDay.get(k) + Math.max(0, Number(o.subtotal || 0) - Number(o.discountAmount || 0)));
      }
    });

    const historySeries = historyKeys.map(k => ({ date: k, netSales: Math.round(salesByDay.get(k) || 0) }));
    const rollingWindow = historySeries.slice(-7).map(d => d.netSales);
    const forecastSeries = [];
    for (let i = 1; i <= 7; i++) {
      const avg = rollingWindow.length
        ? Math.round(rollingWindow.reduce((s, v) => s + v, 0) / rollingWindow.length)
        : 0;
      forecastSeries.push({ date: addDays(todayKey, i), projectedSales: avg });
      rollingWindow.push(avg);
      if (rollingWindow.length > 7) rollingWindow.shift();
    }

    const identifiedTotal = periodNewSet.size + periodReturningSet.size;
    const retentionRatePct = identifiedTotal > 0 ? (periodReturningSet.size / identifiedTotal) * 100 : 0;

    return {
      retentionSeries: Array.from(dailyCustomers.values()),
      summary: {
        newCustomers: periodNewSet.size,
        returningCustomers: periodReturningSet.size,
        retentionRatePct,
        next7DaysProjectedTotal: forecastSeries.reduce((s, f) => s + f.projectedSales, 0)
      },
      historySeries: historySeries.slice(-14),
      forecastSeries
    };
  }

  function computeSmartInsights({
    currentSummary,
    prevSummary,
    channels,
    paymentAudit,
    primeCost,
    menuMatrix,
    inventoryVariance,
    inventory
  }) {
    const alerts = [];

    // 1. Void spike check
    const voidCount = paymentAudit.staffAuditSummary.reduce((s, r) => s + r.voidCount, 0);
    const voidAmount = paymentAudit.staffAuditSummary.reduce((s, r) => s + r.voidAmount, 0);
    if (voidCount > 0 && currentSummary.grossSales > 0 && (voidAmount / currentSummary.grossSales) >= 0.05) {
      alerts.push({
        severity: 'danger',
        title: 'Elevated Void Rate',
        message: `${voidCount} voided order(s) totaling ৳ ${Math.round(voidAmount).toLocaleString()} (${((voidAmount / currentSummary.grossSales) * 100).toFixed(1)}% of gross sales).`
      });
    }

    // 2. High discount / discount rate check
    if (currentSummary.grossSales > 0 && (currentSummary.discounts / currentSummary.grossSales) >= 0.1) {
      alerts.push({
        severity: 'warning',
        title: 'High Discount Volume',
        message: `Discounts reached ${((currentSummary.discounts / currentSummary.grossSales) * 100).toFixed(1)}% of gross sales (৳ ${Math.round(currentSummary.discounts).toLocaleString()}).`
      });
    }

    // 3. Declining channel check vs previous period
    channels.forEach(ch => {
      if (ch.prevNetSales > 0 && ch.deltaPct !== null && ch.deltaPct <= -20) {
        alerts.push({
          severity: 'warning',
          title: `${ch.channel} Channel Declining`,
          message: `${ch.channel} sales dropped ${Math.abs(ch.deltaPct).toFixed(1)}% vs the previous period.`
        });
      }
    });

    // 4. Prime cost threshold (>65%)
    if (primeCost.totals.netSales > 0 && primeCost.totals.primeCostPct > 65) {
      alerts.push({
        severity: 'danger',
        title: 'Prime Cost Above 65% Threshold',
        message: `Prime Cost is ${primeCost.totals.primeCostPct.toFixed(1)}% (Food ${primeCost.totals.foodCostPct.toFixed(1)}% + Labor ${primeCost.totals.laborCostPct.toFixed(1)}%).`
      });
    }

    // 5. Inventory shrinkage / negative stock
    const negativeItems = (inventory || []).filter(i => Number(i.qty) < 0);
    if (negativeItems.length) {
      alerts.push({
        severity: 'danger',
        title: 'Negative Stock Detected',
        message: `${negativeItems.length} ingredient(s) currently show negative stock (${negativeItems.slice(0, 3).map(i => i.name).join(', ')}).`
      });
    }

    const highShrinkage = inventoryVariance.filter(r => r.theoreticalUsage > 0 && r.shrinkagePct >= 10);
    if (highShrinkage.length) {
      alerts.push({
        severity: 'warning',
        title: 'Inventory Shrinkage Alert',
        message: `${highShrinkage.length} ingredient(s) exceed 10% usage variance (top: ${highShrinkage[0].name} at ${highShrinkage[0].shrinkagePct.toFixed(1)}%).`
      });
    }

    // 6. Unmapped recipes notice
    if (menuMatrix.unmappedItems.length > 0 && currentSummary.orderCount > 0) {
      alerts.push({
        severity: 'info',
        title: 'Recipes Pending Mapping',
        message: `${menuMatrix.unmappedItems.length} sold dish(es) do not have recipe BOMs mapped yet, so their COGS is excluded from margins.`
      });
    }

    if (!alerts.length) {
      alerts.push({
        severity: 'success',
        title: 'Operations Healthy',
        message: currentSummary.orderCount > 0
          ? 'No anomaly alerts triggered for the selected period.'
          : 'Record sales, recipes, and labor costs to unlock live trend insights.'
      });
    }

    return alerts;
  }

  return {
    SQL_QUERIES,
    toLocalDateKey,
    addDays,
    enumerateDateKeys,
    resolveDateRange,
    getPreviousPeriodRange,
    pctDelta,
    buildMenuLookup,
    filterOrdersByRange,
    filterRecordsByDateProp,
    computeSalesSummary,
    computeSalesTrend,
    computeChannelDistribution,
    computePeakHoursHeatmap,
    computePaymentAndAuditSummary,
    computeMenuEngineeringMatrix,
    computePrimeCostTrend,
    computeInventoryVariance,
    computeCustomerRetentionAndForecast,
    computeSmartInsights
  };
}));

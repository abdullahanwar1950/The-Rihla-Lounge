(() => {
  'use strict';

  const STORAGE_KEYS = {
    legacyAuth: 'rihla_pos_auth_v1',
    accounts: 'rihla_pos_accounts_v1',
    session: 'rihla_pos_session_v1',
    inventory: 'rihla_pos_inventory_v1',
    orders: 'rihla_pos_orders_v1',
    settings: 'rihla_pos_settings_v1'
  };

  const DEFAULT_ADMIN = { id: 'rihla-admin', pass: 'rihla2026' };
  const DEFAULT_SALES = { id: 'rihla-sales', pass: 'sales2026' };

  const DEFAULT_INVENTORY = [
    { id: 'inv-1', name: 'Basmati Rice', category: 'Rice & Dry Goods', qty: 45, unit: 'kg', min: 15, cost: 165 },
    { id: 'inv-2', name: 'Mutton (Fresh Cut)', category: 'Meat & Poultry', qty: 18, unit: 'kg', min: 8, cost: 1150 },
    { id: 'inv-3', name: 'Beef Boneless', category: 'Meat & Poultry', qty: 22, unit: 'kg', min: 10, cost: 780 },
    { id: 'inv-4', name: 'Chicken (Whole / Cuts)', category: 'Meat & Poultry', qty: 30, unit: 'kg', min: 12, cost: 340 },
    { id: 'inv-5', name: 'Hilsa Fish', category: 'Seafood', qty: 6, unit: 'kg', min: 4, cost: 1450 },
    { id: 'inv-6', name: 'Saffron & Afghani Spice Blend', category: 'Produce & Spices', qty: 3, unit: 'kg', min: 1.5, cost: 2400 },
    { id: 'inv-7', name: 'Raisins & Almonds', category: 'Rice & Dry Goods', qty: 5, unit: 'kg', min: 3, cost: 920 },
    { id: 'inv-8', name: 'Espresso Coffee Beans', category: 'Dairy & Beverages', qty: 4, unit: 'kg', min: 2, cost: 1850 },
    { id: 'inv-9', name: 'Takeaway Boxes (Kraft)', category: 'Packaging & Supplies', qty: 180, unit: 'pcs', min: 60, cost: 18 }
  ];

  // Deterministic string hash that works on both file:// and https:// origins
  function hashPass(str) {
    let h1 = 0x811c9dc5;
    let h2 = 0x9e3779b9;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 ^= ch;
      h1 = Math.imul(h1, 0x01000193);
      h2 ^= ch + (i << 1);
      h2 = Math.imul(h2, 0x85ebca6b);
    }
    return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatMoney(amount) {
    return `৳ ${Math.round(amount).toLocaleString('en-US')}`;
  }

  function getLocalDateKey(dateInput = new Date()) {
    const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function readStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function getAccountsConfig() {
    let config = readStorage(STORAGE_KEYS.accounts, null);
    if (!config || !config.admin || !config.admin.id || !config.admin.passHash) {
      const legacy = readStorage(STORAGE_KEYS.legacyAuth, null);
      const admin = (legacy && legacy.id && legacy.passHash)
        ? { id: legacy.id, passHash: legacy.passHash }
        : { id: DEFAULT_ADMIN.id, passHash: hashPass(DEFAULT_ADMIN.pass) };

      config = {
        admin,
        salesUsers: [
          { id: DEFAULT_SALES.id, passHash: hashPass(DEFAULT_SALES.pass), active: true }
        ]
      };
      writeStorage(STORAGE_KEYS.accounts, config);
    }
    if (!Array.isArray(config.salesUsers)) {
      config.salesUsers = [];
      writeStorage(STORAGE_KEYS.accounts, config);
    }
    return config;
  }

  function getBillingSettings() {
    return readStorage(STORAGE_KEYS.settings, { vatPct: 0, servicePct: 0 });
  }

  function getInventory() {
    const raw = localStorage.getItem(STORAGE_KEYS.inventory);
    if (raw === null) {
      writeStorage(STORAGE_KEYS.inventory, DEFAULT_INVENTORY);
      return [...DEFAULT_INVENTORY];
    }
    return readStorage(STORAGE_KEYS.inventory, []);
  }

  function getOrders() {
    return readStorage(STORAGE_KEYS.orders, []);
  }

  let toastTimer = null;
  function showToast(msg) {
    const toast = document.getElementById('posToast');
    const msgEl = document.getElementById('posToastMsg');
    if (!toast || !msgEl) return;
    msgEl.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
  }

  // ==========================================
  // STATE
  // ==========================================
  const state = {
    staffId: null,
    role: null, // 'admin' | 'sales'
    activePortalTab: 'pos',
    posCategory: 'All',
    posSearch: '',
    orderType: 'Dine-In',
    paymentMethod: 'Cash',
    cart: [],
    invSearch: '',
    invCategory: 'All',
    invLowOnly: false,
    ordersSearch: '',
    menuSearch: '',
    menuCategory: 'All'
  };

  // ==========================================
  // AUTHENTICATION GATE
  // ==========================================
  const loginScreen = document.getElementById('posLoginScreen');
  const posApp = document.getElementById('posApp');
  const loginForm = document.getElementById('posLoginForm');
  const loginError = document.getElementById('loginError');
  const loginPassInput = document.getElementById('loginPassword');
  const toggleLoginPass = document.getElementById('toggleLoginPass');

  function authenticateCredentials(staffId, password) {
    const accounts = getAccountsConfig();
    const passHash = hashPass(password);
    if (staffId === accounts.admin.id && passHash === accounts.admin.passHash) {
      return { staffId: accounts.admin.id, role: 'admin' };
    }
    const salesUser = accounts.salesUsers.find(
      u => u.active !== false && u.id === staffId && u.passHash === passHash
    );
    if (salesUser) {
      return { staffId: salesUser.id, role: 'sales' };
    }
    return null;
  }

  function applyRolePermissions() {
    const isAdmin = state.role === 'admin';
    document.querySelectorAll('[data-admin-only="true"]').forEach(el => {
      el.classList.toggle('hidden', !isAdmin);
    });
    const roleLabel = isAdmin ? 'Admin' : 'Sales';
    document.getElementById('activeStaffName').textContent = `${state.staffId} (${roleLabel})`;
    if (!isAdmin) {
      switchPortalTab('pos');
    }
  }

  function unlockApp(staffId, role) {
    state.staffId = staffId;
    state.role = role;
    sessionStorage.setItem(STORAGE_KEYS.session, JSON.stringify({ staffId, role }));
    loginScreen.classList.add('hidden');
    posApp.classList.remove('hidden');
    initWorkspace();
    applyRolePermissions();
  }

  function lockApp() {
    state.staffId = null;
    state.role = null;
    state.cart = [];
    sessionStorage.removeItem(STORAGE_KEYS.session);
    posApp.classList.add('hidden');
    loginScreen.classList.remove('hidden');
    loginForm.reset();
    loginError.classList.add('hidden');
  }

  toggleLoginPass?.addEventListener('click', () => {
    const isPass = loginPassInput.type === 'password';
    loginPassInput.type = isPass ? 'text' : 'password';
    toggleLoginPass.setAttribute('aria-label', isPass ? 'Hide password' : 'Show password');
  });

  loginForm?.addEventListener('submit', e => {
    e.preventDefault();
    const enteredId = document.getElementById('loginStaffId').value.trim();
    const enteredPass = loginPassInput.value;
    const authResult = authenticateCredentials(enteredId, enteredPass);

    if (authResult) {
      loginError.classList.add('hidden');
      unlockApp(authResult.staffId, authResult.role);
    } else {
      loginError.textContent = 'Invalid Staff ID or Password (or account disabled).';
      loginError.classList.remove('hidden');
    }
  });

  document.getElementById('logoutBtn')?.addEventListener('click', lockApp);

  // ==========================================
  // MENU NORMALIZATION FOR POS
  // ==========================================
  function parseNumericPrice(raw) {
    if (!raw || raw === '---' || raw === 'MRP') return null;
    const match = String(raw).replace(/,/g, '').match(/\d+(\.\d+)?/);
    return match ? Number(match[0]) : null;
  }

  function getItemPriceOptions(item) {
    if (Array.isArray(item.prices)) {
      const labels = (item.priceLabel || '').split('/').map(s => s.trim());
      const options = [];
      item.prices.forEach((p, idx) => {
        const num = parseNumericPrice(p);
        if (num !== null) {
          options.push({ label: labels[idx] || `Option ${idx + 1}`, price: num });
        }
      });
      return options;
    }

    const raw = String(item.price || '');
    if (raw.includes('/') && !raw.toLowerCase().includes('person')) {
      const parts = raw.split('/').map(s => s.trim());
      const options = [];
      parts.forEach((p, idx) => {
        const num = parseNumericPrice(p);
        if (num !== null) {
          options.push({ label: `Option ${idx + 1}`, price: num });
        }
      });
      if (options.length) return options;
    }

    const single = parseNumericPrice(raw);
    if (single !== null) {
      const suffix = raw.toLowerCase().includes('person') ? 'Per Person' : '';
      return [{ label: suffix, price: single }];
    }
    return [];
  }

  function getCurrentMenuData() {
    if (window.RihlaMenu) return window.RihlaMenu.get();
    return typeof menuData !== 'undefined' && Array.isArray(menuData) ? menuData : [];
  }

  function buildFlatMenu() {
    const current = getCurrentMenuData();
    const list = [];
    current.forEach(cat => {
      (cat.subCategories || []).forEach(sub => {
        (sub.items || []).forEach(item => {
          list.push({
            category: cat.tab,
            subCategory: sub.name,
            name: item.name,
            rawPrice: item.price || (item.prices ? item.prices.join(' / ') : '---'),
            options: getItemPriceOptions(item)
          });
        });
      });
    });
    return list;
  }

  let flatMenu = [];

  // ==========================================
  // POS RENDERING & CART
  // ==========================================
  function renderPosCategories() {
    const container = document.getElementById('posCategoryTabs');
    const categories = ['All', ...getCurrentMenuData().map(c => c.tab)];
    container.innerHTML = categories.map(cat => {
      const active = state.posCategory === cat;
      return `<button type="button" class="pos-cat-btn flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${active ? 'border-gold-500/50 bg-gold-500/15 text-gold-400' : 'border-white/10 text-neutral-400 hover:text-white'}" data-category="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`;
    }).join('');
  }

  function renderPosMenu() {
    const grid = document.getElementById('posMenuGrid');
    const q = state.posSearch.trim().toLowerCase();
    const filtered = flatMenu.filter(item => {
      const catOk = state.posCategory === 'All' || item.category === state.posCategory;
      const searchOk = !q || item.name.toLowerCase().includes(q) || item.subCategory.toLowerCase().includes(q);
      return catOk && searchOk;
    });

    if (!filtered.length) {
      grid.innerHTML = `<div class="col-span-full text-center py-12 text-neutral-500 text-sm rounded-2xl border border-white/5 bg-dark-400/40">No dishes match your search.</div>`;
      return;
    }

    grid.innerHTML = filtered.map((item, idx) => {
      let actionsHtml = '';
      if (item.options.length === 1 && !item.options[0].label) {
        actionsHtml = `<button type="button" class="pos-add-btn px-3 py-1.5 rounded-lg bg-gold-500/15 border border-gold-500/30 text-gold-400 hover:bg-gold-500/25 text-xs font-semibold whitespace-nowrap" data-menu-idx="${idx}" data-opt-idx="0">${formatMoney(item.options[0].price)}</button>`;
      } else if (item.options.length >= 1) {
        actionsHtml = `<div class="flex flex-wrap gap-1.5 mt-2">${item.options.map((opt, oi) =>
          `<button type="button" class="pos-add-btn px-2.5 py-1 rounded-lg bg-gold-500/10 border border-gold-500/25 text-gold-300 hover:bg-gold-500/25 text-[11px] font-medium" data-menu-idx="${idx}" data-opt-idx="${oi}">${opt.label ? `${escapeHtml(opt.label)}: ` : ''}${formatMoney(opt.price)}</button>`
        ).join('')}</div>`;
      } else {
        actionsHtml = `<button type="button" class="pos-custom-price-btn px-3 py-1.5 rounded-lg border border-white/15 bg-white/[0.04] text-neutral-300 hover:border-gold-500/40 hover:text-gold-400 text-xs whitespace-nowrap" data-name="${escapeHtml(item.name)}">Set Price (${escapeHtml(item.rawPrice)})</button>`;
      }

      const inlineAction = item.options.length <= 1 && (!item.options[0] || !item.options[0].label);
      return `
        <div class="rounded-xl border border-white/10 bg-dark-400/70 hover:border-gold-500/30 transition-colors p-3.5 ${inlineAction ? 'flex items-center justify-between gap-3' : ''}" data-filtered-idx="${idx}">
          <div class="min-w-0">
            <p class="text-sm font-medium text-white truncate" title="${escapeHtml(item.name)}">${escapeHtml(item.name)}</p>
            <p class="text-[11px] text-neutral-500">${escapeHtml(item.subCategory)}</p>
          </div>
          ${actionsHtml}
        </div>
      `;
    }).join('');

    grid._renderedItems = filtered;
  }

  function addToCart(name, variant, price) {
    const key = `${name}__${variant || ''}`;
    const existing = state.cart.find(c => c.key === key && c.price === price);
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({ key, name, variant: variant || '', price, qty: 1 });
    }
    renderCart();
  }

  function computeCartTotals() {
    const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const discountPct = Math.min(100, Math.max(0, Number(document.getElementById('cartDiscountPct')?.value || 0)));
    const discountAmount = subtotal * (discountPct / 100);
    const discountedSubtotal = Math.max(0, subtotal - discountAmount);
    const settings = getBillingSettings();
    const vatPct = Number(settings.vatPct || 0);
    const servicePct = Number(settings.servicePct || 0);
    const taxAmount = discountedSubtotal * ((vatPct + servicePct) / 100);
    const total = Math.round(discountedSubtotal + taxAmount);
    return { subtotal, discountPct, discountAmount, vatPct, servicePct, taxAmount, total };
  }

  function renderCart() {
    const container = document.getElementById('posCartItems');
    if (!state.cart.length) {
      container.innerHTML = `<div class="text-center py-8 text-xs text-neutral-600">No items added yet.</div>`;
    } else {
      container.innerHTML = state.cart.map((item, idx) => `
        <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-dark-500/70 border border-white/5">
          <div class="min-w-0 flex-1">
            <p class="text-xs font-medium text-white truncate">${escapeHtml(item.name)}</p>
            <p class="text-[11px] text-neutral-500">${item.variant ? `${escapeHtml(item.variant)} • ` : ''}${formatMoney(item.price)}</p>
          </div>
          <div class="flex items-center gap-1.5">
            <button type="button" class="cart-qty-btn w-6 h-6 rounded-md border border-white/10 text-xs text-neutral-300 hover:border-gold-500/40" data-idx="${idx}" data-delta="-1">-</button>
            <span class="w-5 text-center text-xs font-semibold text-white">${item.qty}</span>
            <button type="button" class="cart-qty-btn w-6 h-6 rounded-md border border-white/10 text-xs text-neutral-300 hover:border-gold-500/40" data-idx="${idx}" data-delta="1">+</button>
            <button type="button" class="cart-remove-btn ml-1 text-neutral-600 hover:text-red-400 text-xs" data-idx="${idx}" aria-label="Remove item">&times;</button>
          </div>
        </div>
      `).join('');
    }

    const totals = computeCartTotals();
    document.getElementById('cartSubtotal').textContent = formatMoney(totals.subtotal);
    const taxRow = document.getElementById('cartTaxRow');
    if (totals.vatPct + totals.servicePct > 0) {
      taxRow.classList.remove('hidden');
      document.getElementById('cartTaxLabel').textContent = `VAT (${totals.vatPct}%) + Service (${totals.servicePct}%)`;
      document.getElementById('cartTaxAmount').textContent = formatMoney(totals.taxAmount);
    } else {
      taxRow.classList.add('hidden');
    }
    document.getElementById('cartTotal').textContent = formatMoney(totals.total);
  }

  // ==========================================
  // INVENTORY (ADMIN ONLY)
  // ==========================================
  function getStockStatus(item) {
    if (item.qty <= 0) return { label: 'Out of Stock', cls: 'bg-red-500/15 text-red-300 border-red-500/30' };
    if (item.qty <= item.min) return { label: 'Low Stock', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/30' };
    return { label: 'In Stock', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' };
  }

  function renderInventory() {
    if (state.role !== 'admin') return;
    const items = getInventory();
    const lowCount = items.filter(i => i.qty > 0 && i.qty <= i.min).length;
    const outCount = items.filter(i => i.qty <= 0).length;
    const alertTotal = lowCount + outCount;
    const stockValue = items.reduce((sum, i) => sum + (Number(i.qty) * Number(i.cost || 0)), 0);

    document.getElementById('invStatTotal').textContent = String(items.length);
    document.getElementById('invStatLow').textContent = String(lowCount);
    document.getElementById('invStatOut').textContent = String(outCount);
    document.getElementById('invStatValue').textContent = formatMoney(stockValue);

    const badge = document.getElementById('lowStockBadge');
    if (alertTotal > 0) {
      badge.textContent = String(alertTotal);
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }

    const q = state.invSearch.trim().toLowerCase();
    const filtered = items.filter(item => {
      const catOk = state.invCategory === 'All' || item.category === state.invCategory;
      const qOk = !q || item.name.toLowerCase().includes(q) || item.category.toLowerCase().includes(q);
      const lowOk = !state.invLowOnly || item.qty <= item.min;
      return catOk && qOk && lowOk;
    });

    const tbody = document.getElementById('inventoryTableBody');
    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="7" class="py-10 text-center text-neutral-500 text-sm">No inventory items found.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map(item => {
      const status = getStockStatus(item);
      return `
        <tr class="hover:bg-white/[0.02]">
          <td class="py-3.5 px-4 font-medium text-white">${escapeHtml(item.name)}</td>
          <td class="py-3.5 px-4 text-neutral-400 text-xs">${escapeHtml(item.category)}</td>
          <td class="py-3.5 px-4">
            <div class="inline-flex items-center gap-2">
              <button type="button" class="inv-step-btn w-6 h-6 rounded-md border border-white/10 text-xs text-neutral-300 hover:border-gold-500/40" data-id="${escapeHtml(item.id)}" data-delta="-1">-</button>
              <span class="font-semibold text-white min-w-[58px] text-center">${item.qty} ${escapeHtml(item.unit)}</span>
              <button type="button" class="inv-step-btn w-6 h-6 rounded-md border border-white/10 text-xs text-neutral-300 hover:border-gold-500/40" data-id="${escapeHtml(item.id)}" data-delta="1">+</button>
            </div>
          </td>
          <td class="py-3.5 px-4 text-neutral-400 text-xs">${item.min} ${escapeHtml(item.unit)}</td>
          <td class="py-3.5 px-4 text-neutral-300 text-xs">${formatMoney(item.cost)}</td>
          <td class="py-3.5 px-4"><span class="inline-block px-2.5 py-0.5 rounded-full text-[11px] border ${status.cls}">${status.label}</span></td>
          <td class="py-3.5 px-4 text-right whitespace-nowrap">
            <button type="button" class="inv-edit-btn text-xs text-gold-400 hover:underline mr-3" data-id="${escapeHtml(item.id)}">Edit</button>
            <button type="button" class="inv-del-btn text-xs text-red-400 hover:underline" data-id="${escapeHtml(item.id)}">Delete</button>
          </td>
        </tr>
      `;
    }).join('');
  }

  function openInventoryModal(item = null) {
    document.getElementById('inventoryModalTitle').textContent = item ? 'Edit Stock Item' : 'Add Stock Item';
    document.getElementById('invItemId').value = item ? item.id : '';
    document.getElementById('invItemName').value = item ? item.name : '';
    document.getElementById('invItemCategory').value = item ? item.category : 'Meat & Poultry';
    document.getElementById('invItemUnit').value = item ? item.unit : 'kg';
    document.getElementById('invItemQty').value = item ? item.qty : 0;
    document.getElementById('invItemMin').value = item ? item.min : 5;
    document.getElementById('invItemCost').value = item ? item.cost : 0;
    document.getElementById('inventoryModal').classList.remove('hidden');
  }

  // ==========================================
  // ORDERS & RECEIPTS
  // ==========================================
  function formatCustomerCell(order) {
    const parts = [];
    if (order.customerName) parts.push(`<span class="text-white font-medium">${escapeHtml(order.customerName)}</span>`);
    if (order.customerPhone) parts.push(`<span class="text-neutral-300">${escapeHtml(order.customerPhone)}</span>`);
    if (order.membershipNo) parts.push(`<span class="text-gold-400 text-[10px]">Member: ${escapeHtml(order.membershipNo)}</span>`);
    return parts.length ? parts.join('<br>') : '<span class="text-neutral-600">—</span>';
  }

  function renderOrders() {
    if (state.role !== 'admin') return;
    const orders = getOrders();
    const todayKey = getLocalDateKey();
    const todayOrders = orders.filter(o => o.createdAt && getLocalDateKey(o.createdAt) === todayKey);
    const todaySales = todayOrders.reduce((s, o) => s + Number(o.total || 0), 0);
    const totalSales = orders.reduce((s, o) => s + Number(o.total || 0), 0);
    const avgTicket = orders.length ? totalSales / orders.length : 0;

    document.getElementById('ordStatTodaySales').textContent = formatMoney(todaySales);
    document.getElementById('ordStatTodayCount').textContent = String(todayOrders.length);
    document.getElementById('ordStatTotalSales').textContent = formatMoney(totalSales);
    document.getElementById('ordStatAvg').textContent = formatMoney(avgTicket);

    const q = state.ordersSearch.trim().toLowerCase();
    const filtered = orders.filter(o =>
      !q ||
      (o.id || '').toLowerCase().includes(q) ||
      (o.tableRef || '').toLowerCase().includes(q) ||
      (o.customerName || '').toLowerCase().includes(q) ||
      (o.customerPhone || '').toLowerCase().includes(q) ||
      (o.membershipNo || '').toLowerCase().includes(q) ||
      (o.soldBy || '').toLowerCase().includes(q) ||
      (o.paymentMethod || '').toLowerCase().includes(q)
    );

    const tbody = document.getElementById('ordersTableBody');
    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="9" class="py-10 text-center text-neutral-500 text-sm">No orders recorded yet.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map(order => {
      const itemCount = (order.items || []).reduce((s, i) => s + i.qty, 0);
      const summary = (order.items || []).slice(0, 2).map(i => `${i.qty}x ${i.name}`).join(', ') + ((order.items || []).length > 2 ? '…' : '');
      const dateStr = new Date(order.createdAt).toLocaleString();
      const staffTag = order.soldBy || '—';
      return `
        <tr class="hover:bg-white/[0.02]">
          <td class="py-3 px-4 font-semibold text-gold-400">${escapeHtml(order.id)}</td>
          <td class="py-3 px-4 text-xs text-neutral-400">${escapeHtml(dateStr)}</td>
          <td class="py-3 px-4 text-xs text-neutral-300">${escapeHtml(staffTag)}</td>
          <td class="py-3 px-4 text-xs leading-snug">${formatCustomerCell(order)}</td>
          <td class="py-3 px-4 text-xs text-white">${escapeHtml(order.orderType)}${order.tableRef ? ` • ${escapeHtml(order.tableRef)}` : ''}</td>
          <td class="py-3 px-4 text-xs text-neutral-300">${itemCount} items <span class="text-neutral-500">(${escapeHtml(summary)})</span></td>
          <td class="py-3 px-4 text-xs text-neutral-300">${escapeHtml(order.paymentMethod)}</td>
          <td class="py-3 px-4 font-semibold text-white">${formatMoney(order.total)}</td>
          <td class="py-3 px-4 text-right whitespace-nowrap">
            <button type="button" class="ord-receipt-btn text-xs text-gold-400 hover:underline mr-3" data-id="${escapeHtml(order.id)}">Receipt</button>
            <button type="button" class="ord-del-btn text-xs text-red-400 hover:underline" data-id="${escapeHtml(order.id)}">Void</button>
          </td>
        </tr>
      `;
    }).join('');
  }

  function showReceipt(order) {
    const area = document.getElementById('receiptPrintArea');
    const itemsHtml = (order.items || []).map(i => `
      <div class="flex justify-between gap-2">
        <span>${i.qty}x ${escapeHtml(i.name)}${i.variant ? ` (${escapeHtml(i.variant)})` : ''}</span>
        <span class="whitespace-nowrap">${formatMoney(i.price * i.qty)}</span>
      </div>
    `).join('');

    area.innerHTML = `
      <div class="text-center border-b border-white/10 pb-3">
        <p class="font-display text-lg font-semibold text-gold-400">The Rihla Lounge</p>
        <p class="text-[11px] text-neutral-400">6th Avenue, Plot-20, Uttara Sector 17, Dhaka</p>
        <p class="text-[11px] text-neutral-500 mt-1">Order ${escapeHtml(order.id)} &bull; ${escapeHtml(new Date(order.createdAt).toLocaleString())}</p>
        <p class="text-[11px] text-neutral-400">${escapeHtml(order.orderType)}${order.tableRef ? ` — ${escapeHtml(order.tableRef)}` : ''} &bull; Guests: ${Number(order.guests || 1)}${order.soldBy ? ` &bull; Staff: ${escapeHtml(order.soldBy)}` : ''}</p>
        ${(order.customerName || order.customerPhone || order.membershipNo) ? `<p class="text-[11px] text-neutral-300 mt-0.5">${[order.customerName, order.customerPhone, order.membershipNo ? `Member: ${order.membershipNo}` : ''].filter(Boolean).map(escapeHtml).join(' • ')}</p>` : ''}
      </div>
      <div class="space-y-1.5 py-2 border-b border-white/10">${itemsHtml}</div>
      <div class="space-y-1 pt-1">
        <div class="flex justify-between text-neutral-400"><span>Subtotal</span><span>${formatMoney(order.subtotal)}</span></div>
        ${order.discountAmount > 0 ? `<div class="flex justify-between text-neutral-400"><span>Discount (${order.discountPct}%)</span><span>-${formatMoney(order.discountAmount)}</span></div>` : ''}
        ${order.taxAmount > 0 ? `<div class="flex justify-between text-neutral-400"><span>VAT &amp; Service</span><span>${formatMoney(order.taxAmount)}</span></div>` : ''}
        <div class="flex justify-between text-sm font-semibold text-white pt-1 border-t border-white/10"><span>Total (${escapeHtml(order.paymentMethod)})</span><span class="text-gold-400">${formatMoney(order.total)}</span></div>
      </div>
      <p class="text-center text-[11px] text-neutral-500 pt-2">Thank you for dining with us!</p>
    `;
    document.getElementById('receiptModal').classList.remove('hidden');
  }

  // ==========================================
  // DAILY SALES REPORT (SALESPERSON & ADMIN)
  // ==========================================
  function getDailyReportOrders() {
    const todayKey = getLocalDateKey();
    const orders = getOrders().filter(o => o.createdAt && getLocalDateKey(o.createdAt) === todayKey);
    if (state.role === 'admin') return orders;
    return orders.filter(o => o.soldBy === state.staffId);
  }

  function renderDailyReport() {
    const dailyOrders = getDailyReportOrders();
    const totalSales = dailyOrders.reduce((s, o) => s + Number(o.total || 0), 0);
    const totalCustomers = dailyOrders.reduce((s, o) => s + Math.max(1, Number(o.guests || 1)), 0);
    const avgOrder = dailyOrders.length ? totalSales / dailyOrders.length : 0;

    const paymentTotals = { Cash: 0, Card: 0, 'bKash / Nagad': 0 };
    dailyOrders.forEach(o => {
      const pm = o.paymentMethod || 'Cash';
      paymentTotals[pm] = (paymentTotals[pm] || 0) + Number(o.total || 0);
    });

    const scopeText = state.role === 'admin'
      ? `All staff sales for ${new Date().toLocaleDateString()}`
      : `Daily sales for ${state.staffId} • ${new Date().toLocaleDateString()}`;
    document.getElementById('dailyReportSubtitle').textContent = scopeText;
    document.getElementById('dailyDateLabel').textContent = new Date().toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
    document.getElementById('dailyStatSales').textContent = formatMoney(totalSales);
    document.getElementById('dailyStatCustomers').textContent = String(totalCustomers);
    document.getElementById('dailyStatOrdersSub').textContent = `${dailyOrders.length} ${dailyOrders.length === 1 ? 'order' : 'orders'} completed`;
    document.getElementById('dailyStatAvg').textContent = formatMoney(avgOrder);

    document.getElementById('dailyStatPayments').innerHTML = Object.entries(paymentTotals)
      .map(([method, amt]) => `<div class="flex justify-between gap-2"><span class="text-neutral-400">${escapeHtml(method)}</span><span class="font-medium text-white">${formatMoney(amt)}</span></div>`)
      .join('');

    const tbody = document.getElementById('dailyTableBody');
    if (!dailyOrders.length) {
      tbody.innerHTML = `<tr><td colspan="9" class="py-10 text-center text-neutral-500 text-sm">No sales recorded today yet.</td></tr>`;
      return;
    }

    tbody.innerHTML = dailyOrders.map(order => {
      const itemCount = (order.items || []).reduce((s, i) => s + Number(i.qty || 0), 0);
      const summary = (order.items || []).slice(0, 2).map(i => `${i.qty}x ${i.name}`).join(', ') + ((order.items || []).length > 2 ? '…' : '');
      const timeStr = new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const guests = Math.max(1, Number(order.guests || 1));
      return `
        <tr class="hover:bg-white/[0.02]">
          <td class="py-3 px-4 font-semibold text-gold-400">${escapeHtml(order.id)}</td>
          <td class="py-3 px-4 text-xs text-neutral-400">${escapeHtml(timeStr)}</td>
          <td class="py-3 px-4 text-xs leading-snug">${formatCustomerCell(order)}</td>
          <td class="py-3 px-4 text-xs text-white">${escapeHtml(order.orderType)}${order.tableRef ? ` • ${escapeHtml(order.tableRef)}` : ''}</td>
          <td class="py-3 px-4 text-xs text-neutral-300">${guests}</td>
          <td class="py-3 px-4 text-xs text-neutral-300">${itemCount} items <span class="text-neutral-500">(${escapeHtml(summary)})</span></td>
          <td class="py-3 px-4 text-xs text-neutral-300">${escapeHtml(order.paymentMethod)}</td>
          <td class="py-3 px-4 font-semibold text-white">${formatMoney(order.total)}</td>
          <td class="py-3 px-4 text-right whitespace-nowrap">
            <button type="button" class="daily-receipt-btn text-xs text-gold-400 hover:underline" data-id="${escapeHtml(order.id)}">Receipt</button>
          </td>
        </tr>
      `;
    }).join('');
  }

  function downloadDailyExcel() {
    const dailyOrders = getDailyReportOrders();
    const todayKey = getLocalDateKey();
    const totalSales = dailyOrders.reduce((s, o) => s + Number(o.total || 0), 0);
    const totalCustomers = dailyOrders.reduce((s, o) => s + Math.max(1, Number(o.guests || 1)), 0);
    const avgOrder = dailyOrders.length ? Math.round(totalSales / dailyOrders.length) : 0;

    const paymentTotals = {};
    dailyOrders.forEach(o => {
      const pm = o.paymentMethod || 'Cash';
      paymentTotals[pm] = (paymentTotals[pm] || 0) + Number(o.total || 0);
    });

    const summaryRows = [];
    const summaryHeaderRows = [];
    const addHeader = (colA, colB) => {
      summaryHeaderRows.push(summaryRows.length);
      summaryRows.push([colA, colB]);
    };

    addHeader('The Rihla Lounge — Daily Sales Report', '');
    summaryRows.push(['Report Date', new Date().toLocaleDateString()]);
    summaryRows.push(['Generated At', new Date().toLocaleString()]);
    summaryRows.push(['Staff ID', state.role === 'admin' ? `${state.staffId} (All Staff)` : state.staffId]);
    summaryRows.push(['', '']);

    addHeader('Daily Metrics', 'Value');
    summaryRows.push(['Number of Customers', totalCustomers]);
    summaryRows.push(['Completed Orders', dailyOrders.length]);
    summaryRows.push(['Total Sales Amount (BDT)', Math.round(totalSales)]);
    summaryRows.push(['Average Order Value (BDT)', avgOrder]);
    summaryRows.push(['', '']);

    addHeader('Payment Method Breakdown', 'Amount (BDT)');
    Object.entries(paymentTotals).forEach(([method, amt]) => summaryRows.push([method, Math.round(amt)]));

    const orderRows = [
      ['Order ID', 'Time', 'Sold By', 'Order Type', 'Table #', 'Customer Name', 'Mobile Number', 'Membership No.', 'Guests', 'Items Count', 'Subtotal (BDT)', 'Discount (BDT)', 'VAT & Service (BDT)', 'Total (BDT)', 'Payment Method'],
      ...dailyOrders.map(o => [
        o.id || '',
        new Date(o.createdAt).toLocaleTimeString(),
        o.soldBy || '',
        o.orderType || '',
        o.tableRef || '',
        o.customerName || '',
        o.customerPhone || '',
        o.membershipNo || '',
        Math.max(1, Number(o.guests || 1)),
        (o.items || []).reduce((s, i) => s + Number(i.qty || 0), 0),
        Math.round(o.subtotal || 0),
        Math.round(o.discountAmount || 0),
        Math.round(o.taxAmount || 0),
        Math.round(o.total || 0),
        o.paymentMethod || ''
      ])
    ];

    const itemRows = [
      ['Order ID', 'Time', 'Item Name', 'Variant', 'Unit Price (BDT)', 'Quantity', 'Line Total (BDT)']
    ];
    dailyOrders.forEach(o => {
      const tStr = new Date(o.createdAt).toLocaleTimeString();
      (o.items || []).forEach(item => {
        itemRows.push([
          o.id || '',
          tStr,
          item.name || '',
          item.variant || '',
          Number(item.price || 0),
          Number(item.qty || 0),
          Math.round(Number(item.price || 0) * Number(item.qty || 0))
        ]);
      });
    });

    const blob = buildXlsxWorkbook([
      { name: 'Daily Summary', rows: summaryRows, headerRows: summaryHeaderRows },
      { name: 'Today Orders', rows: orderRows },
      { name: 'Today Items', rows: itemRows }
    ]);

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const staffSlug = state.role === 'admin' ? 'all' : (state.staffId || 'sales');
    a.download = `Rihla-Daily-Sales-${staffSlug}-${todayKey}.xlsx`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Daily Sales Excel (.xlsx) downloaded.');
  }

  // ==========================================
  // SALESPERSON ACCOUNT MANAGEMENT (ADMIN)
  // ==========================================
  function renderSalesAccounts() {
    if (state.role !== 'admin') return;
    const container = document.getElementById('salesAccountsList');
    const accounts = getAccountsConfig();
    if (!accounts.salesUsers.length) {
      container.innerHTML = `<p class="text-xs text-neutral-500 py-2">No salesperson accounts configured yet.</p>`;
      return;
    }
    container.innerHTML = accounts.salesUsers.map(user => {
      const active = user.active !== false;
      return `
        <div class="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-dark-500/70 border border-white/5 text-xs">
          <div class="flex items-center gap-2 min-w-0">
            <span class="w-2 h-2 rounded-full ${active ? 'bg-emerald-400' : 'bg-neutral-600'}"></span>
            <span class="font-medium text-white truncate">${escapeHtml(user.id)}</span>
            <span class="text-[10px] px-2 py-0.5 rounded-full border ${active ? 'border-emerald-500/30 text-emerald-300 bg-emerald-500/10' : 'border-white/10 text-neutral-500'}">${active ? 'Active' : 'Disabled'}</span>
          </div>
          <div class="flex items-center gap-3 flex-shrink-0">
            <button type="button" class="sales-toggle-btn text-gold-400 hover:underline" data-id="${escapeHtml(user.id)}">${active ? 'Disable' : 'Enable'}</button>
            <button type="button" class="sales-del-btn text-red-400 hover:underline" data-id="${escapeHtml(user.id)}">Remove</button>
          </div>
        </div>
      `;
    }).join('');
  }

  // ==========================================
  // PURE-JS EXCEL (.XLSX) WORKBOOK GENERATOR
  // ==========================================
  const CRC_TABLE = (() => {
    const tbl = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) {
        c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      }
      tbl[i] = c >>> 0;
    }
    return tbl;
  })();

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
      crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function escapeXml(value) {
    return String(value ?? '')
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  function colIndexToLetter(index) {
    let col = '';
    let n = index + 1;
    while (n > 0) {
      const rem = (n - 1) % 26;
      col = String.fromCharCode(65 + rem) + col;
      n = Math.floor((n - 1) / 26);
    }
    return col;
  }

  function buildWorksheetXml(rows, headerRowIndices = [0]) {
    const headerSet = new Set(headerRowIndices);
    const colWidths = [];
    rows.forEach(row => {
      row.forEach((cell, cIdx) => {
        const len = String(cell ?? '').length;
        colWidths[cIdx] = Math.min(42, Math.max(colWidths[cIdx] || 10, len + 4));
      });
    });

    const colsXml = colWidths.length
      ? `<cols>${colWidths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols>`
      : '';

    const rowsXml = rows.map((row, rIdx) => {
      const rowNum = rIdx + 1;
      const isHeader = headerSet.has(rIdx);
      const styleAttr = isHeader ? ' s="1"' : '';
      const cellsXml = row.map((val, cIdx) => {
        const ref = `${colIndexToLetter(cIdx)}${rowNum}`;
        if (typeof val === 'number' && Number.isFinite(val)) {
          return `<c r="${ref}"${styleAttr}><v>${val}</v></c>`;
        }
        return `<c r="${ref}" t="inlineStr"${styleAttr}><is><t xml:space="preserve">${escapeXml(val)}</t></is></c>`;
      }).join('');
      return `<row r="${rowNum}">${cellsXml}</row>`;
    }).join('');

    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
      colsXml +
      `<sheetData>${rowsXml}</sheetData>` +
      `</worksheet>`;
  }

  function buildZipStore(files) {
    const encoder = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    const now = new Date();
    const dosTime = ((now.getHours() & 0x1f) << 11) | ((now.getMinutes() & 0x3f) << 5) | ((now.getSeconds() >> 1) & 0x1f);
    const dosDate = (((Math.max(1980, now.getFullYear()) - 1980) & 0x7f) << 9) | (((now.getMonth() + 1) & 0x0f) << 5) | (now.getDate() & 0x1f);

    files.forEach(file => {
      const nameBytes = encoder.encode(file.name);
      const dataBytes = encoder.encode(file.content);
      const crc = crc32(dataBytes);
      const size = dataBytes.length;

      const localHeader = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(localHeader.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true);
      lv.setUint16(8, 0, true);
      lv.setUint16(10, dosTime, true);
      lv.setUint16(12, dosDate, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, size, true);
      lv.setUint32(22, size, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      localHeader.set(nameBytes, 30);

      localParts.push(localHeader, dataBytes);

      const centralHeader = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(centralHeader.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, dosTime, true);
      cv.setUint16(14, dosDate, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, size, true);
      cv.setUint32(24, size, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      centralHeader.set(nameBytes, 46);

      centralParts.push(centralHeader);
      offset += localHeader.length + size;
    });

    const cdSize = centralParts.reduce((sum, p) => sum + p.length, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, cdSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    return new Blob([...localParts, ...centralParts, eocd], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
  }

  function buildXlsxWorkbook(sheets) {
    const sheetOverrides = sheets.map((_, i) =>
      `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`
    ).join('');

    const sheetEntries = sheets.map((s, i) =>
      `<sheet name="${escapeXml(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`
    ).join('');

    const sheetRels = sheets.map((_, i) =>
      `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`
    ).join('');

    const stylesRelId = `rId${sheets.length + 1}`;

    const files = [
      {
        name: '[Content_Types].xml',
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
          `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
          `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
          `<Default Extension="xml" ContentType="application/xml"/>` +
          `<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>` +
          `<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>` +
          sheetOverrides +
          `</Types>`
      },
      {
        name: '_rels/.rels',
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
          `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
          `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>` +
          `</Relationships>`
      },
      {
        name: 'xl/workbook.xml',
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
          `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
          `<sheets>${sheetEntries}</sheets>` +
          `</workbook>`
      },
      {
        name: 'xl/_rels/workbook.xml.rels',
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
          `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
          sheetRels +
          `<Relationship Id="${stylesRelId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>` +
          `</Relationships>`
      },
      {
        name: 'xl/styles.xml',
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
          `<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
          `<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FF1A1A1A"/><name val="Calibri"/></font></fonts>` +
          `<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF5E6B3"/></patternFill></fill></fills>` +
          `<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>` +
          `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>` +
          `<cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs>` +
          `</styleSheet>`
      },
      ...sheets.map((s, i) => ({
        name: `xl/worksheets/sheet${i + 1}.xml`,
        content: buildWorksheetXml(s.rows, s.headerRows || [0])
      }))
    ];

    return buildZipStore(files);
  }

  function downloadFullExcel() {
    if (state.role !== 'admin') {
      showToast('Only Admin can export full Excel reports.');
      return;
    }

    const orders = getOrders();
    const inventory = getInventory();
    const todayKey = getLocalDateKey();
    const todayOrders = orders.filter(o => o.createdAt && getLocalDateKey(o.createdAt) === todayKey);
    const todaySales = todayOrders.reduce((s, o) => s + Number(o.total || 0), 0);
    const totalSales = orders.reduce((s, o) => s + Number(o.total || 0), 0);
    const avgTicket = orders.length ? Math.round(totalSales / orders.length) : 0;

    // Groupings for Summary sheet
    const paymentTotals = {};
    const staffTotals = {};
    orders.forEach(o => {
      const pm = o.paymentMethod || 'Unknown';
      paymentTotals[pm] = (paymentTotals[pm] || 0) + Number(o.total || 0);
      const staff = o.soldBy || 'Unknown';
      if (!staffTotals[staff]) staffTotals[staff] = { orders: 0, total: 0 };
      staffTotals[staff].orders += 1;
      staffTotals[staff].total += Number(o.total || 0);
    });

    const invLow = inventory.filter(i => i.qty > 0 && i.qty <= i.min).length;
    const invOut = inventory.filter(i => i.qty <= 0).length;
    const invVal = Math.round(inventory.reduce((s, i) => s + Number(i.qty) * Number(i.cost || 0), 0));

    const summaryRows = [];
    const summaryHeaderRows = [];
    const addSummaryHeader = (colA, colB) => {
      summaryHeaderRows.push(summaryRows.length);
      summaryRows.push([colA, colB]);
    };

    addSummaryHeader('The Rihla Lounge — Full POS & Inventory Report', '');
    summaryRows.push(['Generated At', new Date().toLocaleString()]);
    summaryRows.push(['Exported By (Admin)', state.staffId || 'admin']);
    summaryRows.push(['', '']);

    addSummaryHeader('Sales Overview', 'Value');
    summaryRows.push(['Today Orders', todayOrders.length]);
    summaryRows.push(['Today Sales (BDT)', Math.round(todaySales)]);
    summaryRows.push(['All-Time Orders', orders.length]);
    summaryRows.push(['All-Time Revenue (BDT)', Math.round(totalSales)]);
    summaryRows.push(['Average Ticket (BDT)', avgTicket]);
    summaryRows.push(['', '']);

    addSummaryHeader('Revenue by Payment Method', 'Amount (BDT)');
    Object.entries(paymentTotals).forEach(([method, amt]) => summaryRows.push([method, Math.round(amt)]));
    summaryRows.push(['', '']);

    addSummaryHeader('Sales by Staff ID', 'Orders / Revenue (BDT)');
    Object.entries(staffTotals).forEach(([staff, data]) => summaryRows.push([`${staff} (${data.orders} orders)`, Math.round(data.total)]));
    summaryRows.push(['', '']);

    addSummaryHeader('Inventory Overview', 'Value');
    summaryRows.push(['Total Stock Items', inventory.length]);
    summaryRows.push(['Low Stock Alerts', invLow]);
    summaryRows.push(['Out of Stock Items', invOut]);
    summaryRows.push(['Estimated Stock Value (BDT)', invVal]);

    const orderRows = [
      ['Order ID', 'Date', 'Time', 'Sold By', 'Role', 'Order Type', 'Table #', 'Customer Name', 'Mobile Number', 'Membership No.', 'Guests', 'Items Count', 'Subtotal (BDT)', 'Discount %', 'Discount (BDT)', 'VAT & Service (BDT)', 'Total (BDT)', 'Payment Method'],
      ...orders.map(o => {
        const dt = new Date(o.createdAt);
        const itemCount = (o.items || []).reduce((s, i) => s + Number(i.qty || 0), 0);
        return [
          o.id || '',
          dt.toLocaleDateString(),
          dt.toLocaleTimeString(),
          o.soldBy || '',
          o.soldByRole || '',
          o.orderType || '',
          o.tableRef || '',
          o.customerName || '',
          o.customerPhone || '',
          o.membershipNo || '',
          Math.max(1, Number(o.guests || 1)),
          itemCount,
          Math.round(o.subtotal || 0),
          Number(o.discountPct || 0),
          Math.round(o.discountAmount || 0),
          Math.round(o.taxAmount || 0),
          Math.round(o.total || 0),
          o.paymentMethod || ''
        ];
      })
    ];

    const orderItemRows = [
      ['Order ID', 'Date & Time', 'Sold By', 'Item Name', 'Variant', 'Unit Price (BDT)', 'Quantity', 'Line Total (BDT)']
    ];
    orders.forEach(o => {
      const dtStr = new Date(o.createdAt).toLocaleString();
      (o.items || []).forEach(item => {
        orderItemRows.push([
          o.id || '',
          dtStr,
          o.soldBy || '',
          item.name || '',
          item.variant || '',
          Number(item.price || 0),
          Number(item.qty || 0),
          Math.round(Number(item.price || 0) * Number(item.qty || 0))
        ]);
      });
    });

    const inventoryRows = [
      ['Item ID', 'Item Name', 'Category', 'Quantity', 'Unit', 'Min Alert', 'Unit Cost (BDT)', 'Stock Value (BDT)', 'Status'],
      ...inventory.map(item => [
        item.id || '',
        item.name || '',
        item.category || '',
        Number(item.qty || 0),
        item.unit || '',
        Number(item.min || 0),
        Number(item.cost || 0),
        Math.round(Number(item.qty || 0) * Number(item.cost || 0)),
        getStockStatus(item).label
      ])
    ];

    const menuRows = [
      ['Category', 'Subcategory', 'Item Name', 'Price(s) (BDT)', 'Portion Label', 'Description']
    ];
    getCurrentMenuData().forEach(cat => {
      (cat.subCategories || []).forEach(sub => {
        (sub.items || []).forEach(item => {
          menuRows.push([
            cat.tab || '',
            sub.name || '',
            item.name || '',
            item.prices ? item.prices.join(' / ') : (item.price || ''),
            item.priceLabel || '',
            item.desc || ''
          ]);
        });
      });
    });

    const blob = buildXlsxWorkbook([
      { name: 'Summary', rows: summaryRows, headerRows: summaryHeaderRows },
      { name: 'Orders', rows: orderRows },
      { name: 'Order Items', rows: orderItemRows },
      { name: 'Inventory', rows: inventoryRows },
      { name: 'Menu', rows: menuRows }
    ]);

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `The-Rihla-Lounge-Report-${new Date().toISOString().slice(0, 10)}.xlsx`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Excel report (.xlsx) downloaded.');
  }

  // ==========================================
  // MENU & PRICING MANAGER (ADMIN ONLY)
  // ==========================================
  function refreshMenuViews() {
    flatMenu = buildFlatMenu();
    renderPosCategories();
    renderPosMenu();
    if (state.role === 'admin') renderMenuManager();
  }

  function renderMenuManager() {
    if (state.role !== 'admin') return;
    const data = getCurrentMenuData();
    const catSelect = document.getElementById('menuMgrCategoryFilter');
    const currentFilter = state.menuCategory;
    catSelect.innerHTML = `<option value="All" class="bg-dark-400">All Categories</option>` +
      data.map(c => `<option value="${escapeHtml(c.tab)}" class="bg-dark-400">${escapeHtml(c.tab)}</option>`).join('');
    catSelect.value = data.some(c => c.tab === currentFilter) ? currentFilter : 'All';
    state.menuCategory = catSelect.value;

    const q = state.menuSearch.trim().toLowerCase();
    const rows = [];
    data.forEach((cat, ci) => {
      if (state.menuCategory !== 'All' && cat.tab !== state.menuCategory) return;
      (cat.subCategories || []).forEach((sub, si) => {
        (sub.items || []).forEach((item, ii) => {
          const priceDisplay = item.prices ? item.prices.join(' / ') : (item.price || '---');
          const matches = !q ||
            (item.name || '').toLowerCase().includes(q) ||
            (sub.name || '').toLowerCase().includes(q) ||
            (cat.tab || '').toLowerCase().includes(q);
          if (!matches) return;
          rows.push({ ci, si, ii, cat: cat.tab, sub: sub.name, item, priceDisplay });
        });
      });
    });

    const tbody = document.getElementById('menuMgrTableBody');
    if (!rows.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="py-10 text-center text-neutral-500 text-sm">No menu items match your filter.</td></tr>`;
      return;
    }

    tbody.innerHTML = rows.map(r => `
      <tr class="hover:bg-white/[0.02]">
        <td class="py-3 px-4">
          <p class="font-medium text-white">${escapeHtml(r.item.name)}</p>
          ${r.item.desc ? `<p class="text-[11px] text-neutral-500 truncate max-w-xs" title="${escapeHtml(r.item.desc)}">${escapeHtml(r.item.desc)}</p>` : ''}
        </td>
        <td class="py-3 px-4 text-xs text-neutral-300">${escapeHtml(r.cat)}</td>
        <td class="py-3 px-4 text-xs text-neutral-400">${escapeHtml(r.sub)}</td>
        <td class="py-3 px-4 font-semibold text-gold-400 whitespace-nowrap">${escapeHtml(r.priceDisplay)}</td>
        <td class="py-3 px-4 text-xs text-neutral-400">${escapeHtml(r.item.priceLabel || '—')}</td>
        <td class="py-3 px-4 text-right whitespace-nowrap">
          <button type="button" class="menu-edit-btn text-xs text-gold-400 hover:underline mr-3" data-ci="${r.ci}" data-si="${r.si}" data-ii="${r.ii}">Edit</button>
          <button type="button" class="menu-del-btn text-xs text-red-400 hover:underline" data-ci="${r.ci}" data-si="${r.si}" data-ii="${r.ii}">Delete</button>
        </td>
      </tr>
    `).join('');
  }

  function populateMenuModalSuggestions(selectedCategory = '') {
    const data = getCurrentMenuData();
    const catList = document.getElementById('menuCatSuggestions');
    catList.innerHTML = data.map(c => `<option value="${escapeHtml(c.tab)}">`).join('');

    const subSet = new Set();
    data.forEach(c => {
      if (!selectedCategory || c.tab === selectedCategory) {
        (c.subCategories || []).forEach(s => subSet.add(s.name));
      }
    });
    document.getElementById('menuSubCatSuggestions').innerHTML = Array.from(subSet)
      .map(s => `<option value="${escapeHtml(s)}">`).join('');
  }

  function openMenuItemModal(ci = '', si = '', ii = '') {
    const isEdit = ci !== '' && si !== '' && ii !== '';
    document.getElementById('menuModalTitle').textContent = isEdit ? 'Edit Menu Item' : 'Add Menu Item';
    document.getElementById('menuEditCatIdx').value = String(ci);
    document.getElementById('menuEditSubIdx').value = String(si);
    document.getElementById('menuEditItemIdx').value = String(ii);

    if (isEdit) {
      const data = getCurrentMenuData();
      const cat = data[Number(ci)];
      const sub = cat?.subCategories?.[Number(si)];
      const item = sub?.items?.[Number(ii)];
      if (!item) return;
      document.getElementById('menuModalCategory').value = cat.tab;
      document.getElementById('menuModalSubCategory').value = sub.name;
      document.getElementById('menuModalName').value = item.name || '';
      document.getElementById('menuModalPriceInput').value = item.prices ? item.prices.join(' / ') : (item.price || '');
      document.getElementById('menuModalPriceLabel').value = item.priceLabel || '';
      document.getElementById('menuModalDesc').value = item.desc || '';
      populateMenuModalSuggestions(cat.tab);
    } else {
      document.getElementById('menuItemForm').reset();
      const defaultCat = state.menuCategory !== 'All' ? state.menuCategory : (getCurrentMenuData()[0]?.tab || '');
      document.getElementById('menuModalCategory').value = defaultCat;
      populateMenuModalSuggestions(defaultCat);
    }
    document.getElementById('menuItemModal').classList.remove('hidden');
  }

  // ==========================================
  // PORTAL NAVIGATION & EVENTS
  // ==========================================
  function switchPortalTab(tabName) {
    if (state.role !== 'admin' && tabName !== 'pos' && tabName !== 'daily') {
      tabName = 'pos';
    }
    state.activePortalTab = tabName;
    document.querySelectorAll('.pos-nav-tab').forEach(btn => {
      const active = btn.dataset.tab === tabName;
      btn.classList.toggle('active', active);
      btn.classList.toggle('border-gold-500/40', active);
      btn.classList.toggle('bg-gold-500/15', active);
      btn.classList.toggle('text-gold-400', active);
      btn.classList.toggle('border-white/10', !active);
      btn.classList.toggle('text-neutral-400', !active);
    });
    document.querySelectorAll('.pos-tab-panel').forEach(panel => {
      panel.classList.toggle('hidden', panel.id !== `tab-${tabName}`);
    });
    if (tabName === 'daily') renderDailyReport();
    if (tabName === 'inventory') renderInventory();
    if (tabName === 'orders') renderOrders();
    if (tabName === 'menu') renderMenuManager();
    if (tabName === 'settings') renderSalesAccounts();
  }

  let workspaceInitialized = false;
  function initWorkspace() {
    if (!workspaceInitialized) {
      workspaceInitialized = true;
      flatMenu = buildFlatMenu();
      bindWorkspaceEvents();
    } else {
      flatMenu = buildFlatMenu();
    }

    if (state.role === 'admin') {
      const billing = getBillingSettings();
      document.getElementById('settingVatPct').value = billing.vatPct;
      document.getElementById('settingServicePct').value = billing.servicePct;
      document.getElementById('credNewId').value = getAccountsConfig().admin.id;
      renderInventory();
      renderOrders();
      renderMenuManager();
      renderSalesAccounts();
    }

    renderPosCategories();
    renderPosMenu();
    renderCart();
    renderDailyReport();
  }

  function bindWorkspaceEvents() {
    document.querySelectorAll('.pos-nav-tab').forEach(btn => {
      btn.addEventListener('click', () => switchPortalTab(btn.dataset.tab));
    });

    // POS search & categories
    document.getElementById('posSearch').addEventListener('input', e => {
      state.posSearch = e.target.value;
      renderPosMenu();
    });

    document.getElementById('posCategoryTabs').addEventListener('click', e => {
      const btn = e.target.closest('.pos-cat-btn');
      if (!btn) return;
      state.posCategory = btn.dataset.category;
      renderPosCategories();
      renderPosMenu();
    });

    // POS menu grid clicks
    document.getElementById('posMenuGrid').addEventListener('click', e => {
      const addBtn = e.target.closest('.pos-add-btn');
      if (addBtn) {
        const grid = document.getElementById('posMenuGrid');
        const item = (grid._renderedItems || [])[Number(addBtn.dataset.menuIdx)];
        const opt = item?.options[Number(addBtn.dataset.optIdx)];
        if (item && opt) addToCart(item.name, opt.label, opt.price);
        return;
      }

      const customPriceBtn = e.target.closest('.pos-custom-price-btn');
      if (customPriceBtn) {
        document.getElementById('customItemTitle').textContent = 'Set Item Price';
        document.getElementById('customItemName').value = customPriceBtn.dataset.name;
        document.getElementById('customItemPrice').value = '';
        document.getElementById('customItemModal').classList.remove('hidden');
        document.getElementById('customItemPrice').focus();
      }
    });

    // Custom item modal
    document.getElementById('openCustomItemBtn').addEventListener('click', () => {
      document.getElementById('customItemTitle').textContent = 'Add Custom Item';
      document.getElementById('customItemForm').reset();
      document.getElementById('customItemModal').classList.remove('hidden');
      document.getElementById('customItemName').focus();
    });
    document.getElementById('cancelCustomItem').addEventListener('click', () => {
      document.getElementById('customItemModal').classList.add('hidden');
    });
    document.getElementById('customItemForm').addEventListener('submit', e => {
      e.preventDefault();
      const name = document.getElementById('customItemName').value.trim();
      const price = Number(document.getElementById('customItemPrice').value);
      if (name && price > 0) {
        addToCart(name, 'Custom', price);
        document.getElementById('customItemModal').classList.add('hidden');
      }
    });

    // Cart controls
    document.getElementById('posCartItems').addEventListener('click', e => {
      const qtyBtn = e.target.closest('.cart-qty-btn');
      if (qtyBtn) {
        const idx = Number(qtyBtn.dataset.idx);
        const delta = Number(qtyBtn.dataset.delta);
        if (state.cart[idx]) {
          state.cart[idx].qty += delta;
          if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
          renderCart();
        }
        return;
      }
      const remBtn = e.target.closest('.cart-remove-btn');
      if (remBtn) {
        state.cart.splice(Number(remBtn.dataset.idx), 1);
        renderCart();
      }
    });

    document.getElementById('clearCartBtn').addEventListener('click', () => {
      state.cart = [];
      renderCart();
    });

    document.getElementById('cartDiscountPct').addEventListener('input', renderCart);

    document.querySelectorAll('.order-type-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.orderType = btn.dataset.type;
        document.querySelectorAll('.order-type-btn').forEach(b => {
          const active = b === btn;
          b.classList.toggle('bg-gold-500/20', active);
          b.classList.toggle('text-gold-400', active);
          b.classList.toggle('text-neutral-400', !active);
        });
      });
    });

    document.querySelectorAll('.pay-method-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.paymentMethod = btn.dataset.method;
        document.querySelectorAll('.pay-method-btn').forEach(b => {
          const active = b === btn;
          b.classList.toggle('border-gold-500/40', active);
          b.classList.toggle('bg-gold-500/15', active);
          b.classList.toggle('text-gold-400', active);
          b.classList.toggle('border-white/10', !active);
          b.classList.toggle('text-neutral-400', !active);
        });
      });
    });

    document.getElementById('completeOrderBtn').addEventListener('click', () => {
      if (!state.cart.length) {
        showToast('Add at least one item to complete the order.');
        return;
      }
      const orders = getOrders();
      const maxNum = orders.reduce((max, o) => {
        const n = Number(String(o.id || '').replace('RHL-', ''));
        return Number.isFinite(n) && n > max ? n : max;
      }, 1000);
      const nextNum = maxNum + 1;
      const totals = computeCartTotals();
      const order = {
        id: `RHL-${nextNum}`,
        createdAt: new Date().toISOString(),
        soldBy: state.staffId || 'unknown',
        soldByRole: state.role || 'sales',
        orderType: state.orderType,
        tableRef: document.getElementById('orderTableRef').value.trim(),
        customerName: document.getElementById('orderCustomerName').value.trim(),
        customerPhone: document.getElementById('orderCustomerPhone').value.trim(),
        membershipNo: document.getElementById('orderMembershipNo').value.trim(),
        guests: Math.max(1, Math.round(Number(document.getElementById('orderGuests')?.value || 1))),
        paymentMethod: state.paymentMethod,
        items: state.cart.map(i => ({ name: i.name, variant: i.variant, price: i.price, qty: i.qty })),
        subtotal: totals.subtotal,
        discountPct: totals.discountPct,
        discountAmount: totals.discountAmount,
        taxAmount: totals.taxAmount,
        total: totals.total
      };
      orders.unshift(order);
      writeStorage(STORAGE_KEYS.orders, orders);
      state.cart = [];
      document.getElementById('orderTableRef').value = '';
      document.getElementById('orderCustomerName').value = '';
      document.getElementById('orderCustomerPhone').value = '';
      document.getElementById('orderMembershipNo').value = '';
      if (document.getElementById('orderGuests')) document.getElementById('orderGuests').value = '1';
      document.getElementById('cartDiscountPct').value = '0';
      renderCart();
      renderDailyReport();
      if (state.role === 'admin') renderOrders();
      showToast(`Order ${order.id} saved (${formatMoney(order.total)})`);
      showReceipt(order);
    });

    // Daily report actions (Salesperson & Admin)
    document.getElementById('dailyExportExcelBtn')?.addEventListener('click', downloadDailyExcel);
    document.getElementById('dailyTableBody')?.addEventListener('click', e => {
      const recBtn = e.target.closest('.daily-receipt-btn');
      if (!recBtn) return;
      const order = getDailyReportOrders().find(o => o.id === recBtn.dataset.id);
      if (order) showReceipt(order);
    });

    // Inventory filters & modal (Admin)
    document.getElementById('invSearch').addEventListener('input', e => {
      state.invSearch = e.target.value;
      renderInventory();
    });
    document.getElementById('invCategoryFilter').addEventListener('change', e => {
      state.invCategory = e.target.value;
      renderInventory();
    });
    document.getElementById('invLowOnly').addEventListener('change', e => {
      state.invLowOnly = e.target.checked;
      renderInventory();
    });
    document.getElementById('addInventoryBtn').addEventListener('click', () => openInventoryModal(null));
    document.getElementById('cancelInventoryModal').addEventListener('click', () => {
      document.getElementById('inventoryModal').classList.add('hidden');
    });

    document.getElementById('inventoryForm').addEventListener('submit', e => {
      e.preventDefault();
      if (state.role !== 'admin') return;
      const items = getInventory();
      const editId = document.getElementById('invItemId').value;
      const payload = {
        id: editId || `inv-${Date.now()}`,
        name: document.getElementById('invItemName').value.trim(),
        category: document.getElementById('invItemCategory').value,
        unit: document.getElementById('invItemUnit').value,
        qty: Math.max(0, Number(document.getElementById('invItemQty').value)),
        min: Math.max(0, Number(document.getElementById('invItemMin').value)),
        cost: Math.max(0, Number(document.getElementById('invItemCost').value))
      };

      if (editId) {
        const idx = items.findIndex(i => i.id === editId);
        if (idx !== -1) items[idx] = payload;
      } else {
        items.unshift(payload);
      }
      writeStorage(STORAGE_KEYS.inventory, items);
      document.getElementById('inventoryModal').classList.add('hidden');
      renderInventory();
      showToast(editId ? 'Stock item updated.' : 'Stock item added.');
    });

    document.getElementById('inventoryTableBody').addEventListener('click', e => {
      if (state.role !== 'admin') return;
      const stepBtn = e.target.closest('.inv-step-btn');
      if (stepBtn) {
        const items = getInventory();
        const item = items.find(i => i.id === stepBtn.dataset.id);
        if (item) {
          item.qty = Math.max(0, Number((item.qty + Number(stepBtn.dataset.delta)).toFixed(2)));
          writeStorage(STORAGE_KEYS.inventory, items);
          renderInventory();
        }
        return;
      }
      const editBtn = e.target.closest('.inv-edit-btn');
      if (editBtn) {
        const item = getInventory().find(i => i.id === editBtn.dataset.id);
        if (item) openInventoryModal(item);
        return;
      }
      const delBtn = e.target.closest('.inv-del-btn');
      if (delBtn) {
        const items = getInventory().filter(i => i.id !== delBtn.dataset.id);
        writeStorage(STORAGE_KEYS.inventory, items);
        renderInventory();
        showToast('Stock item removed.');
      }
    });

    // Orders table (Admin)
    document.getElementById('ordersSearch').addEventListener('input', e => {
      state.ordersSearch = e.target.value;
      renderOrders();
    });
    document.getElementById('ordersTableBody').addEventListener('click', e => {
      if (state.role !== 'admin') return;
      const recBtn = e.target.closest('.ord-receipt-btn');
      if (recBtn) {
        const order = getOrders().find(o => o.id === recBtn.dataset.id);
        if (order) showReceipt(order);
        return;
      }
      const delBtn = e.target.closest('.ord-del-btn');
      if (delBtn) {
        const orders = getOrders().filter(o => o.id !== delBtn.dataset.id);
        writeStorage(STORAGE_KEYS.orders, orders);
        renderOrders();
        showToast(`Order ${delBtn.dataset.id} voided.`);
      }
    });

    // Menu Manager (Admin)
    document.getElementById('menuMgrSearch')?.addEventListener('input', e => {
      state.menuSearch = e.target.value;
      renderMenuManager();
    });
    document.getElementById('menuMgrCategoryFilter')?.addEventListener('change', e => {
      state.menuCategory = e.target.value;
      renderMenuManager();
    });
    document.getElementById('addMenuItemBtn')?.addEventListener('click', () => openMenuItemModal());
    document.getElementById('cancelMenuItemModal')?.addEventListener('click', () => {
      document.getElementById('menuItemModal').classList.add('hidden');
    });
    document.getElementById('menuModalCategory')?.addEventListener('input', e => {
      populateMenuModalSuggestions(e.target.value.trim());
    });
    document.getElementById('resetMenuBtn')?.addEventListener('click', () => {
      if (state.role !== 'admin' || !window.RihlaMenu) return;
      if (!window.confirm('Reset all menu items and prices back to the original default menu?')) return;
      window.RihlaMenu.reset();
      refreshMenuViews();
      showToast('Menu restored to default.');
    });

    document.getElementById('menuItemForm')?.addEventListener('submit', e => {
      e.preventDefault();
      if (state.role !== 'admin' || !window.RihlaMenu) return;

      const catName = document.getElementById('menuModalCategory').value.trim();
      const subName = document.getElementById('menuModalSubCategory').value.trim();
      const itemName = document.getElementById('menuModalName').value.trim();
      const rawPriceInput = document.getElementById('menuModalPriceInput').value.trim();
      const priceLabel = document.getElementById('menuModalPriceLabel').value.trim();
      const desc = document.getElementById('menuModalDesc').value.trim();

      if (!catName || !subName || !itemName || !rawPriceInput) return;

      const newItem = { name: itemName };
      const slashParts = rawPriceInput.split('/').map(s => s.trim()).filter(Boolean);
      const isPerPerson = rawPriceInput.toLowerCase().includes('person');
      if (slashParts.length > 1 && !isPerPerson && (priceLabel || slashParts.length >= 2)) {
        if (priceLabel) {
          newItem.prices = slashParts;
          newItem.priceLabel = priceLabel;
        } else {
          newItem.price = rawPriceInput;
        }
      } else {
        newItem.price = rawPriceInput;
        if (priceLabel) newItem.priceLabel = priceLabel;
      }
      if (desc) newItem.desc = desc;

      const nextMenu = JSON.parse(JSON.stringify(getCurrentMenuData()));
      const editCi = document.getElementById('menuEditCatIdx').value;
      const editSi = document.getElementById('menuEditSubIdx').value;
      const editIi = document.getElementById('menuEditItemIdx').value;
      const isEdit = editCi !== '' && editSi !== '' && editIi !== '';

      if (isEdit) {
        const oldCat = nextMenu[Number(editCi)];
        const oldSub = oldCat?.subCategories?.[Number(editSi)];
        const oldIdx = Number(editIi);
        if (oldCat && oldSub && oldSub.items?.[oldIdx]) {
          if (oldCat.tab === catName && oldSub.name === subName) {
            oldSub.items[oldIdx] = newItem;
          } else {
            oldSub.items.splice(oldIdx, 1);
            if (!oldSub.items.length) oldCat.subCategories.splice(Number(editSi), 1);
            if (!oldCat.subCategories.length) nextMenu.splice(Number(editCi), 1);
            insertMenuItem(nextMenu, catName, subName, newItem);
          }
        }
      } else {
        insertMenuItem(nextMenu, catName, subName, newItem);
      }

      window.RihlaMenu.save(nextMenu);
      document.getElementById('menuItemModal').classList.add('hidden');
      refreshMenuViews();
      showToast(isEdit ? 'Menu item updated.' : 'Menu item added.');
    });

    function insertMenuItem(menuArr, catName, subName, itemObj) {
      let cat = menuArr.find(c => c.tab === catName);
      if (!cat) {
        cat = { tab: catName, subCategories: [] };
        menuArr.push(cat);
      }
      let sub = cat.subCategories.find(s => s.name === subName);
      if (!sub) {
        sub = { name: subName, items: [] };
        cat.subCategories.push(sub);
      }
      sub.items.push(itemObj);
    }

    document.getElementById('menuMgrTableBody')?.addEventListener('click', e => {
      if (state.role !== 'admin' || !window.RihlaMenu) return;
      const editBtn = e.target.closest('.menu-edit-btn');
      if (editBtn) {
        openMenuItemModal(editBtn.dataset.ci, editBtn.dataset.si, editBtn.dataset.ii);
        return;
      }
      const delBtn = e.target.closest('.menu-del-btn');
      if (delBtn) {
        const ci = Number(delBtn.dataset.ci);
        const si = Number(delBtn.dataset.si);
        const ii = Number(delBtn.dataset.ii);
        const nextMenu = JSON.parse(JSON.stringify(getCurrentMenuData()));
        const cat = nextMenu[ci];
        const sub = cat?.subCategories?.[si];
        if (sub && sub.items?.[ii]) {
          const removedName = sub.items[ii].name;
          sub.items.splice(ii, 1);
          if (!sub.items.length) cat.subCategories.splice(si, 1);
          if (!cat.subCategories.length) nextMenu.splice(ci, 1);
          window.RihlaMenu.save(nextMenu);
          refreshMenuViews();
          showToast(`"${removedName}" removed from menu.`);
        }
      }
    });

    // Receipt modal
    document.getElementById('closeReceiptModal').addEventListener('click', () => {
      document.getElementById('receiptModal').classList.add('hidden');
    });
    document.getElementById('printReceiptBtn').addEventListener('click', () => window.print());

    // Settings: Admin Credentials
    document.getElementById('credentialsForm').addEventListener('submit', e => {
      e.preventDefault();
      if (state.role !== 'admin') return;
      const accounts = getAccountsConfig();
      const curPass = document.getElementById('credCurrentPass').value;
      const newId = document.getElementById('credNewId').value.trim();
      const newPass = document.getElementById('credNewPass').value;

      if (hashPass(curPass) !== accounts.admin.passHash) {
        showToast('Current Admin password is incorrect.');
        return;
      }
      if (!newId || newPass.length < 6) {
        showToast('Provide a valid Admin ID and 6+ char password.');
        return;
      }
      if (accounts.salesUsers.some(u => u.id === newId)) {
        showToast('Admin ID cannot match an existing Salesperson ID.');
        return;
      }
      accounts.admin = { id: newId, passHash: hashPass(newPass) };
      writeStorage(STORAGE_KEYS.accounts, accounts);
      state.staffId = newId;
      sessionStorage.setItem(STORAGE_KEYS.session, JSON.stringify({ staffId: newId, role: 'admin' }));
      applyRolePermissions();
      document.getElementById('credentialsForm').reset();
      document.getElementById('credNewId').value = newId;
      showToast('Admin ID & Password updated.');
    });

    // Settings: Salesperson Accounts
    document.getElementById('addSalesForm').addEventListener('submit', e => {
      e.preventDefault();
      if (state.role !== 'admin') return;
      const accounts = getAccountsConfig();
      const salesId = document.getElementById('newSalesId').value.trim();
      const salesPass = document.getElementById('newSalesPass').value;

      if (!salesId || salesPass.length < 4) {
        showToast('Provide a Sales ID and 4+ char password.');
        return;
      }
      if (salesId === accounts.admin.id) {
        showToast('Sales ID cannot match the Admin ID.');
        return;
      }

      const existing = accounts.salesUsers.find(u => u.id === salesId);
      if (existing) {
        existing.passHash = hashPass(salesPass);
        existing.active = true;
      } else {
        accounts.salesUsers.push({ id: salesId, passHash: hashPass(salesPass), active: true });
      }
      writeStorage(STORAGE_KEYS.accounts, accounts);
      document.getElementById('addSalesForm').reset();
      renderSalesAccounts();
      showToast(existing ? `Sales ID "${salesId}" password updated.` : `Sales ID "${salesId}" created.`);
    });

    document.getElementById('salesAccountsList').addEventListener('click', e => {
      if (state.role !== 'admin') return;
      const toggleBtn = e.target.closest('.sales-toggle-btn');
      if (toggleBtn) {
        const accounts = getAccountsConfig();
        const user = accounts.salesUsers.find(u => u.id === toggleBtn.dataset.id);
        if (user) {
          user.active = user.active === false;
          writeStorage(STORAGE_KEYS.accounts, accounts);
          renderSalesAccounts();
          showToast(`Sales ID "${user.id}" ${user.active ? 'enabled' : 'disabled'}.`);
        }
        return;
      }
      const delBtn = e.target.closest('.sales-del-btn');
      if (delBtn) {
        const accounts = getAccountsConfig();
        accounts.salesUsers = accounts.salesUsers.filter(u => u.id !== delBtn.dataset.id);
        writeStorage(STORAGE_KEYS.accounts, accounts);
        renderSalesAccounts();
        showToast(`Sales ID "${delBtn.dataset.id}" removed.`);
      }
    });

    // Settings: Billing rates
    document.getElementById('billingSettingsForm').addEventListener('submit', e => {
      e.preventDefault();
      if (state.role !== 'admin') return;
      const vatPct = Math.max(0, Number(document.getElementById('settingVatPct').value || 0));
      const servicePct = Math.max(0, Number(document.getElementById('settingServicePct').value || 0));
      writeStorage(STORAGE_KEYS.settings, { vatPct, servicePct });
      renderCart();
      showToast('Billing settings saved.');
    });

    // Excel export triggers (Orders tab + Settings tab)
    document.getElementById('ordersExportExcelBtn')?.addEventListener('click', downloadFullExcel);
    document.getElementById('settingsExportExcelBtn')?.addEventListener('click', downloadFullExcel);

    // JSON Backup export / import
    document.getElementById('exportDataBtn').addEventListener('click', () => {
      if (state.role !== 'admin') return;
      const backup = {
        exportedAt: new Date().toISOString(),
        inventory: getInventory(),
        orders: getOrders(),
        settings: getBillingSettings(),
        menuData: getCurrentMenuData()
      };
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `rihla-pos-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('JSON backup exported.');
    });

    document.getElementById('importDataInput').addEventListener('change', e => {
      if (state.role !== 'admin') return;
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(String(reader.result));
          if (Array.isArray(data.inventory)) writeStorage(STORAGE_KEYS.inventory, data.inventory);
          if (Array.isArray(data.orders)) writeStorage(STORAGE_KEYS.orders, data.orders);
          if (data.settings && typeof data.settings === 'object') writeStorage(STORAGE_KEYS.settings, data.settings);
          if (Array.isArray(data.menuData) && data.menuData.length && window.RihlaMenu) window.RihlaMenu.save(data.menuData);
          initWorkspace();
          showToast('Backup restored.');
        } catch {
          showToast('Invalid backup JSON file.');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });
  }

  // Resume session if already unlocked in this tab
  try {
    const rawSession = sessionStorage.getItem(STORAGE_KEYS.session);
    if (rawSession) {
      const parsed = JSON.parse(rawSession);
      const accounts = getAccountsConfig();
      const validAdmin = parsed.role === 'admin' && parsed.staffId === accounts.admin.id;
      const validSales = parsed.role === 'sales' && accounts.salesUsers.some(u => u.active !== false && u.id === parsed.staffId);
      if (validAdmin || validSales) {
        unlockApp(parsed.staffId, parsed.role);
      }
    }
  } catch {
    sessionStorage.removeItem(STORAGE_KEYS.session);
  }
})();

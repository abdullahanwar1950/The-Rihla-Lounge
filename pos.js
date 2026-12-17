(() => {
  'use strict';

  const STORAGE_KEYS = {
    legacyAuth: 'rihla_pos_auth_v1',
    accounts: 'rihla_pos_accounts_v1',
    session: 'rihla_pos_session_v1',
    menu: 'rihla_admin_menu_v1',
    inventory: 'rihla_pos_inventory_v1',
    orders: 'rihla_pos_orders_v1',
    audit: 'rihla_pos_audit_v1',
    settings: 'rihla_pos_settings_v1'
  };

  const DEFAULT_ADMIN = { id: 'rihla-admin', pass: 'rihla2026' };
  const DEFAULT_SALES = { id: 'rihla-sales', pass: 'sales2026' };
  const DEFAULT_SALES_2 = { id: 'rihla-sales-2', pass: 'sales2026' };

  const DEFAULT_POS_MENU = [
    { tab: "Soups", subCategories: [
      { name: "Chicken", items: [
        { name: "Thai Thick Soup", prices: ["140", "320"], priceLabel: "1:1 / 1:3", desc: "A rich and hearty Thai-style chicken soup." },
        { name: "Thai Clear Soup", prices: ["120", "280"], priceLabel: "1:1 / 1:3", desc: "A light Thai-style soup with fresh herbs." }
      ]},
      { name: "Mushroom", items: [
        { name: "Cream of Mushroom (1:1)", price: "200", desc: "A smooth and creamy mushroom soup with a rich, earthy flavour." }
      ]}
    ]},
    { tab: "Appetizers & Starters", subCategories: [
      { name: "Chicken", items: [
        { name: "Buffalo Wings (6 Pcs)", price: "180", desc: "Juicy chicken wings tossed in a classic spicy buffalo sauce." },
        { name: "Chicken Wonton (4 Pcs)", price: "80", desc: "Crispy wontons filled with seasoned chicken, served with a house dip." },
        { name: "American Fried Chicken", price: "160", desc: "Crispy, golden fried chicken with a flavorful coating." }
      ]},
      { name: "Prawn", items: [
        { name: "Prawn Butter Fry (6 Pcs)", price: "220", desc: "Pan-fried prawns in rich, buttery garlic sauce." }
      ]},
      { name: "Vegetable", items: [
        { name: "Vegetable Spring Roll (4 Pcs)", price: "80", desc: "Crispy rolls filled with fresh vegetables, served with dip." }
      ]}
    ]},
    { tab: "Fresh Salads", subCategories: [
      { name: "Chicken", items: [
        { name: "Tandoori Salad", price: "140", desc: "A fresh garden salad with tandoori-style chicken and house dressing." }
      ]},
      { name: "Vegetable", items: [
        { name: "Chick Peas Salad", price: "120", desc: "A protein-rich chickpea salad with fresh vegetables and a light dressing." }
      ]}
    ]},
    { tab: "Sets & Combos", subCategories: [{ name: "Signature Combo", items: [
      { name: "Kabuli Polow Special Dish", price: "380", desc: "Fragrant rice with aromatic spices, tender Afghani chicken, raita salad and a refreshing soft drink." }
    ]}]},
    { tab: "Rice & Biryani", subCategories: [
      { name: "Chicken", items: [
        { name: "Hyderabadi Dum Biryani - Chicken", price: "280", desc: "Fragrant basmati rice cooked in traditional Hyderabadi style with tender chicken." },
        { name: "Morog Polao", price: "320", desc: "Classic Bangladeshi chicken polao with mild spices and a rich aroma." }
      ]},
      { name: "Rice", items: [
        { name: "Plain Polao", price: "80", desc: "Aromatic basmati rice cooked with mild spices and ghee." }
      ]}
    ]},
    { tab: "Fried Rice", subCategories: [{ name: "Vegetable", items: [
      { name: "Fried Rice", prices: ["180", "480"], priceLabel: "1:1 / 1:3", desc: "Classic fried rice with vegetables." }
    ]}]},
    { tab: "Kebabs & Grills", subCategories: [
      { name: "Chicken", items: [
        { name: "Tandoori Kabab (6 Pcs)", price: "220", desc: "Classic tandoori chicken with smoky flavours." },
        { name: "Reshmi Kabab (6 Pcs)", price: "260", desc: "Tender chicken kabab with a mild, flavourful marinade." },
        { name: "Hariyali Kabab (6 Pcs)", price: "220", desc: "Chicken kabab marinated with fresh herbs and green spices." },
        { name: "Chicken Bihari Kabab (6 Pcs)", price: "300" },
        { name: "Chicken Afghani Kabab (6 Pcs)", price: "220", desc: "Tender chicken kabab with a rich, creamy marinade." }
      ]},
      { name: "Beef", items: [
        { name: "Beef Afghani Kabab (6 Pcs)", price: "220" },
        { name: "Beef Boti Kabab (6 Pcs)", price: "320", desc: "Juicy beef boti grilled with flavourful spices." }
      ]}
    ]},
    { tab: "Curries & Gravies", subCategories: [
      { name: "Chicken", items: [
        { name: "Butter Chicken Masala", price: "180", desc: "Tender chicken in a rich, creamy tomato and butter gravy." },
        { name: "Chicken Malai Curry", price: "200", desc: "Chicken in a mild, creamy white gravy with subtle spices." },
        { name: "Chicken Korma", price: "180", desc: "Chicken cooked with caramelized onions in a flavourful gravy." }
      ]},
      { name: "Beef", items: [
        { name: "Beef Korai", price: "240", desc: "Slow-cooked beef in a traditional korai-style spicy masala." },
        { name: "Beef Achari", price: "240", desc: "Beef cooked with pickling spices for a tangy and bold flavour." },
        { name: "Beef Bhuna", price: "240", desc: "Tender beef simmered in a rich, aromatic bhuna masala." }
      ]}
    ]},
    { tab: "Hash Special Dishes", subCategories: [{ name: "Mutton", items: [
      { name: "Hash Bhuna (200 gm)", price: "320", desc: "Tender mutton bhuna with rich spices." },
      { name: "Hash Korai", price: "320", desc: "Mutton cooked in korai style with spices." }
    ]}]},
    { tab: "Noodles & Sizzlers", subCategories: [
      { name: "Mixed", items: [
        { name: "Mixed Chowmein", price: "220", desc: "Stir-fried noodles with chicken, egg and vegetables." }
      ]},
      { name: "Beef", items: [
        { name: "Beef Sizzling", price: "340", desc: "Sizzling beef served on a hot plate with vegetables and signature sauce." }
      ]},
      { name: "Chicken", items: [
        { name: "Chicken Sizzling", price: "320", desc: "Sizzling chicken served on a hot plate with vegetables." }
      ]}
    ]},
    { tab: "Pasta", subCategories: [
      { name: "Chicken", items: [
        { name: "Neapolian Pasta", price: "180", desc: "A tomato-based pasta with herbs and chicken." },
        { name: "Garlic Creamy Pasta", price: "320", desc: "Pasta in a creamy garlic sauce with sauteed chicken." }
      ]},
      { name: "Vegetable", items: [
        { name: "White Sauce Pasta", price: "220", desc: "Creamy pasta cooked in a rich, velvety white sauce." },
        { name: "Spaghetti Pasta", price: "230", desc: "Classic spaghetti tossed in a savoury tomato-herb sauce." }
      ]}
    ]},
    { tab: "Indian Breads", subCategories: [{ name: "Naan", items: [
      { name: "Garlic Naan", price: "60", desc: "Soft naan baked with garlic and herbs." },
      { name: "Plain Naan", price: "50", desc: "Classic tandoor-baked naan, soft and fluffy." },
      { name: "Butter Naan", price: "60", desc: "Soft naan brushed with rich, creamy butter." }
    ]}]}
  ];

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

  function cloneMenuData(data) {
    return JSON.parse(JSON.stringify(data));
  }

  let posMenuData = readStorage(STORAGE_KEYS.menu, null);
  if (!Array.isArray(posMenuData) || !posMenuData.length) {
    posMenuData = cloneMenuData(DEFAULT_POS_MENU);
  }

  window.RihlaMenu = {
    getDefault: () => cloneMenuData(DEFAULT_POS_MENU),
    get: () => posMenuData,
    save: nextMenu => {
      posMenuData = cloneMenuData(nextMenu);
      writeStorage(STORAGE_KEYS.menu, posMenuData);
      return posMenuData;
    },
    reset: () => {
      localStorage.removeItem(STORAGE_KEYS.menu);
      posMenuData = cloneMenuData(DEFAULT_POS_MENU);
      return posMenuData;
    }
  };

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
          { id: DEFAULT_SALES.id, passHash: hashPass(DEFAULT_SALES.pass), active: true },
          { id: DEFAULT_SALES_2.id, passHash: hashPass(DEFAULT_SALES_2.pass), active: true }
        ],
        defaultSales2Seeded: true
      };
      writeStorage(STORAGE_KEYS.accounts, config);
    }
    if (!Array.isArray(config.salesUsers)) {
      config.salesUsers = [];
    }
    if (!config.defaultSales2Seeded) {
      if (config.admin.id !== DEFAULT_SALES_2.id
        && !config.salesUsers.some(user => user.id === DEFAULT_SALES_2.id)) {
        config.salesUsers.push({
          id: DEFAULT_SALES_2.id,
          passHash: hashPass(DEFAULT_SALES_2.pass),
          active: true
        });
      }
      config.defaultSales2Seeded = true;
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

  function getAuditEvents() {
    return readStorage(STORAGE_KEYS.audit, []);
  }

  function recordAuditEvent(action, items, order = null) {
    const events = getAuditEvents();
    events.unshift({
      id: `ACT-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      occurredAt: new Date().toISOString(),
      staffId: state.staffId || 'unknown',
      role: state.role || 'unknown',
      action,
      orderId: order?.id || '',
      total: order ? Number(order.total || 0) : null,
      items: (items || []).map(item => ({
        name: item.name || '',
        variant: item.variant || '',
        qty: Number(item.qty || 0),
        price: Number(item.price || 0)
      }))
    });
    writeStorage(STORAGE_KEYS.audit, events);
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

  function renderManagementPasswordStatus() {
    const status = document.getElementById('managementPasswordStatus');
    if (!status || state.role !== 'admin') return;
    status.textContent = getAccountsConfig().managementPassHash
      ? 'Configured. Salespeople will need this password for removal and void actions.'
      : 'Not configured. Set a password to enable approved removal and void actions.';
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
    menuCategory: 'All',
    dailyReportMode: 'today',
    dailyRangeStart: '',
    dailyRangeEnd: '',
    pendingManagementAction: null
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
    state.pendingManagementAction = null;
    document.getElementById('managementApprovalForm').reset();
    document.getElementById('managementApprovalModal').classList.add('hidden');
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
    const data = window.RihlaMenu
      ? window.RihlaMenu.get()
      : (typeof menuData !== 'undefined' && Array.isArray(menuData) ? menuData : []);
    const itemIds = new Set();
    let changed = false;
    data.forEach(category => {
      (category.subCategories || []).forEach(subCategory => {
        (subCategory.items || []).forEach(item => {
          if (!item.id || itemIds.has(item.id)) {
            let itemId = '';
            do {
              itemId = `menu-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
            } while (itemIds.has(itemId));
            item.id = itemId;
            changed = true;
          }
          itemIds.add(item.id);
        });
      });
    });
    if (changed && window.RihlaMenu) window.RihlaMenu.save(data);
    return data;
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
            menuItemId: item.id,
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
        actionsHtml = `<button type="button" class="pos-custom-price-btn px-3 py-1.5 rounded-lg border border-white/15 bg-white/[0.04] text-neutral-300 hover:border-gold-500/40 hover:text-gold-400 text-xs whitespace-nowrap" data-name="${escapeHtml(item.name)}" data-menu-item-id="${escapeHtml(item.menuItemId)}">Set Price (${escapeHtml(item.rawPrice)})</button>`;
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

  function addToCart(name, variant, price, menuItemId = '') {
    const key = `${menuItemId || 'custom'}__${name}__${variant || ''}`;
    const existing = state.cart.find(c => c.key === key && c.price === price);
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({ key, menuItemId, name, variant: variant || '', price, qty: 1 });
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

  function removeCartItem(itemKey, price) {
    const index = state.cart.findIndex(item => item.key === itemKey && item.price === price);
    if (index === -1) {
      showToast('That cart item is no longer available.');
      return;
    }
    recordAuditEvent('cart-item-removed', [state.cart[index]]);
    state.cart.splice(index, 1);
    renderCart();
  }

  function clearCart() {
    if (!state.cart.length) return;
    recordAuditEvent('cart-cleared', state.cart);
    state.cart = [];
    renderCart();
  }

  function calculateRecipeDeductions(cartItems) {
    const menuItemsById = new Map();
    getCurrentMenuData().forEach(category => {
      (category.subCategories || []).forEach(subCategory => {
        (subCategory.items || []).forEach(item => menuItemsById.set(item.id, item));
      });
    });

    const inventory = getInventory();
    const inventoryById = new Map(inventory.map(item => [item.id, item]));
    const deductionsById = new Map();
    const missingRecipes = new Set();
    for (const cartItem of cartItems) {
      const menuItem = menuItemsById.get(cartItem.menuItemId);
      if (!menuItem || !Array.isArray(menuItem.recipe) || !menuItem.recipe.length) {
        missingRecipes.add(cartItem.name);
        continue;
      }
      for (const ingredient of menuItem.recipe) {
        const stockItem = inventoryById.get(ingredient.inventoryId);
        const amountPerItem = Number(ingredient.quantity);
        if (!stockItem) {
          return { error: `Recipe for "${menuItem.name}" references an ingredient that no longer exists in Inventory.` };
        }
        if (!Number.isFinite(Number(stockItem.qty))) {
          return { error: `Inventory quantity for ${stockItem.name} is invalid.` };
        }
        if (!Number.isFinite(amountPerItem) || amountPerItem <= 0) {
          return { error: `Recipe for "${menuItem.name}" has an invalid quantity for ${stockItem.name}.` };
        }
        const amount = amountPerItem * Number(cartItem.qty);
        if (!Number.isFinite(amount) || amount <= 0) {
          return { error: `Recipe quantity for "${menuItem.name}" is out of range.` };
        }
        deductionsById.set(stockItem.id, (deductionsById.get(stockItem.id) || 0) + amount);
      }
    }

    const deductions = Array.from(deductionsById, ([inventoryId, quantity]) => ({ inventoryId, quantity }));
    const updatedInventory = inventory.map(item => {
      const quantity = deductionsById.get(item.id);
      return quantity === undefined
        ? item
        : { ...item, qty: Number((Number(item.qty) - quantity).toFixed(6)) };
    });
    return { deductions, missingRecipes: Array.from(missingRecipes), updatedInventory };
  }

  function restoreOrderInventory(order) {
    const deductions = Array.isArray(order.inventoryDeductions) ? order.inventoryDeductions : [];
    if (!deductions.length) return [];

    const inventory = getInventory();
    const missingIngredients = [];
    deductions.forEach(deduction => {
      const item = inventory.find(entry => entry.id === deduction.inventoryId);
      const quantity = Number(deduction.quantity);
      if (!item || !Number.isFinite(Number(item.qty)) || !Number.isFinite(quantity) || quantity <= 0) {
        missingIngredients.push(deduction.inventoryId || 'unknown');
        return;
      }
      item.qty = Number((Number(item.qty) + quantity).toFixed(6));
    });
    writeStorage(STORAGE_KEYS.inventory, inventory);
    if (state.role === 'admin') renderInventory();
    return missingIngredients;
  }

  function voidOrder(orderId) {
    const orders = getOrders();
    const order = orders.find(item => item.id === orderId);
    if (!order) {
      showToast('Order not found.');
      return;
    }
    if (state.role !== 'admin' && order.soldBy !== state.staffId) {
      showToast('You can only void your own orders.');
      return;
    }
    const missingIngredients = restoreOrderInventory(order);
    recordAuditEvent('order-voided', order.items || [], order);
    writeStorage(STORAGE_KEYS.orders, orders.filter(item => item.id !== orderId));
    renderDailyReport();
    if (state.role === 'admin') renderOrders();
    const hadInventoryDeductions = Array.isArray(order.inventoryDeductions) && order.inventoryDeductions.length > 0;
    showToast(missingIngredients.length
      ? `Order ${orderId} voided; could not restock missing ingredients: ${missingIngredients.join(', ')}.`
      : hadInventoryDeductions
        ? `Order ${orderId} voided and recipe ingredients restocked.`
        : `Order ${orderId} voided.`);
  }

  function performManagementAction(action) {
    if (action.type === 'remove-cart-item') {
      removeCartItem(action.itemKey, action.price);
      return;
    }
    if (action.type === 'clear-cart') {
      clearCart();
      return;
    }
    if (action.type === 'void-order') {
      voidOrder(action.orderId);
      return;
    }
    showToast('The requested action could not be completed.');
  }

  function requestManagementApproval(action) {
    if (state.role !== 'sales') {
      performManagementAction(action);
      return;
    }
    if (!getAccountsConfig().managementPassHash) {
      showToast('Management approval password is not set. Ask an admin to configure it in Settings.');
      return;
    }

    state.pendingManagementAction = action;
    document.getElementById('managementApprovalTitle').textContent = 'Management Approval Required';
    document.getElementById('managementApprovalMessage').textContent = action.type === 'void-order'
      ? `Enter the management password to void order ${action.orderId}.`
      : action.type === 'clear-cart'
        ? 'Enter the management password to clear all items from the current order.'
        : 'Enter the management password to remove this item from the current order.';
    document.getElementById('managementApprovalPassword').value = '';
    document.getElementById('managementApprovalError').classList.add('hidden');
    document.getElementById('managementApprovalModal').classList.remove('hidden');
    document.getElementById('managementApprovalPassword').focus();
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

  function getMenuItemsUsingIngredient(inventoryId) {
    const linkedItems = [];
    getCurrentMenuData().forEach(category => {
      (category.subCategories || []).forEach(subCategory => {
        (subCategory.items || []).forEach(item => {
          if (Array.isArray(item.recipe) && item.recipe.some(ingredient => ingredient.inventoryId === inventoryId)) {
            linkedItems.push(item);
          }
        });
      });
    });
    return linkedItems;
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
  function formatReportDate(dateKey) {
    return new Date(`${dateKey}T12:00:00`).toLocaleDateString(undefined, {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  function getDailyReportPeriod() {
    const todayKey = getLocalDateKey();
    if (state.role !== 'admin' || state.dailyReportMode === 'today') {
      return { mode: 'today', start: todayKey, end: todayKey, label: formatReportDate(todayKey), fileSlug: todayKey };
    }
    if (state.dailyReportMode === 'all') {
      return { mode: 'all', start: null, end: null, label: 'All time', fileSlug: 'all-time' };
    }

    const start = state.dailyRangeStart;
    const end = state.dailyRangeEnd;
    const label = start === end
      ? formatReportDate(start)
      : `${formatReportDate(start)} – ${formatReportDate(end)}`;
    return { mode: 'range', start, end, label, fileSlug: `${start}-to-${end}` };
  }

  function getDailyReportOrders() {
    const todayKey = getLocalDateKey();
    const period = getDailyReportPeriod();
    return getOrders().filter(order => {
      if (!order.createdAt) return false;
      if (state.role !== 'admin' && order.soldBy !== state.staffId) return false;
      const dateKey = getLocalDateKey(order.createdAt);
      if (period.mode === 'all' && state.role === 'admin') return true;
      if (period.mode === 'range' && state.role === 'admin') {
        return dateKey >= period.start && dateKey <= period.end;
      }
      return dateKey === todayKey;
    });
  }

  function getAuditActionLabel(action) {
    const labels = {
      'cart-item-removed': 'Cart Item Removed',
      'cart-cleared': 'Cart Cleared',
      'order-voided': 'Order Voided'
    };
    return labels[action] || 'Activity';
  }

  function formatAuditItems(items) {
    return (Array.isArray(items) ? items : []).filter(item => item && typeof item === 'object').map(item =>
      `${Number(item.qty || 0)}x ${item.name || 'Unknown item'}${item.variant ? ` (${item.variant})` : ''} @ ${formatMoney(Number(item.price || 0))}`
    ).join('; ');
  }

  function getAuditEventsForReport() {
    const period = getDailyReportPeriod();
    const storedEvents = getAuditEvents();
    return (Array.isArray(storedEvents) ? storedEvents : []).filter(event => {
      if (!event || typeof event !== 'object') return false;
      if (!event.occurredAt) return false;
      const eventDate = new Date(event.occurredAt);
      if (Number.isNaN(eventDate.getTime())) return false;
      const dateKey = getLocalDateKey(eventDate);
      if (period.mode === 'all') return true;
      if (period.mode === 'range') return dateKey >= period.start && dateKey <= period.end;
      return dateKey === period.start;
    });
  }

  function renderAuditReport() {
    const tbody = document.getElementById('adminActivityTableBody');
    if (state.role !== 'admin') {
      tbody.innerHTML = '';
      return;
    }
    const events = getAuditEventsForReport();
    document.getElementById('adminActivityCount').textContent =
      `${events.length} ${events.length === 1 ? 'action' : 'actions'}`;
    document.getElementById('adminActivityDateLabel').textContent = getDailyReportPeriod().label;

    if (!events.length) {
      tbody.innerHTML = `<tr><td colspan="6" class="py-8 text-center text-neutral-500 text-sm">No item removals or voids during this period.</td></tr>`;
      return;
    }

    tbody.innerHTML = events.map(event => {
      const dateText = new Date(event.occurredAt).toLocaleString();
      const roleLabel = event.role === 'admin' ? 'Admin' : event.role === 'sales' ? 'Sales' : '—';
      const orderTotal = event.action === 'order-voided' ? formatMoney(Number(event.total || 0)) : '—';
      return `
        <tr class="hover:bg-white/[0.02]">
          <td class="py-3 px-4 text-xs text-neutral-400 whitespace-nowrap">${escapeHtml(dateText)}</td>
          <td class="py-3 px-4 text-xs text-white">${escapeHtml(event.staffId || '—')} <span class="text-neutral-500">(${roleLabel})</span></td>
          <td class="py-3 px-4 text-xs text-amber-300">${escapeHtml(getAuditActionLabel(event.action))}</td>
          <td class="py-3 px-4 text-xs text-gold-400">${escapeHtml(event.orderId || '—')}</td>
          <td class="py-3 px-4 text-xs text-neutral-300">${escapeHtml(formatAuditItems(event.items)) || '—'}</td>
          <td class="py-3 px-4 text-right text-xs text-white">${orderTotal}</td>
        </tr>
      `;
    }).join('');
  }

  function renderDailyReport() {
    const todayKey = getLocalDateKey();
    const startInput = document.getElementById('dailyRangeStart');
    const endInput = document.getElementById('dailyRangeEnd');
    if (!startInput.value) startInput.value = todayKey;
    if (!endInput.value) endInput.value = todayKey;

    const period = getDailyReportPeriod();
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
      ? `All staff sales • ${period.label}`
      : `Daily sales for ${state.staffId} • ${period.label}`;
    const reportTitle = period.mode === 'today' ? 'Daily Sales Report' : 'Sales Report';
    const salesLabel = period.mode === 'today'
      ? 'Total Sales Today'
      : period.mode === 'all' ? 'All-Time Sales' : 'Total Sales for Period';
    const tableTitle = period.mode === 'today'
      ? "Today's Completed Sales"
      : period.mode === 'all' ? 'All Completed Sales' : `Completed Sales • ${period.label}`;
    document.getElementById('dailyReportTitle').textContent = reportTitle;
    document.getElementById('dailyReportSubtitle').textContent = scopeText;
    document.getElementById('dailyStatSalesLabel').textContent = salesLabel;
    document.getElementById('dailySalesTableTitle').textContent = tableTitle;
    document.getElementById('dailyDateLabel').textContent = period.label;
    document.getElementById('dailyExportExcelLabel').textContent = period.mode === 'today'
      ? 'Download Daily Excel (.xlsx)'
      : 'Download Sales Excel (.xlsx)';
    document.getElementById('dailyStatSales').textContent = formatMoney(totalSales);
    document.getElementById('dailyStatCustomers').textContent = String(totalCustomers);
    document.getElementById('dailyStatOrdersSub').textContent = `${dailyOrders.length} ${dailyOrders.length === 1 ? 'order' : 'orders'} completed`;
    document.getElementById('dailyStatAvg').textContent = formatMoney(avgOrder);

    document.getElementById('dailyStatPayments').innerHTML = Object.entries(paymentTotals)
      .map(([method, amt]) => `<div class="flex justify-between gap-2"><span class="text-neutral-400">${escapeHtml(method)}</span><span class="font-medium text-white">${formatMoney(amt)}</span></div>`)
      .join('');

    renderAuditReport();

    const tbody = document.getElementById('dailyTableBody');
    if (!dailyOrders.length) {
      tbody.innerHTML = `<tr><td colspan="9" class="py-10 text-center text-neutral-500 text-sm">No sales recorded for this report period.</td></tr>`;
      return;
    }

    tbody.innerHTML = dailyOrders.map(order => {
      const itemCount = (order.items || []).reduce((s, i) => s + Number(i.qty || 0), 0);
      const summary = (order.items || []).slice(0, 2).map(i => `${i.qty}x ${i.name}`).join(', ') + ((order.items || []).length > 2 ? '…' : '');
      const orderDate = new Date(order.createdAt);
      const timeStr = period.mode === 'today'
        ? orderDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        : orderDate.toLocaleString();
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
            ${state.role === 'sales' ? `<button type="button" class="daily-void-btn text-xs text-red-400 hover:underline ml-2" data-id="${escapeHtml(order.id)}">Void</button>` : ''}
          </td>
        </tr>
      `;
    }).join('');
  }

  function downloadDailyExcel() {
    const dailyOrders = getDailyReportOrders();
    const period = getDailyReportPeriod();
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

    addHeader(`The Rihla Lounge — ${period.mode === 'today' ? 'Daily Sales Report' : 'Sales Report'}`, '');
    summaryRows.push(['Report Period', period.label]);
    summaryRows.push(['Generated At', new Date().toLocaleString()]);
    summaryRows.push(['Staff ID', state.role === 'admin' ? `${state.staffId} (All Staff)` : state.staffId]);
    summaryRows.push(['', '']);

    addHeader('Sales Metrics', 'Value');
    summaryRows.push(['Number of Customers', totalCustomers]);
    summaryRows.push(['Completed Orders', dailyOrders.length]);
    summaryRows.push(['Total Sales Amount (BDT)', Math.round(totalSales)]);
    summaryRows.push(['Average Order Value (BDT)', avgOrder]);
    summaryRows.push(['', '']);

    addHeader('Payment Method Breakdown', 'Amount (BDT)');
    Object.entries(paymentTotals).forEach(([method, amt]) => summaryRows.push([method, Math.round(amt)]));

    const orderRows = [
      ['Order ID', 'Date / Time', 'Sold By', 'Order Type', 'Table #', 'Customer Name', 'Mobile Number', 'Membership No.', 'Guests', 'Items Count', 'Subtotal (BDT)', 'Discount (BDT)', 'VAT & Service (BDT)', 'Total (BDT)', 'Payment Method'],
      ...dailyOrders.map(o => [
        o.id || '',
        new Date(o.createdAt).toLocaleString(),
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
      ['Order ID', 'Date / Time', 'Item Name', 'Variant', 'Unit Price (BDT)', 'Quantity', 'Line Total (BDT)']
    ];
    dailyOrders.forEach(o => {
      const tStr = new Date(o.createdAt).toLocaleString();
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

    const workbookSheets = [
      { name: 'Sales Summary', rows: summaryRows, headerRows: summaryHeaderRows },
      { name: 'Orders', rows: orderRows },
      { name: 'Items', rows: itemRows }
    ];
    if (state.role === 'admin') {
      const activityRows = [
        ['Date / Time', 'Staff ID', 'Role', 'Action', 'Order ID', 'Items', 'Order Total (BDT)'],
        ...getAuditEventsForReport().map(event => [
          new Date(event.occurredAt).toLocaleString(),
          event.staffId || '',
          event.role || '',
          getAuditActionLabel(event.action),
          event.orderId || '',
          formatAuditItems(event.items),
          event.action === 'order-voided' ? Math.round(Number(event.total || 0)) : ''
        ])
      ];
      workbookSheets.push({ name: 'Activity Log', rows: activityRows });
    }

    const blob = buildXlsxWorkbook(workbookSheets);

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const staffSlug = state.role === 'admin' ? 'all' : (state.staffId || 'sales');
    const reportSlug = period.mode === 'today' ? 'Daily-Sales' : 'Sales';
    a.download = `Rihla-${reportSlug}-${staffSlug}-${period.fileSlug}.xlsx`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`${period.mode === 'today' ? 'Daily Sales' : 'Sales'} Excel (.xlsx) downloaded.`);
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

    const inventoryById = new Map(inventory.map(item => [item.id, item]));
    const menuRows = [
      ['Category', 'Subcategory', 'Item Name', 'Price(s) (BDT)', 'Portion Label', 'Description', 'Recipe Ingredients', 'Recipe Status']
    ];
    getCurrentMenuData().forEach(cat => {
      (cat.subCategories || []).forEach(sub => {
        (sub.items || []).forEach(item => {
            const recipe = (Array.isArray(item.recipe) ? item.recipe : []).map(line => {
              const ingredient = inventoryById.get(line.inventoryId);
              return `${ingredient ? ingredient.name : `Missing item ${line.inventoryId}`}: ${line.quantity} ${ingredient?.unit || ''}`.trim();
            }).join('; ');
          menuRows.push([
            cat.tab || '',
            sub.name || '',
            item.name || '',
            item.prices ? item.prices.join(' / ') : (item.price || ''),
            item.priceLabel || '',
            item.desc || '',
            recipe,
            item.recipeLocked ? 'Locked' : 'Unlocked'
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
      tbody.innerHTML = `<tr><td colspan="7" class="py-10 text-center text-neutral-500 text-sm">No menu items match your filter.</td></tr>`;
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
        <td class="py-3 px-4 text-xs ${r.item.recipe?.length ? 'text-emerald-300' : 'text-amber-300'}">${r.item.recipe?.length ? `${r.item.recipeLocked ? 'Locked · ' : ''}${r.item.recipe.length} ingredient${r.item.recipe.length === 1 ? '' : 's'}` : 'No recipe'}</td>
        <td class="py-3 px-4 text-right whitespace-nowrap">
          <button type="button" class="menu-edit-btn text-xs text-gold-400 hover:underline mr-3" data-ci="${r.ci}" data-si="${r.si}" data-ii="${r.ii}">Edit</button>
          <button type="button" class="menu-del-btn text-xs text-red-400 hover:underline" data-ci="${r.ci}" data-si="${r.si}" data-ii="${r.ii}">Delete</button>
        </td>
      </tr>
    `).join('');
  }

  function downloadMenuExcel() {
    if (state.role !== 'admin') {
      showToast('Only Admin can export the menu.');
      return;
    }

    const menuRows = [
      ['Category', 'Subcategory', 'Item Name', 'Price(s) (BDT)', 'Portion Label', 'Description', 'Recipe Ingredients', 'Recipe Status']
    ];
    const inventoryById = new Map(getInventory().map(item => [item.id, item]));
    getCurrentMenuData().forEach(cat => {
      (cat.subCategories || []).forEach(sub => {
        (sub.items || []).forEach(item => {
          const recipe = (Array.isArray(item.recipe) ? item.recipe : []).map(line => {
            const ingredient = inventoryById.get(line.inventoryId);
            return `${ingredient ? ingredient.name : `Missing item ${line.inventoryId}`}: ${line.quantity} ${ingredient?.unit || ''}`.trim();
          }).join('; ');
          menuRows.push([
            cat.tab || '',
            sub.name || '',
            item.name || '',
            item.prices ? item.prices.join(' / ') : (item.price || ''),
            item.priceLabel || '',
              item.desc || '',
              recipe,
              item.recipeLocked ? 'Locked' : 'Unlocked'
          ]);
        });
      });
    });

    const blob = buildXlsxWorkbook([{ name: 'Menu', rows: menuRows }]);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `The-Rihla-Lounge-Menu-${new Date().toISOString().slice(0, 10)}.xlsx`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Menu Excel (.xlsx) downloaded.');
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

  function updateMenuRecipeLockUi(isLocked) {
    document.getElementById('menuRecipeLocked').value = String(isLocked);
    document.getElementById('menuRecipeLockStatus').textContent = isLocked
      ? 'Locked — unlock to edit recipe ingredients.'
      : 'Unlocked — recipe can be edited.';
    document.getElementById('toggleMenuRecipeLockBtn').textContent = isLocked ? 'Unlock Recipe' : 'Lock Recipe';
    document.getElementById('addMenuRecipeIngredientBtn').disabled = isLocked;
    document.querySelectorAll('#menuRecipeIngredients select, #menuRecipeIngredients input, #menuRecipeIngredients button').forEach(control => {
      control.disabled = isLocked;
    });
  }

  function renderMenuRecipeIngredients(recipe = [], isLocked = false) {
    const container = document.getElementById('menuRecipeIngredients');
    const inventory = getInventory();
    container.innerHTML = recipe.map(line => {
      const selectedItem = inventory.find(item => item.id === line.inventoryId);
      const missingOption = line.inventoryId && !selectedItem
        ? `<option value="${escapeHtml(line.inventoryId)}" selected>(Missing inventory item)</option>`
        : '';
      return `
        <div class="menu-recipe-row grid grid-cols-[minmax(0,1fr)_6rem_auto_auto] items-center gap-2">
          <select class="recipe-ingredient-select px-3 py-2 rounded-lg text-xs [color-scheme:dark]" aria-label="Recipe ingredient">
            <option value="">Select ingredient</option>
            ${missingOption}
            ${inventory.map(item => `<option value="${escapeHtml(item.id)}" ${item.id === line.inventoryId ? 'selected' : ''}>${escapeHtml(item.name)}</option>`).join('')}
          </select>
          <input class="recipe-ingredient-quantity px-2.5 py-2 rounded-lg text-xs" type="number" min="0.0001" step="any" value="${escapeHtml(line.quantity ?? '')}" placeholder="Qty" aria-label="Ingredient quantity">
          <span class="recipe-ingredient-unit text-[11px] text-neutral-400 min-w-8">${escapeHtml(selectedItem?.unit || '')}</span>
          <button type="button" class="remove-recipe-ingredient text-red-400 hover:text-red-300 text-xs" aria-label="Remove ingredient">Remove</button>
        </div>
      `;
    }).join('');
    updateMenuRecipeLockUi(isLocked);
  }

  function collectMenuRecipeIngredients() {
    const inventory = getInventory();
    const ingredientsById = new Map();
    const rows = document.querySelectorAll('#menuRecipeIngredients .menu-recipe-row');
    for (const row of rows) {
      const inventoryId = row.querySelector('.recipe-ingredient-select').value;
      const quantity = Number(row.querySelector('.recipe-ingredient-quantity').value);
      const ingredient = inventory.find(item => item.id === inventoryId);
      if (!ingredient) {
        showToast('Choose a valid inventory ingredient for every recipe row.');
        return null;
      }
      if (!Number.isFinite(quantity) || quantity <= 0) {
        showToast(`Enter a quantity greater than zero for ${ingredient.name}.`);
        return null;
      }
      ingredientsById.set(inventoryId, (ingredientsById.get(inventoryId) || 0) + quantity);
    }
    return Array.from(ingredientsById, ([inventoryId, quantity]) => ({ inventoryId, quantity }));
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
      renderMenuRecipeIngredients(Array.isArray(item.recipe) ? item.recipe : [], item.recipeLocked === true);
      populateMenuModalSuggestions(cat.tab);
    } else {
      document.getElementById('menuItemForm').reset();
      const defaultCat = state.menuCategory !== 'All' ? state.menuCategory : (getCurrentMenuData()[0]?.tab || '');
      document.getElementById('menuModalCategory').value = defaultCat;
      renderMenuRecipeIngredients([], false);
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
    if (tabName === 'settings') {
      renderSalesAccounts();
      renderManagementPasswordStatus();
    }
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
        if (item && opt) addToCart(item.name, opt.label, opt.price, item.menuItemId);
        return;
      }

      const customPriceBtn = e.target.closest('.pos-custom-price-btn');
      if (customPriceBtn) {
        document.getElementById('customItemTitle').textContent = 'Set Item Price';
        document.getElementById('customItemName').value = customPriceBtn.dataset.name;
        document.getElementById('customItemPrice').value = '';
        document.getElementById('customItemMenuItemId').value = customPriceBtn.dataset.menuItemId || '';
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
        addToCart(name, 'Custom', price, document.getElementById('customItemMenuItemId').value);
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
          if (state.role === 'sales' && delta < 0 && state.cart[idx].qty <= 1) {
            requestManagementApproval({
              type: 'remove-cart-item',
              itemKey: state.cart[idx].key,
              price: state.cart[idx].price
            });
            return;
          }
          state.cart[idx].qty += delta;
          if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
          renderCart();
        }
        return;
      }
      const remBtn = e.target.closest('.cart-remove-btn');
      if (remBtn) {
        const item = state.cart[Number(remBtn.dataset.idx)];
        if (!item) return;
        if (state.role === 'sales') {
          requestManagementApproval({ type: 'remove-cart-item', itemKey: item.key, price: item.price });
        } else {
          removeCartItem(item.key, item.price);
        }
      }
    });

    document.getElementById('clearCartBtn').addEventListener('click', () => {
      if (!state.cart.length) return;
      if (state.role === 'sales') {
        requestManagementApproval({ type: 'clear-cart' });
        return;
      }
      clearCart();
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
        const tableInput = document.getElementById('orderTableRef');
        tableInput.classList.toggle('hidden', state.orderType === 'Delivery');
        if (state.orderType === 'Delivery') tableInput.value = '';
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
        tableRef: state.orderType === 'Delivery' ? '' : document.getElementById('orderTableRef').value.trim(),
        customerName: document.getElementById('orderCustomerName').value.trim(),
        customerPhone: document.getElementById('orderCustomerPhone').value.trim(),
        membershipNo: document.getElementById('orderMembershipNo').value.trim(),
        guests: Math.max(1, Math.round(Number(document.getElementById('orderGuests')?.value || 1))),
        paymentMethod: state.paymentMethod,
        items: state.cart.map(i => ({ menuItemId: i.menuItemId || '', name: i.name, variant: i.variant, price: i.price, qty: i.qty })),
        subtotal: totals.subtotal,
        discountPct: totals.discountPct,
        discountAmount: totals.discountAmount,
        taxAmount: totals.taxAmount,
        total: totals.total
      };
      const recipeResult = calculateRecipeDeductions(state.cart);
      if (recipeResult.error) {
        showToast(recipeResult.error);
        return;
      }
      order.inventoryDeductions = recipeResult.deductions;
      if (recipeResult.deductions.length) {
        writeStorage(STORAGE_KEYS.inventory, recipeResult.updatedInventory);
      }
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
      if (state.role === 'admin') renderInventory();
      if (state.role === 'admin') renderOrders();
      showToast(recipeResult.missingRecipes.length
        ? `Order ${order.id} saved; no stock deducted for items without recipes: ${recipeResult.missingRecipes.join(', ')}.`
        : `Order ${order.id} saved (${formatMoney(order.total)})`);
      showReceipt(order);
    });

    // Daily report actions (Salesperson & Admin)
    document.getElementById('dailyApplyRangeBtn')?.addEventListener('click', () => {
      if (state.role !== 'admin') return;
      const start = document.getElementById('dailyRangeStart').value;
      const end = document.getElementById('dailyRangeEnd').value;
      const error = document.getElementById('dailyRangeError');
      if (!start || !end || start > end) {
        error.textContent = !start || !end
          ? 'Choose both a start date and an end date.'
          : 'The start date must be on or before the end date.';
        error.classList.remove('hidden');
        return;
      }
      state.dailyRangeStart = start;
      state.dailyRangeEnd = end;
      state.dailyReportMode = 'range';
      error.classList.add('hidden');
      renderDailyReport();
    });
    document.getElementById('dailyTodayBtn')?.addEventListener('click', () => {
      if (state.role !== 'admin') return;
      const todayKey = getLocalDateKey();
      state.dailyReportMode = 'today';
      state.dailyRangeStart = '';
      state.dailyRangeEnd = '';
      document.getElementById('dailyRangeStart').value = todayKey;
      document.getElementById('dailyRangeEnd').value = todayKey;
      document.getElementById('dailyRangeError').classList.add('hidden');
      renderDailyReport();
    });
    document.getElementById('dailyAllTimeBtn')?.addEventListener('click', () => {
      if (state.role !== 'admin') return;
      state.dailyReportMode = 'all';
      document.getElementById('dailyRangeError').classList.add('hidden');
      renderDailyReport();
    });
    document.getElementById('dailyExportExcelBtn')?.addEventListener('click', downloadDailyExcel);
    document.getElementById('dailyTableBody')?.addEventListener('click', e => {
      const recBtn = e.target.closest('.daily-receipt-btn');
      if (recBtn) {
        const order = getDailyReportOrders().find(o => o.id === recBtn.dataset.id);
        if (order) showReceipt(order);
        return;
      }
      const voidBtn = e.target.closest('.daily-void-btn');
      if (voidBtn && state.role === 'sales') {
        requestManagementApproval({ type: 'void-order', orderId: voidBtn.dataset.id });
      }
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
        if (idx !== -1) {
          if (items[idx].unit !== payload.unit && getMenuItemsUsingIngredient(editId).length) {
            showToast('Remove this ingredient from linked recipes before changing its stock unit.');
            return;
          }
          items[idx] = payload;
        }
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
        const linkedItems = getMenuItemsUsingIngredient(delBtn.dataset.id);
        if (linkedItems.length) {
          showToast(`Cannot delete this ingredient; it is used by ${linkedItems.length} menu recipe${linkedItems.length === 1 ? '' : 's'}.`);
          return;
        }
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
        voidOrder(delBtn.dataset.id);
      }
    });

    document.getElementById('cancelManagementApproval').addEventListener('click', () => {
      state.pendingManagementAction = null;
      document.getElementById('managementApprovalForm').reset();
      document.getElementById('managementApprovalModal').classList.add('hidden');
    });
    document.getElementById('managementApprovalForm').addEventListener('submit', e => {
      e.preventDefault();
      if (state.role !== 'sales') return;
      const error = document.getElementById('managementApprovalError');
      const accounts = getAccountsConfig();
      if (!accounts.managementPassHash) {
        error.textContent = 'Management approval password is not configured. Ask an admin to set it in Settings.';
        error.classList.remove('hidden');
        return;
      }
      const password = document.getElementById('managementApprovalPassword').value;
      if (hashPass(password) !== accounts.managementPassHash) {
        error.textContent = 'Incorrect management password.';
        error.classList.remove('hidden');
        document.getElementById('managementApprovalPassword').focus();
        return;
      }
      const action = state.pendingManagementAction;
      state.pendingManagementAction = null;
      document.getElementById('managementApprovalForm').reset();
      document.getElementById('managementApprovalModal').classList.add('hidden');
      if (action) performManagementAction(action);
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
    document.getElementById('addMenuRecipeIngredientBtn')?.addEventListener('click', () => {
      if (document.getElementById('menuRecipeLocked').value === 'true') return;
      const currentRecipe = Array.from(document.querySelectorAll('#menuRecipeIngredients .menu-recipe-row'), row => ({
        inventoryId: row.querySelector('.recipe-ingredient-select').value,
        quantity: row.querySelector('.recipe-ingredient-quantity').value
      }));
      currentRecipe.push({ inventoryId: '', quantity: '' });
      renderMenuRecipeIngredients(currentRecipe);
    });
    document.getElementById('toggleMenuRecipeLockBtn')?.addEventListener('click', () => {
      const isLocked = document.getElementById('menuRecipeLocked').value === 'true';
      if (isLocked) {
        if (!window.confirm('Unlock this recipe so it can be edited?')) return;
        updateMenuRecipeLockUi(false);
        return;
      }

      const recipe = collectMenuRecipeIngredients();
      if (recipe === null) return;
      if (!recipe.length) {
        showToast('Add at least one valid ingredient before locking the recipe.');
        return;
      }
      updateMenuRecipeLockUi(true);
    });
    document.getElementById('menuRecipeIngredients')?.addEventListener('click', e => {
      const removeBtn = e.target.closest('.remove-recipe-ingredient');
      if (!removeBtn || document.getElementById('menuRecipeLocked').value === 'true') return;
      removeBtn.closest('.menu-recipe-row').remove();
    });
    document.getElementById('menuRecipeIngredients')?.addEventListener('change', e => {
      const select = e.target.closest('.recipe-ingredient-select');
      if (!select) return;
      const ingredient = getInventory().find(item => item.id === select.value);
      select.closest('.menu-recipe-row').querySelector('.recipe-ingredient-unit').textContent = ingredient?.unit || '';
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
      const recipe = collectMenuRecipeIngredients();

      if (!catName || !subName || !itemName || !rawPriceInput) return;
      if (recipe === null) return;

      const nextMenu = JSON.parse(JSON.stringify(getCurrentMenuData()));
      const editCi = document.getElementById('menuEditCatIdx').value;
      const editSi = document.getElementById('menuEditSubIdx').value;
      const editIi = document.getElementById('menuEditItemIdx').value;
      const isEdit = editCi !== '' && editSi !== '' && editIi !== '';
      const oldItem = isEdit
        ? nextMenu[Number(editCi)]?.subCategories?.[Number(editSi)]?.items?.[Number(editIi)]
        : null;
      const newItem = {
        id: oldItem?.id || `menu-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: itemName,
        recipe,
        recipeLocked: document.getElementById('menuRecipeLocked').value === 'true'
      };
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

    // Settings: Management approval password
    document.getElementById('managementPasswordForm').addEventListener('submit', e => {
      e.preventDefault();
      if (state.role !== 'admin') return;
      const password = document.getElementById('managementPassword').value;
      const confirmation = document.getElementById('managementPasswordConfirm').value;
      if (password.length < 6) {
        showToast('Management password must be at least 6 characters.');
        return;
      }
      if (password !== confirmation) {
        showToast('Management passwords do not match.');
        return;
      }
      const accounts = getAccountsConfig();
      accounts.managementPassHash = hashPass(password);
      writeStorage(STORAGE_KEYS.accounts, accounts);
      document.getElementById('managementPasswordForm').reset();
      renderManagementPasswordStatus();
      showToast('Management approval password saved.');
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
    document.getElementById('menuExportExcelBtn')?.addEventListener('click', downloadMenuExcel);

    // JSON Backup export / import
    document.getElementById('exportDataBtn').addEventListener('click', () => {
      if (state.role !== 'admin') return;
      const backup = {
        exportedAt: new Date().toISOString(),
        inventory: getInventory(),
        orders: getOrders(),
        auditLog: getAuditEvents(),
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
          if (Array.isArray(data.auditLog)) writeStorage(STORAGE_KEYS.audit, data.auditLog);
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

    window.addEventListener('storage', e => {
      if (e.key === STORAGE_KEYS.inventory) renderInventory();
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

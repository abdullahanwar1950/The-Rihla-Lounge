(() => {
  'use strict';

  const STORAGE_KEYS = {
    legacyAuth: 'rihla_pos_auth_v1',
    accounts: 'rihla_pos_accounts_v1',
    session: 'rihla_pos_session_v1',
    menu: 'rihla_admin_menu_v1',
    inventory: 'rihla_pos_inventory_v1',
    orders: 'rihla_pos_orders_v1',
    refunds: 'rihla_pos_refunds_v1',
    labor: 'rihla_pos_labor_v1',
    physicalCounts: 'rihla_pos_physical_counts_v1',
    audit: 'rihla_pos_audit_v1',
    settings: 'rihla_pos_settings_v1',
    vendors: 'rihla_pos_vendors_v1',
    purchaseOrders: 'rihla_pos_purchase_orders_v1',
    goodsReceivedNotes: 'rihla_pos_goods_received_notes_v1',
    stockLedger: 'rihla_pos_stock_ledger_v1',
    cashClosings: 'rihla_pos_cash_closings_v1'
  };

  const DEFAULT_ADMIN = { id: 'rihla-admin', pass: 'rihla2026' };
  const DEFAULT_SALES = { id: 'rihla-sales', pass: 'sales2026' };
  const DEFAULT_SALES_2 = { id: 'rihla-sales-2', pass: 'sales2026' };
  const DEFAULT_TEST = { id: 'rihla-test', pass: 'test2026' };
  const DEFAULT_RECEIPT_FIELDS = {
    restaurantName: true,
    restaurantAddress: true,
    orderInfo: true,
    serviceInfo: true,
    customerInfo: true,
    items: true,
    itemQuantities: true,
    itemPrices: true,
    subtotal: true,
    discount: true,
    tax: true,
    total: true,
    paymentMethod: true,
    thankYou: true
  };

  const DEFAULT_POS_MENU = [
    { tab: "Soups", subCategories: [
      { name: "Chicken", items: [
        { name: "Thai Thick Soup (1:1)", price: "140", desc: "A rich and hearty Thai-style chicken soup." },
        { name: "Thai Thick Soup (1:3)", price: "320", desc: "A rich and hearty Thai-style chicken soup (1:3 sharing portion)." },
        { name: "Thai Clear Soup (1:1)", price: "120", desc: "A light Thai-style soup with fresh herbs." },
        { name: "Thai Clear Soup (1:3)", price: "280", desc: "A light Thai-style soup with fresh herbs (1:3 sharing portion)." }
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
      { name: "Fried Rice (1:1)", price: "180", desc: "Classic fried rice with vegetables." },
      { name: "Fried Rice (1:3)", price: "480", desc: "Classic fried rice with vegetables (1:3 sharing portion)." }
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

  const GLOBAL_STORAGE_KEYS = new Set([
    STORAGE_KEYS.legacyAuth,
    STORAGE_KEYS.accounts,
    STORAGE_KEYS.session
  ]);

  function resolveStorageKey(key) {
    if (typeof state !== 'undefined' && state.isTestMode && !GLOBAL_STORAGE_KEYS.has(key)) {
      return `test_${key}`;
    }
    return key;
  }

  function readStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(resolveStorageKey(key));
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    localStorage.setItem(resolveStorageKey(key), JSON.stringify(value));
  }

  function cloneMenuData(data) {
    return JSON.parse(JSON.stringify(data));
  }

  function splitMultiVariantMenuItems(menuArr) {
    let changed = false;
    const nextMenu = cloneMenuData(menuArr);
    nextMenu.forEach(category => {
      (category.subCategories || []).forEach(subCategory => {
        const expandedItems = [];
        (subCategory.items || []).forEach(item => {
          const hasMultiArray = Array.isArray(item.prices) && item.prices.length > 0;
          const rawPrice = String(item.price || '');
          const hasSlashPrices = !hasMultiArray && rawPrice.includes('/') && !rawPrice.toLowerCase().includes('person');
          if (!hasMultiArray && !hasSlashPrices) {
            expandedItems.push(item);
            return;
          }

          const rawPrices = hasMultiArray ? item.prices : rawPrice.split('/');
          const labels = String(item.priceLabel || '').split('/').map(s => s.trim());
          const validVariants = [];
          rawPrices.forEach((p, idx) => {
            const cleaned = String(p || '').trim();
            if (!cleaned || cleaned === '---') return;
            validVariants.push({ price: cleaned, label: labels[idx] || `Option ${idx + 1}` });
          });

          if (!validVariants.length) {
            expandedItems.push(item);
            return;
          }

          changed = true;
          validVariants.forEach((variant, vIdx) => {
            const baseName = String(item.name || '').trim();
            const suffix = variant.label ? ` (${variant.label})` : '';
            const variantName = baseName.endsWith(suffix) ? baseName : `${baseName}${suffix}`;
            const splitItem = {
              name: variantName,
              price: variant.price
            };
            if (vIdx === 0 && item.id) splitItem.id = item.id;
            if (item.desc) splitItem.desc = item.desc;
            if (vIdx === 0 && Array.isArray(item.recipe) && item.recipe.length) {
              splitItem.recipe = cloneMenuData(item.recipe);
              splitItem.recipeLocked = item.recipeLocked === true;
            } else {
              splitItem.recipe = [];
              splitItem.recipeLocked = false;
            }
            expandedItems.push(splitItem);
          });
        });
        subCategory.items = expandedItems;
      });
    });
    return { menu: nextMenu, changed };
  }

  let posMenuData = [];

  function loadSessionMenuData() {
    let loaded = readStorage(STORAGE_KEYS.menu, null);
    if (!Array.isArray(loaded) || !loaded.length) {
      loaded = cloneMenuData(DEFAULT_POS_MENU);
    } else {
      const migratedMenu = splitMultiVariantMenuItems(loaded);
      if (migratedMenu.changed) {
        loaded = migratedMenu.menu;
        writeStorage(STORAGE_KEYS.menu, loaded);
      }
    }
    posMenuData = loaded;
    return posMenuData;
  }

  loadSessionMenuData();

  window.RihlaMenu = {
    getDefault: () => cloneMenuData(DEFAULT_POS_MENU),
    get: () => posMenuData,
    save: nextMenu => {
      posMenuData = splitMultiVariantMenuItems(nextMenu).menu;
      writeStorage(STORAGE_KEYS.menu, posMenuData);
      return posMenuData;
    },
    reset: () => {
      localStorage.removeItem(resolveStorageKey(STORAGE_KEYS.menu));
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
    if (!Array.isArray(config.managerUsers)) {
      config.managerUsers = [];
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
    const stored = readStorage(STORAGE_KEYS.settings, {});
    const settings = {
      vatPct: 0,
      servicePct: 0,
      receiptPaperFormat: 'thermal80',
      receiptCustomWidthMm: 80,
      receiptMarginMm: 3,
      receiptFontSizePt: 10,
      ...(stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {})
    };
    return { ...settings, receiptFields: getReceiptFields(settings) };
  }

  function getReceiptFields(settings = getBillingSettings()) {
    const storedFields = settings.receiptFields;
    return Object.keys(DEFAULT_RECEIPT_FIELDS).reduce((fields, key) => {
      fields[key] = storedFields && typeof storedFields[key] === 'boolean'
        ? storedFields[key]
        : DEFAULT_RECEIPT_FIELDS[key];
      return fields;
    }, {});
  }

  function getReceiptPrintSettings(settings = getBillingSettings()) {
    const formats = ['thermal58', 'thermal80', 'a4', 'custom'];
    const format = formats.includes(settings.receiptPaperFormat) ? settings.receiptPaperFormat : 'thermal80';
    const clampNumber = (value, min, max, fallback) => {
      const number = Number(value);
      return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : fallback;
    };
    const paperWidthMm = format === 'thermal58'
      ? 58
      : format === 'thermal80'
        ? 80
        : format === 'a4'
          ? 210
          : clampNumber(settings.receiptCustomWidthMm, 30, 300, 80);
    const maxMarginMm = Math.min(20, Math.max(0, (paperWidthMm - 20) / 2));
    const marginMm = clampNumber(settings.receiptMarginMm, 0, maxMarginMm, Math.min(3, maxMarginMm));

    return {
      format,
      paperWidthMm,
      contentWidthMm: paperWidthMm - marginMm * 2,
      marginMm,
      fontSizePt: clampNumber(settings.receiptFontSizePt, 7, 16, 10),
      pageSize: format === 'a4' ? 'A4 portrait' : `${paperWidthMm}mm auto`
    };
  }

  function applyReceiptPrintSettings() {
    const style = document.getElementById('receiptPrintSettingsStyle');
    const settings = getReceiptPrintSettings();
    const secondaryFontSizePt = Number((settings.fontSizePt * 0.9).toFixed(1));
    const emphasisFontSizePt = Number((settings.fontSizePt * 1.1).toFixed(1));
    const titleFontSizePt = Number((settings.fontSizePt * 1.6).toFixed(1));
    style.textContent = `
      @media print {
        @page { size: ${settings.pageSize}; margin: ${settings.marginMm}mm; }
        #receiptModal > div {
          width: ${settings.contentWidthMm}mm !important;
          max-width: ${settings.contentWidthMm}mm !important;
        }
        #receiptPrintArea, #receiptPrintArea.text-xs, #receiptPrintArea .text-xs {
          font-size: ${settings.fontSizePt}pt !important;
        }
        #receiptPrintArea [class~="text-[11px]"] { font-size: ${secondaryFontSizePt}pt !important; }
        #receiptPrintArea .text-sm { font-size: ${emphasisFontSizePt}pt !important; }
        #receiptPrintArea .text-lg { font-size: ${titleFontSizePt}pt !important; }
      }
    `;
  }

  function renderReceiptPrintSettings() {
    if (state.role !== 'admin') return;
    const settings = getBillingSettings();
    const formatSelect = document.getElementById('receiptPaperFormat');
    formatSelect.value = ['thermal58', 'thermal80', 'a4', 'custom'].includes(settings.receiptPaperFormat)
      ? settings.receiptPaperFormat
      : 'thermal80';
    document.getElementById('receiptCustomWidthMm').value = settings.receiptCustomWidthMm;
    document.getElementById('receiptMarginMm').value = settings.receiptMarginMm;
    document.getElementById('receiptFontSizePt').value = settings.receiptFontSizePt;
    document.getElementById('receiptCustomWidthMm').disabled = formatSelect.value !== 'custom';
    const receiptFields = getReceiptFields(settings);
    document.querySelectorAll('[data-receipt-field-toggle]').forEach(input => {
      input.checked = receiptFields[input.dataset.receiptFieldToggle];
    });
    updateReceiptPrintMarginLimit();
    updateReceiptSettingsPreview();
  }

  function updateReceiptPrintMarginLimit() {
    const format = document.getElementById('receiptPaperFormat').value;
    const customWidth = Number(document.getElementById('receiptCustomWidthMm').value);
    const paperWidth = format === 'thermal58' ? 58
      : format === 'thermal80' ? 80
        : format === 'a4' ? 210
          : customWidth;
    if (!Number.isFinite(paperWidth) || paperWidth < 30) return;
    const maxMargin = Math.min(20, Math.max(0, (paperWidth - 20) / 2));
    const marginInput = document.getElementById('receiptMarginMm');
    marginInput.max = String(Number(maxMargin.toFixed(1)));
    if (Number(marginInput.value) > maxMargin) {
      marginInput.value = String(Number(maxMargin.toFixed(1)));
    }
  }

  function updateReceiptSettingsPreview() {
    const format = document.getElementById('receiptPaperFormat').value;
    const previewSettings = getReceiptPrintSettings({
      ...getBillingSettings(),
      receiptPaperFormat: format,
      receiptCustomWidthMm: document.getElementById('receiptCustomWidthMm').value,
      receiptMarginMm: document.getElementById('receiptMarginMm').value,
      receiptFontSizePt: document.getElementById('receiptFontSizePt').value
    });
    const paper = document.getElementById('receiptPreviewPaper');
    const receiptFields = getReceiptFieldControls();
    paper.querySelectorAll('[data-receipt-field]').forEach(element => {
      element.style.display = receiptFields[element.dataset.receiptField] ? '' : 'none';
    });
    const baseFontSize = previewSettings.fontSizePt;
    paper.style.width = `${previewSettings.paperWidthMm}mm`;
    paper.style.padding = `${previewSettings.marginMm}mm`;
    paper.style.fontSize = `${baseFontSize}pt`;
    paper.querySelector('#receiptPreviewTitle').style.fontSize = `${(baseFontSize * 1.6).toFixed(1)}pt`;
    paper.querySelectorAll('header p').forEach(element => {
      element.style.fontSize = `${(baseFontSize * 0.9).toFixed(1)}pt`;
    });
    paper.lastElementChild.style.fontSize = `${(baseFontSize * 0.9).toFixed(1)}pt`;
    document.getElementById('receiptPreviewFormatLabel').textContent = previewSettings.format === 'a4'
      ? 'A4 · Portrait'
      : `${previewSettings.paperWidthMm} mm paper`;
  }

  function getReceiptFieldControls() {
    return Array.from(document.querySelectorAll('[data-receipt-field-toggle]')).reduce((fields, input) => {
      fields[input.dataset.receiptFieldToggle] = input.checked;
      return fields;
    }, {});
  }

  function getInventory() {
    const raw = localStorage.getItem(resolveStorageKey(STORAGE_KEYS.inventory));
    if (raw === null) {
      writeStorage(STORAGE_KEYS.inventory, DEFAULT_INVENTORY);
      return [...DEFAULT_INVENTORY];
    }
    return readStorage(STORAGE_KEYS.inventory, []);
  }

  function getOrders() {
    return readStorage(STORAGE_KEYS.orders, []);
  }

  function getRefunds() {
    const refunds = readStorage(STORAGE_KEYS.refunds, []);
    return Array.isArray(refunds) ? refunds : [];
  }

  function getLaborEntries() {
    const entries = readStorage(STORAGE_KEYS.labor, []);
    return Array.isArray(entries) ? entries : [];
  }

  function getPhysicalCounts() {
    const counts = readStorage(STORAGE_KEYS.physicalCounts, []);
    return Array.isArray(counts) ? counts : [];
  }

  function getAuditEvents() {
    return readStorage(STORAGE_KEYS.audit, []);
  }

  function getVendors() {
    const vendors = readStorage(STORAGE_KEYS.vendors, []);
    return Array.isArray(vendors) ? vendors : [];
  }

  function getPurchaseOrders() {
    const orders = readStorage(STORAGE_KEYS.purchaseOrders, []);
    return Array.isArray(orders) ? orders : [];
  }

  function getGoodsReceivedNotes() {
    const notes = readStorage(STORAGE_KEYS.goodsReceivedNotes, []);
    return Array.isArray(notes) ? notes : [];
  }

  function getCashClosings() {
    const closings = readStorage(STORAGE_KEYS.cashClosings, []);
    return Array.isArray(closings) ? closings : [];
  }

  function saveCashClosing(payload) {
    if (state.role !== 'admin' && state.role !== 'manager') return null;
    const closing = {
      id: createRecordId('cash'),
      closingDate: payload.closingDate,
      staffId: String(payload.staffId || state.staffId || '').trim(),
      openingCash: Number(payload.openingCash || 0),
      cashSales: Number(payload.cashSales || 0),
      refunds: Number(payload.refunds || 0),
      expenses: Number(payload.expenses || 0),
      expectedClosingCash: Number(payload.expectedClosingCash || 0),
      actualClosingCash: Number(payload.actualClosingCash || 0),
      variance: Number(payload.variance || 0),
      recordedBy: state.staffId,
      recordedAt: new Date().toISOString()
    };
    const closings = getCashClosings();
    closings.unshift(closing);
    writeStorage(STORAGE_KEYS.cashClosings, closings);
    return closing;
  }

  function getStockLedger() {
    const storedLedger = readStorage(STORAGE_KEYS.stockLedger, null);
    if (Array.isArray(storedLedger) && storedLedger.length) return storedLedger;

    const timestamp = new Date().toISOString();
    const openingEntries = getInventory()
      .filter(item => Number(item.qty || 0) !== 0)
      .map(item => {
        const balanceAfter = Number(item.qty || 0);
        return {
          id: createRecordId('ledger'),
          timestamp,
          inventoryId: item.id,
          type: 'OPENING_BALANCE',
          refNumber: 'LEGACY-STOCK-MIGRATION',
          qtyChange: balanceAfter,
          balanceBefore: 0,
          balanceAfter,
          performedBy: 'SYSTEM',
          note: 'Opening balance migrated from inventory before stock ledger tracking.'
        };
      });

    if (openingEntries.length || storedLedger === null) {
      writeStorage(STORAGE_KEYS.stockLedger, openingEntries);
    }
    return openingEntries;
  }

  function createRecordId(prefix) {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function appendStockLedgerEntries(ledger, movements) {
    const timestamp = new Date().toISOString();
    const entries = movements
      .filter(movement => Number.isFinite(Number(movement.qtyChange)) && Number(movement.qtyChange) !== 0)
      .map(movement => ({
        id: createRecordId('ledger'),
        timestamp,
        inventoryId: movement.inventoryId,
        type: movement.type,
        refNumber: movement.refNumber,
        qtyChange: Number(Number(movement.qtyChange).toFixed(6)),
        balanceBefore: Number(Number(movement.balanceBefore).toFixed(6)),
        balanceAfter: Number(Number(movement.balanceAfter).toFixed(6)),
        performedBy: movement.performedBy || state.staffId || 'unknown',
        note: movement.note || ''
      }));
    return [...ledger, ...entries];
  }

  function createDocumentNumber(prefix, records, property) {
    const datePart = getLocalDateKey().replace(/-/g, '');
    const pattern = new RegExp(`^${prefix}-${datePart}-(\\d+)$`);
    const highestNumber = records.reduce((highest, record) => {
      const match = String(record[property] || '').match(pattern);
      return match ? Math.max(highest, Number(match[1])) : highest;
    }, 0);
    return `${prefix}-${datePart}-${String(highestNumber + 1).padStart(3, '0')}`;
  }

  function recordAuditEvent(action, items, order = null, details = null) {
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
        name: item.name || item.itemName || '',
        variant: item.variant || '',
        qty: Number(item.qty ?? item.acceptedQty ?? item.orderedQty ?? 0),
        price: Number(item.price ?? item.unitCost ?? 0),
        ...(item.inventoryId ? { inventoryId: item.inventoryId } : {}),
        ...(item.unit ? { unit: item.unit } : {}),
        ...(item.orderedQty !== undefined ? { orderedQty: Number(item.orderedQty || 0) } : {}),
        ...(item.acceptedQty !== undefined ? { acceptedQty: Number(item.acceptedQty || 0) } : {}),
        ...(item.rejectedQty !== undefined ? { rejectedQty: Number(item.rejectedQty || 0) } : {}),
        ...(item.rejectionReason ? { rejectionReason: item.rejectionReason } : {})
      })),
      ...(details && typeof details === 'object' ? { details: { ...details } } : {})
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
    role: null, // 'admin' | 'sales' | 'manager'
    isTestMode: false,
    activePortalTab: 'pos',
    posCategory: 'All',
    posSearch: '',
    orderType: 'Dine-In',
    paymentMethod: 'Cash',
    cart: [],
    invSearch: '',
    invCategory: 'All',
    invLowOnly: false,
    inventorySubtab: 'stock',
    stockLedgerFilterInventoryId: '',
    ordersSearch: '',
    menuSearch: '',
    menuCategory: 'All',
    dailyReportMode: 'today',
    dailyRangeStart: '',
    dailyRangeEnd: '',
    pendingManagementAction: null,
    editingVendorId: null,
    editingPurchaseOrderId: null,
    submittingGrn: false,
    activeGrnPurchaseOrderId: null,
    adjustingGrnId: null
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
    if (staffId === DEFAULT_TEST.id && password === DEFAULT_TEST.pass) {
      return { staffId: DEFAULT_TEST.id, role: 'admin', isTest: true };
    }
    const accounts = getAccountsConfig();
    const passHash = hashPass(password);
    if (staffId === accounts.admin.id && passHash === accounts.admin.passHash) {
      return { staffId: accounts.admin.id, role: 'admin', isTest: false };
    }
    const salesUser = accounts.salesUsers.find(
      u => u.active !== false && u.id === staffId && u.passHash === passHash
    );
    if (salesUser) {
      return { staffId: salesUser.id, role: 'sales', isTest: false };
    }
    const managerUser = accounts.managerUsers.find(
      u => u.active !== false && u.id === staffId && u.passHash === passHash
    );
    if (managerUser) {
      return { staffId: managerUser.id, role: 'manager', isTest: false };
    }
    return null;
  }

  function applyRolePermissions() {
    const isAdmin = state.role === 'admin';
    const isSales = state.role === 'sales';
    const isManager = state.role === 'manager';
    document.querySelectorAll('[data-admin-only="true"]').forEach(el => {
      el.classList.toggle('hidden', !isAdmin);
    });
    document.querySelectorAll('[data-sales-only="true"]').forEach(el => {
      el.classList.toggle('hidden', !isAdmin && !isSales);
    });
    document.querySelectorAll('[data-manager-only="true"]').forEach(el => {
      el.classList.toggle('hidden', !isManager);
    });
    document.querySelectorAll('[data-sales-role-only="true"]').forEach(el => {
      el.classList.toggle('hidden', !isSales);
    });
    document.querySelectorAll('[data-procurement-access="true"]').forEach(el => {
      el.classList.toggle('hidden', !isAdmin && !isManager && !isSales);
    });
    document.querySelectorAll('[data-admin-or-sales="true"]').forEach(el => {
      el.classList.toggle('hidden', isManager);
    });
    document.querySelectorAll('[data-essential-reports-only="true"]').forEach(el => {
      el.classList.toggle('hidden', !isAdmin && !isManager);
    });
    document.getElementById('createPurchaseOrderBtn').textContent = isSales
      ? 'Request Purchase Order'
      : 'Create Purchase Order';
    document.getElementById('reorderLowStockBtn').textContent = isSales
      ? 'Request Reorder'
      : 'Reorder Low & Negative Stock';
    const deletedStatusOption = document.querySelector('#poStatusFilter option[value="deleted"]');
    deletedStatusOption.hidden = !isAdmin;
    if (!isAdmin && document.getElementById('poStatusFilter').value === 'deleted') {
      document.getElementById('poStatusFilter').value = 'all';
    }
    const roleLabel = isAdmin ? (state.isTestMode ? 'Test Admin' : 'Admin') : isManager ? 'Manager' : 'Sales';
    document.getElementById('activeStaffName').textContent = `${state.staffId} (${roleLabel})`;
    document.getElementById('testSandboxControls')?.classList.toggle('hidden', !state.isTestMode);
    if (isManager) {
      switchPortalTab('inventory');
    } else if (!isAdmin) {
      switchPortalTab('pos');
    }
  }

  function seedTestSandboxData(forceReset = false) {
    if (!state.isTestMode) return;
    if (!forceReset && localStorage.getItem(resolveStorageKey(STORAGE_KEYS.orders)) !== null) {
      return;
    }

    const testKeys = [
      STORAGE_KEYS.menu, STORAGE_KEYS.inventory, STORAGE_KEYS.orders,
      STORAGE_KEYS.refunds, STORAGE_KEYS.labor, STORAGE_KEYS.physicalCounts,
      STORAGE_KEYS.audit, STORAGE_KEYS.vendors, STORAGE_KEYS.purchaseOrders,
      STORAGE_KEYS.goodsReceivedNotes, STORAGE_KEYS.stockLedger,
      STORAGE_KEYS.cashClosings
    ];
    if (forceReset) {
      testKeys.forEach(k => localStorage.removeItem(resolveStorageKey(k)));
    }

    // 1. Seed inventory
    const testInventory = cloneMenuData(DEFAULT_INVENTORY);
    writeStorage(STORAGE_KEYS.inventory, testInventory);

    // 2. Seed menu with mapped recipes on popular dishes (leaving a couple unmapped to demonstrate flagging)
    const testMenu = cloneMenuData(DEFAULT_POS_MENU);
    const recipePresets = {
      'Thai Thick Soup (1:1)': [{ inventoryId: 'inv-4', quantity: 0.14 }, { inventoryId: 'inv-6', quantity: 0.015 }],
      'Thai Thick Soup (1:3)': [{ inventoryId: 'inv-4', quantity: 0.42 }, { inventoryId: 'inv-6', quantity: 0.045 }],
      'Thai Clear Soup (1:1)': [{ inventoryId: 'inv-4', quantity: 0.12 }, { inventoryId: 'inv-6', quantity: 0.01 }],
      'Thai Clear Soup (1:3)': [{ inventoryId: 'inv-4', quantity: 0.36 }, { inventoryId: 'inv-6', quantity: 0.03 }],
      'Fried Rice (1:1)': [{ inventoryId: 'inv-1', quantity: 0.22 }, { inventoryId: 'inv-4', quantity: 0.08 }],
      'Fried Rice (1:3)': [{ inventoryId: 'inv-1', quantity: 0.65 }, { inventoryId: 'inv-4', quantity: 0.24 }],
      'Kabuli Polow Special Dish': [{ inventoryId: 'inv-1', quantity: 0.32 }, { inventoryId: 'inv-4', quantity: 0.25 }, { inventoryId: 'inv-7', quantity: 0.05 }, { inventoryId: 'inv-6', quantity: 0.02 }],
      'Hyderabadi Dum Biryani - Chicken': [{ inventoryId: 'inv-1', quantity: 0.3 }, { inventoryId: 'inv-4', quantity: 0.28 }, { inventoryId: 'inv-6', quantity: 0.02 }],
      'Butter Chicken Masala': [{ inventoryId: 'inv-4', quantity: 0.25 }, { inventoryId: 'inv-6', quantity: 0.02 }],
      'Beef Korai': [{ inventoryId: 'inv-3', quantity: 0.28 }, { inventoryId: 'inv-6', quantity: 0.025 }],
      'Hash Bhuna (200 gm)': [{ inventoryId: 'inv-2', quantity: 0.22 }, { inventoryId: 'inv-6', quantity: 0.02 }],
      'Garlic Naan': [{ inventoryId: 'inv-1', quantity: 0.12 }]
    };

    const itemsByName = new Map();
    let idCounter = 1;
    testMenu.forEach(cat => {
      (cat.subCategories || []).forEach(sub => {
        (sub.items || []).forEach(item => {
          item.id = `menu-test-${idCounter++}`;
          if (recipePresets[item.name]) {
            item.recipe = recipePresets[item.name];
            item.recipeLocked = true;
          } else {
            item.recipe = [];
            item.recipeLocked = false;
          }
          itemsByName.set(item.name, item);
        });
      });
    });
    writeStorage(STORAGE_KEYS.menu, testMenu);
    posMenuData = testMenu;

    // 3. Seed vendor, GRN, physical count, wastage, orders, refunds, labor across last 14 days
    const now = new Date();
    const daysAgoIso = (daysAgo, hour, minute = 15) => {
      const dt = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo, hour, minute, 0);
      return dt.toISOString();
    };
    const daysAgoDateKey = daysAgo => {
      const dt = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo, 12, 0, 0);
      return getLocalDateKey(dt);
    };

    const testVendor = { id: 'vendor-test-1', name: 'Dhaka Prime Meats & Agro', contact: 'Karim Uddin', phone: '+880 1711-223344', category: 'Meat & Poultry', notes: 'Primary test supplier' };
    writeStorage(STORAGE_KEYS.vendors, [testVendor]);
    writeStorage(STORAGE_KEYS.purchaseOrders, []);
    writeStorage(STORAGE_KEYS.goodsReceivedNotes, [{
      id: 'grn-test-1',
      grnNumber: 'GRN-TEST-001',
      poId: null,
      vendorId: testVendor.id,
      items: [
        { inventoryId: 'inv-4', itemName: 'Chicken (Whole / Cuts)', unit: 'kg', orderedQty: 25, acceptedQty: 24, rejectedQty: 1, rejectionReason: 'Damaged pack', unitCost: 340 }
      ],
      invoiceRef: 'INV-8821',
      receivedBy: 'rihla-test',
      receivedAt: daysAgoIso(10, 10, 0),
      notes: 'Scheduled kitchen restock',
      receivedByRole: 'admin'
    }]);

    const customers = [
      { name: 'Arif Rahman', phone: '01711-550011', member: 'RHL-M01' },
      { name: 'Nusrat Jahan', phone: '01819-440022', member: 'RHL-M02' },
      { name: 'Tanvir Ahmed', phone: '01911-330033', member: '' },
      { name: 'Sadia Islam', phone: '01612-220044', member: 'RHL-M04' },
      { name: 'Mahmud Hasan', phone: '01552-110055', member: '' },
      { name: 'Farhana Kabir', phone: '01755-660066', member: 'RHL-M06' }
    ];
    const channels = ['Dine-In', 'Dine-In', 'Takeaway', 'Delivery', 'Third-Party'];
    const payMethods = ['Cash', 'Card', 'bKash / Nagad'];
    const cashiers = ['rihla-sales', 'rihla-sales-2', 'rihla-test'];
    const sampleDishes = [
      'Kabuli Polow Special Dish', 'Thai Thick Soup (1:1)', 'Thai Thick Soup (1:3)',
      'Fried Rice (1:1)', 'Fried Rice (1:3)', 'Hyderabadi Dum Biryani - Chicken',
      'Butter Chicken Masala', 'Beef Korai', 'Garlic Naan', 'Buffalo Wings (6 Pcs)'
    ];

    const orders = [];
    const ledgerEntries = testInventory.map(item => ({
      id: createRecordId('ledger'),
      timestamp: daysAgoIso(14, 9, 0),
      inventoryId: item.id,
      type: 'OPENING_BALANCE',
      refNumber: 'OPENING-TEST',
      qtyChange: item.qty,
      balanceBefore: 0,
      balanceAfter: item.qty,
      performedBy: 'SYSTEM',
      note: 'Opening balance for test sandbox'
    }));

    const invBal = new Map(testInventory.map(i => [i.id, Number(i.qty)]));
    let orderSeq = 1001;
    for (let d = 13; d >= 0; d--) {
      const dailyCount = d === 0 ? 5 : d <= 2 ? 5 : (d % 3 === 0 ? 5 : 3);
      for (let k = 0; k < dailyCount; k++) {
        const hour = [13, 14, 19, 20, 21][k % 5];
        const cust = customers[(d + k) % customers.length];
        const isRepeat = d < 8 && k % 2 === 0;
        const dish1 = itemsByName.get(sampleDishes[(d + k) % sampleDishes.length]);
        const dish2 = itemsByName.get(sampleDishes[(d + k + 3) % sampleDishes.length]);
        const chosen = [
          { menuItemId: dish1.id, name: dish1.name, variant: '', price: Number(dish1.price), qty: (k % 2) + 1 },
          { menuItemId: dish2.id, name: dish2.name, variant: '', price: Number(dish2.price), qty: 1 }
        ];
        const subtotal = chosen.reduce((s, i) => s + i.price * i.qty, 0);
        const discountPct = (d === 1 && k === 1) || (d === 4 && k === 0) ? 20 : (k === 2 ? 5 : 0);
        const discountAmount = Math.round(subtotal * (discountPct / 100));
        const total = subtotal - discountAmount;
        const orderId = `RHL-${orderSeq++}`;
        const createdAt = daysAgoIso(d, hour, 10 + k * 9);
        const soldBy = cashiers[(d + k) % cashiers.length];
        const channel = channels[(d + k) % channels.length];

        const dedMap = new Map();
        chosen.forEach(line => {
          const menuObj = itemsByName.get(line.name);
          (menuObj?.recipe || []).forEach(ing => {
            dedMap.set(ing.inventoryId, (dedMap.get(ing.inventoryId) || 0) + ing.quantity * line.qty);
          });
        });
        const deductions = Array.from(dedMap, ([inventoryId, quantity]) => ({ inventoryId, quantity }));
        deductions.forEach(ded => {
          const before = invBal.get(ded.inventoryId) || 0;
          const after = Number((before - ded.quantity).toFixed(4));
          invBal.set(ded.inventoryId, after);
          ledgerEntries.push({
            id: createRecordId('ledger'),
            timestamp: createdAt,
            inventoryId: ded.inventoryId,
            type: 'SALE_DEDUCTION',
            refNumber: orderId,
            qtyChange: -ded.quantity,
            balanceBefore: before,
            balanceAfter: after,
            performedBy: soldBy,
            note: `Recipe deduction for ${orderId}`
          });
        });

        orders.unshift({
          id: orderId,
          createdAt,
          soldBy,
          soldByRole: soldBy === 'rihla-test' ? 'admin' : 'sales',
          orderType: channel,
          tableRef: channel === 'Dine-In' ? `Table ${(k % 6) + 1}` : '',
          customerName: isRepeat || k % 2 === 0 ? cust.name : `Walk-in ${d}-${k}`,
          customerPhone: isRepeat || k % 2 === 0 ? cust.phone : `01700-90${d}${k}0`,
          membershipNo: cust.member,
          guests: channel === 'Dine-In' ? (k % 3) + 2 : 1,
          paymentMethod: payMethods[(d + k) % payMethods.length],
          items: chosen,
          inventoryDeductions: deductions,
          subtotal,
          discountPct,
          discountAmount,
          taxAmount: 0,
          total
        });
      }
    }

    // Seed wastage & physical count variance for Inventory Variance & Wastage report
    const chBefore = invBal.get('inv-4') || 10;
    const chAfterWaste = Number((chBefore - 1.2).toFixed(4));
    invBal.set('inv-4', chAfterWaste);
    ledgerEntries.push({
      id: createRecordId('ledger'),
      timestamp: daysAgoIso(2, 22, 30),
      inventoryId: 'inv-4',
      type: 'WASTAGE_ADJUSTMENT',
      refNumber: 'WASTE-TEST-1',
      qtyChange: -1.2,
      balanceBefore: chBefore,
      balanceAfter: chAfterWaste,
      performedBy: 'rihla-test',
      note: 'Prep trimming & spoilage'
    });

    const riceBefore = invBal.get('inv-1') || 20;
    const riceAfterCount = Number((riceBefore - 0.8).toFixed(4));
    invBal.set('inv-1', riceAfterCount);
    ledgerEntries.push({
      id: createRecordId('ledger'),
      timestamp: daysAgoIso(1, 23, 0),
      inventoryId: 'inv-1',
      type: 'PHYSICAL_COUNT',
      refNumber: 'CNT-TEST-001',
      qtyChange: -0.8,
      balanceBefore: riceBefore,
      balanceAfter: riceAfterCount,
      performedBy: 'rihla-test',
      note: 'Nightly physical stock count variance'
    });
    writeStorage(STORAGE_KEYS.physicalCounts, [{
      id: 'cnt-test-1',
      countNumber: 'CNT-TEST-001',
      countedBy: 'rihla-test',
      countedAt: daysAgoIso(1, 23, 0),
      notes: 'Weekly physical count check',
      items: [{
        inventoryId: 'inv-1',
        itemName: 'Basmati Rice',
        unit: 'kg',
        systemQty: riceBefore,
        countedQty: riceAfterCount,
        varianceQty: -0.8,
        unitCost: 165
      }]
    }]);

    // Sync final inventory balances
    const finalInv = testInventory.map(item => ({
      ...item,
      qty: invBal.get(item.id) ?? item.qty
    }));
    writeStorage(STORAGE_KEYS.inventory, finalInv);
    writeStorage(STORAGE_KEYS.stockLedger, ledgerEntries);

    // Seed 14 days of Labor Cost entries for Prime Cost Trend
    const laborEntries = [];
    for (let d = 13; d >= 0; d--) {
      laborEntries.push({
        id: `labor-test-${d}`,
        shiftDate: daysAgoDateKey(d),
        department: 'All Staff',
        staffCount: 6,
        laborCost: d === 0 || d === 3 ? 2100 : 1450,
        notes: 'Daily kitchen & floor shift payroll',
        recordedBy: 'rihla-test',
        createdAt: daysAgoIso(d, 22, 0)
      });
    }
    writeStorage(STORAGE_KEYS.labor, laborEntries);

    // Seed 2 refunds + 2 void audit events
    const refOrder = orders[2];
    const refunds = refOrder ? [{
      id: 'ref-test-1',
      orderId: refOrder.id,
      refundType: 'partial',
      amount: 140,
      paymentMethod: refOrder.paymentMethod,
      reason: 'Soup replaced / courtesy adjustment',
      soldBy: refOrder.soldBy,
      refundedBy: 'rihla-test',
      refundedAt: daysAgoIso(0, 15, 0)
    }] : [];
    if (refOrder) {
      refOrder.refundedAmount = 140;
      refOrder.status = 'partially_refunded';
    }
    writeStorage(STORAGE_KEYS.orders, orders);
    writeStorage(STORAGE_KEYS.refunds, refunds);

    writeStorage(STORAGE_KEYS.audit, [
      {
        id: 'ACT-TEST-1',
        occurredAt: daysAgoIso(0, 14, 45),
        staffId: 'rihla-sales',
        role: 'sales',
        action: 'order-voided',
        orderId: 'RHL-998',
        total: 640,
        items: [{ name: 'Beef Korai', qty: 2, price: 240 }, { name: 'Garlic Naan', qty: 2, price: 60 }]
      },
      {
        id: 'ACT-TEST-2',
        occurredAt: daysAgoIso(2, 20, 15),
        staffId: 'rihla-sales-2',
        role: 'sales',
        action: 'order-voided',
        orderId: 'RHL-995',
        total: 320,
        items: [{ name: 'Thai Thick Soup (1:3)', qty: 1, price: 320 }]
      }
    ]);
  }

  function unlockApp(staffId, role, isTest = false) {
    state.staffId = staffId;
    state.role = role;
    state.isTestMode = Boolean(isTest);
    sessionStorage.setItem(STORAGE_KEYS.session, JSON.stringify({ staffId, role, isTest: state.isTestMode }));
    if (state.isTestMode) seedTestSandboxData(false);
    loadSessionMenuData();
    loginScreen.classList.add('hidden');
    posApp.classList.remove('hidden');
    initWorkspace();
    applyRolePermissions();
  }

  function lockApp() {
    state.staffId = null;
    state.role = null;
    state.isTestMode = false;
    state.cart = [];
    state.pendingManagementAction = null;
    document.getElementById('managementApprovalForm').reset();
    document.getElementById('managementApprovalModal').classList.add('hidden');
    document.getElementById('testSandboxControls')?.classList.add('hidden');
    sessionStorage.removeItem(STORAGE_KEYS.session);
    loadSessionMenuData();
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
      unlockApp(authResult.staffId, authResult.role, authResult.isTest);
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
    const stockMovements = [];
    const updatedInventory = inventory.map(item => {
      const quantity = deductionsById.get(item.id);
      if (quantity === undefined) return item;
      const balanceBefore = Number(item.qty);
      const balanceAfter = Number((balanceBefore - quantity).toFixed(6));
      stockMovements.push({
        inventoryId: item.id,
        type: 'SALE_DEDUCTION',
        qtyChange: -quantity,
        balanceBefore,
        balanceAfter
      });
      return { ...item, qty: balanceAfter };
    });
    return { deductions, missingRecipes: Array.from(missingRecipes), updatedInventory, stockMovements };
  }

  function prepareOrderInventoryRestore(order) {
    const deductions = Array.isArray(order.inventoryDeductions) ? order.inventoryDeductions : [];
    const inventory = getInventory().map(item => ({ ...item }));
    const missingIngredients = [];
    const stockMovements = [];
    deductions.forEach(deduction => {
      const item = inventory.find(entry => entry.id === deduction.inventoryId);
      const quantity = Number(deduction.quantity);
      if (!item || !Number.isFinite(Number(item.qty)) || !Number.isFinite(quantity) || quantity <= 0) {
        missingIngredients.push(deduction.inventoryId || 'unknown');
        return;
      }
      const balanceBefore = Number(item.qty);
      const balanceAfter = Number((balanceBefore + quantity).toFixed(6));
      item.qty = balanceAfter;
      stockMovements.push({
        inventoryId: item.id,
        type: 'ORDER_VOID_RESTORE',
        refNumber: order.id,
        qtyChange: quantity,
        balanceBefore,
        balanceAfter,
        note: `Recipe ingredients restored for voided order ${order.id}.`
      });
    });
    return { inventory, missingIngredients, stockMovements };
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
    const restore = prepareOrderInventoryRestore(order);
    const ledger = appendStockLedgerEntries(getStockLedger(), restore.stockMovements);
    const updates = {
      [STORAGE_KEYS.orders]: orders.filter(item => item.id !== orderId)
    };
    if (restore.stockMovements.length) {
      updates[STORAGE_KEYS.inventory] = restore.inventory;
      updates[STORAGE_KEYS.stockLedger] = ledger;
    }
    const saved = commitStorageUpdates(updates, {
      action: 'order-voided',
      items: order.items || [],
      order
    }, 'The void and stock restoration could not be saved.');
    if (!saved) return;
    renderDailyReport();
    if (state.role === 'admin') {
      renderOrders();
      renderInventory();
      renderStockLedger();
    }
    const hadInventoryDeductions = Array.isArray(order.inventoryDeductions) && order.inventoryDeductions.length > 0;
    showToast(restore.missingIngredients.length
      ? `Order ${orderId} voided; could not restock missing ingredients: ${restore.missingIngredients.join(', ')}.`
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
    if (action.type === 'submit-grn') {
      submitGoodsReceivedNote(action.payload, true);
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
        : action.type === 'submit-grn'
          ? `Enter the management password to submit ${action.payload.poId ? 'this goods received note' : 'this direct purchase GRN'} and update inventory.`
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
    if (Number(item.qty) < 0) return { label: 'Negative Stock', cls: 'bg-red-500/20 text-red-200 border-red-500/50' };
    if (Number(item.qty) === 0) return { label: 'Out of Stock', cls: 'bg-red-500/15 text-red-300 border-red-500/30' };
    if (item.qty <= item.min) return { label: 'Low Stock', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/30' };
    return { label: 'In Stock', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' };
  }

  function renderInventory() {
    if (state.role !== 'admin') return;
    const items = getInventory();
    const lowCount = items.filter(i => i.qty > 0 && i.qty <= i.min).length;
    const outCount = items.filter(i => Number(i.qty) === 0).length;
    const negativeCount = items.filter(i => Number(i.qty) < 0).length;
    const alertTotal = lowCount + outCount + negativeCount;
    const stockValue = items.reduce((sum, i) => sum + (Number(i.qty) * Number(i.cost || 0)), 0);

    document.getElementById('invStatTotal').textContent = String(items.length);
    document.getElementById('invStatLow').textContent = String(lowCount);
    document.getElementById('invStatOut').textContent = String(outCount);
    document.getElementById('invStatNegative').textContent = String(negativeCount);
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
      const quantity = Number(item.qty || 0);
      const stockDisplay = quantity < 0
        ? `<span class="inline-flex rounded-lg border border-red-500/50 bg-red-500/15 px-2.5 py-1 font-bold text-red-200">NEGATIVE STOCK: ${quantity} ${escapeHtml(item.unit)}</span>`
        : `<span class="font-semibold ${quantity <= item.min ? 'text-amber-300' : 'text-white'}">${quantity} ${escapeHtml(item.unit)}</span>`;
      return `
        <tr class="hover:bg-white/[0.02]">
          <td class="py-3.5 px-4 font-medium text-white">${escapeHtml(item.name)}</td>
          <td class="py-3.5 px-4 text-neutral-400 text-xs">${escapeHtml(item.category)}</td>
          <td class="py-3.5 px-4">${stockDisplay}</td>
          <td class="py-3.5 px-4 text-neutral-400 text-xs">${Number(item.min || 0)} ${escapeHtml(item.unit)}</td>
          <td class="py-3.5 px-4 text-neutral-300 text-xs">${formatMoney(Number(item.lastUnitCost ?? item.cost ?? 0))}<span class="block text-[10px] text-neutral-500">Avg: ${formatMoney(Number(item.cost || 0))}</span></td>
          <td class="py-3.5 px-4"><span class="inline-block px-2.5 py-0.5 rounded-full text-[11px] border ${status.cls}">${status.label}</span></td>
          <td class="py-3.5 px-4 text-right whitespace-nowrap">
            <button type="button" class="inv-view-ledger-btn text-xs text-blue-300 hover:underline mr-2" data-id="${escapeHtml(item.id)}">View Ledger</button>
            <button type="button" class="inv-adjust-stock-btn text-xs text-amber-300 hover:underline mr-2" data-id="${escapeHtml(item.id)}">Adjust Stock</button>
            <button type="button" class="inv-edit-btn text-xs text-gold-400 hover:underline mr-2" data-id="${escapeHtml(item.id)}">Edit</button>
            <button type="button" class="inv-del-btn text-xs text-red-400 hover:underline" data-id="${escapeHtml(item.id)}">Delete</button>
          </td>
        </tr>
      `;
    }).join('');
  }

  function renderStockLedger() {
    if (state.role !== 'admin') return;
    const items = getInventory();
    const filter = document.getElementById('stockLedgerItemFilter');
    const selectedFilter = state.stockLedgerFilterInventoryId;
    filter.innerHTML = `<option value="">All items</option>${items.map(item =>
      `<option value="${escapeHtml(item.id)}">${escapeHtml(item.name)}</option>`
    ).join('')}`;
    filter.value = items.some(item => item.id === selectedFilter) ? selectedFilter : '';
    state.stockLedgerFilterInventoryId = filter.value;

    const inventoryById = new Map(items.map(item => [item.id, item]));
    const ledger = getStockLedger()
      .filter(entry => !filter.value || entry.inventoryId === filter.value)
      .sort((a, b) => String(b.timestamp || '').localeCompare(String(a.timestamp || '')));
    const tbody = document.getElementById('stockLedgerTableBody');
    tbody.innerHTML = ledger.length ? ledger.map(entry => {
      const item = inventoryById.get(entry.inventoryId);
      const unit = item?.unit || '';
      const negative = Number(entry.balanceAfter) < 0;
      const change = Number(entry.qtyChange || 0);
      return `
        <tr class="hover:bg-white/[0.02]">
          <td class="py-3 px-4 text-xs text-neutral-400 whitespace-nowrap">${entry.timestamp ? escapeHtml(new Date(entry.timestamp).toLocaleString()) : '—'}</td>
          <td class="py-3 px-4 text-xs text-white">${escapeHtml(item?.name || entry.inventoryId)}<span class="block text-[10px] text-neutral-500">${escapeHtml(unit)}</span></td>
          <td class="py-3 px-4 text-[10px] font-semibold text-neutral-300">${escapeHtml(entry.type || '')}</td>
          <td class="py-3 px-4 text-xs text-blue-300">${escapeHtml(entry.refNumber || '—')}</td>
          <td class="py-3 px-4 text-xs ${change < 0 ? 'text-red-300' : 'text-emerald-300'}">${change > 0 ? '+' : ''}${change} ${escapeHtml(unit)}</td>
          <td class="py-3 px-4 text-xs text-neutral-300">${Number(entry.balanceBefore || 0)} ${escapeHtml(unit)}</td>
          <td class="py-3 px-4 text-xs ${negative ? 'font-bold text-red-200' : 'text-neutral-300'}">${Number(entry.balanceAfter || 0)} ${escapeHtml(unit)}${negative ? '<span class="block text-[9px] uppercase tracking-wider">Negative balance</span>' : ''}</td>
          <td class="py-3 px-4 text-xs text-neutral-400">${escapeHtml(entry.performedBy || '—')}</td>
          <td class="py-3 px-4 text-xs text-neutral-400">${escapeHtml(entry.note || '—')}</td>
        </tr>
      `;
    }).join('') : `<tr><td colspan="9" class="py-8 text-center text-neutral-500 text-sm">No stock movements found.</td></tr>`;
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

  function getVendorName(vendorId) {
    return getVendors().find(vendor => vendor.id === vendorId)?.name || 'Unknown vendor';
  }

  function populateVendorSelect(select, selectedId = '') {
    const vendors = getVendors();
    select.innerHTML = `<option value="">Select vendor</option>${vendors.map(vendor =>
      `<option value="${escapeHtml(vendor.id)}">${escapeHtml(vendor.name)}</option>`
    ).join('')}`;
    if (selectedId && vendors.some(vendor => vendor.id === selectedId)) select.value = selectedId;
  }

  function renderVendors() {
    if (state.role !== 'admin') return;
    const tbody = document.getElementById('vendorsTableBody');
    const vendors = getVendors();
    tbody.innerHTML = vendors.length ? vendors.map(vendor => `
      <tr class="hover:bg-white/[0.02]">
        <td class="py-3 px-4 font-medium text-white">${escapeHtml(vendor.name || '')}</td>
        <td class="py-3 px-4 text-xs text-neutral-300">${escapeHtml(vendor.contact || '—')}</td>
        <td class="py-3 px-4 text-xs text-neutral-300">${escapeHtml(vendor.phone || '—')}</td>
        <td class="py-3 px-4 text-xs text-neutral-400">${escapeHtml(vendor.category || '—')}</td>
        <td class="py-3 px-4 text-right whitespace-nowrap">
          <button type="button" class="vendor-edit-btn text-xs text-gold-400 hover:underline mr-3" data-id="${escapeHtml(vendor.id)}">Edit</button>
          <button type="button" class="vendor-delete-btn text-xs text-red-400 hover:underline" data-id="${escapeHtml(vendor.id)}">Delete</button>
        </td>
      </tr>
    `).join('') : `<tr><td colspan="5" class="py-8 text-center text-neutral-500 text-sm">No vendors yet. Add a vendor before creating a purchase order or GRN.</td></tr>`;
  }

  function openVendorModal(vendor = null) {
    if (state.role !== 'admin') return;
    state.editingVendorId = vendor?.id || null;
    document.getElementById('vendorForm').reset();
    document.getElementById('vendorEditId').value = vendor?.id || '';
    document.getElementById('vendorName').value = vendor?.name || '';
    document.getElementById('vendorContact').value = vendor?.contact || '';
    document.getElementById('vendorPhone').value = vendor?.phone || '';
    document.getElementById('vendorCategory').value = vendor?.category || '';
    document.getElementById('vendorNotes').value = vendor?.notes || '';
    document.getElementById('vendorModalTitle').textContent = vendor ? 'Edit Vendor' : 'Add Vendor';
    document.getElementById('vendorModal').classList.remove('hidden');
    document.getElementById('vendorName').focus();
  }

  function saveVendor() {
    if (state.role !== 'admin') return;
    const name = document.getElementById('vendorName').value.trim();
    if (!name) {
      showToast('Enter a vendor name.');
      return;
    }
    const vendors = getVendors();
    const editId = document.getElementById('vendorEditId').value;
    const vendor = {
      id: editId || createRecordId('vendor'),
      name,
      contact: document.getElementById('vendorContact').value.trim(),
      phone: document.getElementById('vendorPhone').value.trim(),
      category: document.getElementById('vendorCategory').value.trim(),
      notes: document.getElementById('vendorNotes').value.trim()
    };
    const existingIndex = vendors.findIndex(item => item.id === editId);
    if (existingIndex >= 0) vendors[existingIndex] = vendor;
    else vendors.unshift(vendor);
    writeStorage(STORAGE_KEYS.vendors, vendors);
    document.getElementById('vendorModal').classList.add('hidden');
    renderVendors();
    showToast(editId ? 'Vendor updated.' : 'Vendor added.');
  }

  function vendorIsReferenced(vendorId) {
    return getPurchaseOrders().some(order => order.vendorId === vendorId)
      || getGoodsReceivedNotes().some(note => note.vendorId === vendorId);
  }

  function renderPurchaseOrderItems(items = []) {
    const inventory = getInventory();
    const container = document.getElementById('purchaseOrderItems');
    const rows = items.length ? items : [{ inventoryId: '', orderedQty: '', unitCost: '' }];
    container.innerHTML = rows.map(item => {
      const selectedItem = inventory.find(entry => entry.id === item.inventoryId);
      return `
        <div class="purchase-order-item-row grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_6rem_6rem_5rem_auto] items-center gap-2 rounded-xl border border-white/5 bg-dark-500/60 p-2">
          <select class="po-item-inventory px-3 py-2 rounded-lg text-xs [color-scheme:dark]" aria-label="Inventory item">
            <option value="">Select stock item</option>
            ${inventory.map(entry => `<option value="${escapeHtml(entry.id)}" ${entry.id === item.inventoryId ? 'selected' : ''}>${escapeHtml(entry.name)}</option>`).join('')}
          </select>
          <input class="po-item-qty px-2.5 py-2 rounded-lg text-xs" type="number" min="0.0001" step="any" value="${escapeHtml(item.orderedQty ?? '')}" placeholder="Qty" aria-label="Ordered quantity">
          <input class="po-item-cost px-2.5 py-2 rounded-lg text-xs" type="number" min="0" step="any" value="${escapeHtml(item.unitCost ?? (selectedItem?.lastUnitCost ?? selectedItem?.cost ?? ''))}" placeholder="Cost" aria-label="Unit cost">
          <span class="po-item-unit text-[11px] text-neutral-400">${escapeHtml(selectedItem?.unit || 'Unit')}</span>
          <button type="button" class="po-item-remove text-xs text-red-400 hover:underline" aria-label="Remove item">Remove</button>
        </div>
      `;
    }).join('');
  }

  function openPurchaseOrderModal(prefilledItems = [], purchaseOrder = null) {
    if (!['admin', 'manager', 'sales'].includes(state.role)) return;
    if (!getVendors().length) {
      showToast('Add a vendor before creating a purchase order.');
      if (state.role === 'admin') switchInventorySubtab('vendors');
      return;
    }
    if (purchaseOrder) {
      const requesterRole = purchaseOrder.createdRole || 'manager';
      const isOwner = purchaseOrder.createdBy === state.staffId;
      const editableStatus = ['draft', 'returned_to_requester'].includes(purchaseOrder.status);
      const canEdit = state.role === 'admin'
        ? purchaseOrder.status === 'draft' && requesterRole !== 'sales'
        : isOwner && editableStatus && requesterRole === state.role;
      if (!canEdit) {
        showToast('Only your own draft or returned purchase requests can be edited.');
        return;
      }
    }
    const form = document.getElementById('purchaseOrderForm');
    form.reset();
    state.editingPurchaseOrderId = purchaseOrder?.id || null;
    document.getElementById('purchaseOrderEditId').value = purchaseOrder?.id || '';
    populateVendorSelect(document.getElementById('purchaseOrderVendor'), purchaseOrder?.vendorId || '');
    document.getElementById('purchaseOrderExpectedDate').value = purchaseOrder?.expectedDate || '';
    document.getElementById('purchaseOrderNotes').value = purchaseOrder?.notes || '';
    document.getElementById('purchaseOrderModalTitle').textContent = purchaseOrder
      ? `Edit ${purchaseOrder.poNumber}`
      : state.role === 'sales' ? 'Request Purchase Order' : 'Create Purchase Order';
    document.getElementById('purchaseOrderFormHint').textContent = state.role === 'sales'
      ? 'Your request will go to a Manager first, then to Admin. Do not purchase until it is issued.'
      : state.role === 'manager'
        ? 'Submit this PO for Admin approval. Do not purchase until its status is Issued / Approved.'
        : purchaseOrder
          ? 'Draft POs can be changed. Issuing the PO records the admin approver.'
          : 'Save as a draft or issue now to approve and send this order.';
    renderPurchaseOrderItems(purchaseOrder?.items || prefilledItems);
    document.getElementById('purchaseOrderModal').classList.remove('hidden');
  }

  function collectPurchaseOrderItems(existingOrder = null) {
    const inventory = getInventory();
    const seenInventoryIds = new Set();
    const rows = Array.from(document.querySelectorAll('#purchaseOrderItems .purchase-order-item-row'));
    const items = [];
    for (const row of rows) {
      const inventoryId = row.querySelector('.po-item-inventory').value;
      const orderedQty = Number(row.querySelector('.po-item-qty').value);
      const unitCostValue = row.querySelector('.po-item-cost').value;
      const unitCost = Number(unitCostValue);
      if (!inventoryId && !row.querySelector('.po-item-qty').value && !unitCostValue) continue;
      const inventoryItem = inventory.find(item => item.id === inventoryId);
      if (!inventoryItem) {
        showToast('Choose a valid inventory item for every purchase order line.');
        return null;
      }
      if (seenInventoryIds.has(inventoryId)) {
        showToast('Each inventory item can appear only once in a purchase order.');
        return null;
      }
      if (!Number.isFinite(orderedQty) || orderedQty <= 0 || !unitCostValue.trim() || !Number.isFinite(unitCost) || unitCost < 0) {
        showToast('Enter a positive quantity and a valid non-negative unit cost for each PO item.');
        return null;
      }
      seenInventoryIds.add(inventoryId);
      const previousLine = existingOrder?.items?.find(item => item.inventoryId === inventoryId);
      items.push({
        inventoryId,
        itemName: inventoryItem.name,
        unit: inventoryItem.unit,
        orderedQty,
        unitCost,
        receivedQty: Number(previousLine?.receivedQty || 0)
      });
    }
    if (!items.length) {
      showToast('Add at least one item to the purchase order.');
      return null;
    }
    return items;
  }

  function savePurchaseOrder(mode) {
    if (!['admin', 'manager', 'sales'].includes(state.role)) return;
    const vendorId = document.getElementById('purchaseOrderVendor').value;
    if (!getVendors().some(vendor => vendor.id === vendorId)) {
      showToast('Select a valid vendor for this purchase order.');
      return;
    }
    const purchaseOrders = getPurchaseOrders();
    const editId = document.getElementById('purchaseOrderEditId').value;
    const existingOrder = purchaseOrders.find(order => order.id === editId);
    if (editId) {
      const requesterRole = existingOrder?.createdRole || 'manager';
      const editableStatus = ['draft', 'returned_to_requester'].includes(existingOrder?.status);
      const canEdit = existingOrder && (state.role === 'admin'
        ? existingOrder.status === 'draft' && requesterRole !== 'sales'
        : existingOrder.createdBy === state.staffId && editableStatus && requesterRole === state.role);
      if (!canEdit) {
        showToast('Only your own draft or returned purchase requests can be edited.');
        return;
      }
    }
    const items = collectPurchaseOrderItems(existingOrder);
    if (!items) return;

    const now = new Date().toISOString();
    const issueNow = state.role === 'admin' && mode === 'issue';
    const submitForApproval = ['manager', 'sales'].includes(state.role) && mode === 'submit';
    const nextStatus = issueNow
      ? 'issued'
      : submitForApproval && state.role === 'sales'
        ? 'pending_manager_approval'
        : submitForApproval ? 'pending_approval' : 'draft';
    const order = {
      id: existingOrder?.id || createRecordId('po'),
      poNumber: existingOrder?.poNumber || createDocumentNumber('PO', purchaseOrders, 'poNumber'),
      vendorId,
      status: nextStatus,
      items,
      expectedDate: document.getElementById('purchaseOrderExpectedDate').value,
      createdBy: existingOrder?.createdBy || state.staffId,
      createdRole: existingOrder?.createdRole || (existingOrder ? '' : state.role),
      createdAt: existingOrder?.createdAt || now,
      approvedBy: issueNow ? state.staffId : (existingOrder?.approvedBy || ''),
      approvedAt: issueNow ? now : (existingOrder?.approvedAt || ''),
      submittedBy: submitForApproval ? state.staffId : (existingOrder?.submittedBy || ''),
      submittedAt: submitForApproval ? now : (existingOrder?.submittedAt || ''),
      managerApprovedBy: submitForApproval && state.role === 'sales' ? '' : (existingOrder?.managerApprovedBy || ''),
      managerApprovedAt: submitForApproval && state.role === 'sales' ? '' : (existingOrder?.managerApprovedAt || ''),
      returnNote: submitForApproval || mode === 'draft' ? '' : (existingOrder?.returnNote || ''),
      returnedBy: submitForApproval || mode === 'draft' ? '' : (existingOrder?.returnedBy || ''),
      returnedByRole: submitForApproval || mode === 'draft' ? '' : (existingOrder?.returnedByRole || ''),
      returnedAt: submitForApproval || mode === 'draft' ? '' : (existingOrder?.returnedAt || ''),
      notes: document.getElementById('purchaseOrderNotes').value.trim()
    };
    const existingIndex = purchaseOrders.findIndex(item => item.id === order.id);
    if (existingIndex >= 0) purchaseOrders[existingIndex] = order;
    else purchaseOrders.unshift(order);
    const auditEvent = issueNow || submitForApproval ? {
      action: issueNow
        ? 'po-approved'
        : state.role === 'sales' ? 'po-submitted-for-manager-approval' : 'po-submitted-for-approval',
      items: items.map(item => ({
        name: item.itemName,
        unit: item.unit,
        qty: item.orderedQty,
        price: item.unitCost
      })),
      details: {
        documentNumber: order.poNumber,
        vendorName: getVendorName(vendorId),
        requestedBy: order.createdBy,
        requestedByRole: order.createdRole,
        notes: order.notes
      }
    } : null;
    if (!commitStorageUpdates({ [STORAGE_KEYS.purchaseOrders]: purchaseOrders }, auditEvent, 'The purchase order could not be saved.')) return;
    document.getElementById('purchaseOrderModal').classList.add('hidden');
    renderPurchaseOrders();
    showToast(issueNow
      ? `${order.poNumber} issued and approved.`
      : submitForApproval
        ? state.role === 'sales'
          ? `${order.poNumber} submitted for Manager approval.`
          : `${order.poNumber} submitted for Admin approval.`
        : `${order.poNumber} saved as draft.`);
  }

  function issuePurchaseOrder(orderId) {
    if (state.role !== 'admin') return;
    const orders = getPurchaseOrders();
    const order = orders.find(item => item.id === orderId);
    if (!order || !['draft', 'pending_approval'].includes(order.status)) {
      showToast('Only a draft or pending purchase order can be approved.');
      return;
    }
    if ((order.createdRole || '') === 'sales'
      && (order.status !== 'pending_approval' || !order.managerApprovedBy)) {
      showToast('Salesperson requests must be approved by a Manager before Admin approval.');
      return;
    }
    order.status = 'issued';
    order.approvedBy = state.staffId;
    order.approvedAt = new Date().toISOString();
    if (!commitStorageUpdates({ [STORAGE_KEYS.purchaseOrders]: orders }, {
      action: 'po-approved',
      items: order.items || [],
      details: {
        documentNumber: order.poNumber,
        vendorName: getVendorName(order.vendorId),
        requestedBy: order.createdBy,
        requestedByRole: order.createdRole || '',
        managerApprovedBy: order.managerApprovedBy || '',
        notes: order.notes || ''
      }
    }, 'The PO approval could not be recorded.')) return;
    renderPurchaseOrders();
    showToast(`${order.poNumber} issued and approved.`);
  }

  function submitPurchaseOrderForApproval(orderId) {
    if (!['manager', 'sales'].includes(state.role)) return;
    const orders = getPurchaseOrders();
    const order = orders.find(item => item.id === orderId);
    const requesterRole = order?.createdRole || (order?.createdBy === state.staffId ? state.role : '');
    if (!order || order.createdBy !== state.staffId || requesterRole !== state.role
      || !['draft', 'returned_to_requester'].includes(order.status)) {
      showToast('Only your own draft or returned purchase requests can be submitted.');
      return;
    }
    const isSalesRequest = state.role === 'sales';
    order.status = isSalesRequest ? 'pending_manager_approval' : 'pending_approval';
    order.submittedBy = state.staffId;
    order.submittedAt = new Date().toISOString();
    order.returnNote = '';
    order.returnedBy = '';
    order.returnedByRole = '';
    order.returnedAt = '';
    if (isSalesRequest) {
      order.managerApprovedBy = '';
      order.managerApprovedAt = '';
      order.approvedBy = '';
      order.approvedAt = '';
    }
    if (!commitStorageUpdates({ [STORAGE_KEYS.purchaseOrders]: orders }, {
      action: isSalesRequest ? 'po-submitted-for-manager-approval' : 'po-submitted-for-approval',
      items: order.items || [],
      details: {
        documentNumber: order.poNumber,
        vendorName: getVendorName(order.vendorId),
        requestedBy: order.createdBy,
        requestedByRole: requesterRole,
        notes: order.notes || ''
      }
    }, 'The PO submission could not be recorded.')) return;
    renderPurchaseOrders();
    showToast(`${order.poNumber} submitted for ${isSalesRequest ? 'Manager' : 'Admin'} approval.`);
  }

  function approveSalesPurchaseRequest(orderId) {
    if (state.role !== 'manager') return;
    const orders = getPurchaseOrders();
    const order = orders.find(item => item.id === orderId);
    if (!order || order.createdRole !== 'sales' || order.status !== 'pending_manager_approval') {
      showToast('Only Salesperson requests awaiting Manager review can be approved.');
      return;
    }
    const now = new Date().toISOString();
    order.status = 'pending_approval';
    order.managerApprovedBy = state.staffId;
    order.managerApprovedAt = now;
    if (!commitStorageUpdates({ [STORAGE_KEYS.purchaseOrders]: orders }, {
      action: 'po-manager-approved',
      items: order.items || [],
      details: {
        documentNumber: order.poNumber,
        vendorName: getVendorName(order.vendorId),
        requestedBy: order.createdBy,
        managerApprovedBy: state.staffId,
        notes: order.notes || ''
      }
    }, 'The Manager approval could not be recorded.')) return;
    renderPurchaseOrders();
    showToast(`${order.poNumber} approved for Admin review.`);
  }

  function openPurchaseOrderReturnModal(orderId) {
    const order = getPurchaseOrders().find(item => item.id === orderId);
    if (!order) return;
    const canReturn = (state.role === 'manager' && order.status === 'pending_manager_approval')
      || (state.role === 'admin' && order.status === 'pending_approval');
    if (!canReturn) {
      showToast('This purchase request cannot be returned at this stage.');
      return;
    }
    document.getElementById('poReturnForm').reset();
    document.getElementById('poReturnId').value = order.id;
    document.getElementById('poReturnModal').classList.remove('hidden');
    document.getElementById('poReturnNote').focus();
  }

  function returnPurchaseOrderToRequester(orderId, note) {
    const returnNote = String(note || '').trim();
    if (!returnNote) {
      showToast('A return note is required.');
      return;
    }
    const orders = getPurchaseOrders();
    const order = orders.find(item => item.id === orderId);
    const canReturn = (state.role === 'manager' && order?.status === 'pending_manager_approval')
      || (state.role === 'admin' && order?.status === 'pending_approval');
    if (!order || !canReturn) {
      showToast('This purchase request cannot be returned at this stage.');
      return;
    }
    const now = new Date().toISOString();
    order.status = 'returned_to_requester';
    order.returnNote = returnNote;
    order.returnedBy = state.staffId;
    order.returnedByRole = state.role;
    order.returnedAt = now;
    if (!commitStorageUpdates({ [STORAGE_KEYS.purchaseOrders]: orders }, {
      action: 'po-returned-to-requester',
      items: order.items || [],
      details: {
        documentNumber: order.poNumber,
        vendorName: getVendorName(order.vendorId),
        requestedBy: order.createdBy,
        returnedBy: state.staffId,
        returnedByRole: state.role,
        returnNote
      }
    }, 'The PO return could not be recorded.')) return;
    document.getElementById('poReturnModal').classList.add('hidden');
    renderPurchaseOrders();
    showToast(`${order.poNumber} returned to the requester.`);
  }

  function deletePurchaseOrder(orderId) {
    if (state.role !== 'admin') return;
    const orders = getPurchaseOrders();
    const order = orders.find(item => item.id === orderId);
    const deletableStatuses = ['draft', 'pending_manager_approval', 'pending_approval', 'returned_to_requester', 'rejected'];
    if (!order || !deletableStatuses.includes(order.status)
      || (order.items || []).some(item => Number(item.receivedQty || 0) > 0)) {
      showToast('Only an unreceived, active purchase request can be archived.');
      return;
    }
    if (!window.confirm(`Delete ${order.poNumber}? It will be hidden from requesters but retained in the audit history.`)) return;
    order.status = 'deleted';
    order.deletedBy = state.staffId;
    order.deletedAt = new Date().toISOString();
    if (!commitStorageUpdates({ [STORAGE_KEYS.purchaseOrders]: orders }, {
      action: 'po-deleted',
      items: order.items || [],
      details: {
        documentNumber: order.poNumber,
        vendorName: getVendorName(order.vendorId),
        requestedBy: order.createdBy,
        deletedBy: state.staffId,
        notes: order.notes || ''
      }
    }, 'The PO archive action could not be recorded.')) return;
    renderPurchaseOrders();
    showToast(`${order.poNumber} archived. Its audit history has been retained.`);
  }

  function cancelPurchaseOrder(orderId) {
    if (state.role !== 'admin') return;
    const orders = getPurchaseOrders();
    const order = orders.find(item => item.id === orderId);
    if (!order || !['draft', 'pending_manager_approval', 'pending_approval', 'returned_to_requester', 'issued', 'partially_received'].includes(order.status)) {
      showToast('This purchase order cannot be cancelled.');
      return;
    }
    if (!window.confirm(`Cancel ${order.poNumber}? Goods already received will remain in stock.`)) return;
    order.status = 'cancelled';
    order.cancelledBy = state.staffId;
    order.cancelledAt = new Date().toISOString();
    if (!commitStorageUpdates({ [STORAGE_KEYS.purchaseOrders]: orders }, {
      action: 'po-cancelled',
      items: order.items || [],
      details: {
        documentNumber: order.poNumber,
        vendorName: getVendorName(order.vendorId),
        notes: order.notes || ''
      }
    }, 'The PO cancellation could not be recorded.')) return;
    renderPurchaseOrders();
    showToast(`${order.poNumber} cancelled.`);
  }

  function renderPurchaseOrders() {
    if (!['admin', 'manager', 'sales'].includes(state.role)) return;
    const tbody = document.getElementById('purchaseOrdersTableBody');
    const statusFilter = document.getElementById('poStatusFilter').value;
    const orders = getPurchaseOrders()
      .filter(order => state.role === 'admin'
        || (state.role === 'manager' && order.status !== 'deleted')
        || (state.role === 'sales' && order.createdBy === state.staffId && order.status !== 'deleted'))
      .filter(order => statusFilter === 'all' || order.status === statusFilter)
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
    const statusLabels = {
      draft: 'Draft',
      pending_manager_approval: 'Pending Manager Approval',
      pending_approval: 'Pending Admin Approval',
      returned_to_requester: 'Returned to Requester',
      issued: 'Issued / Approved',
      partially_received: 'Partially Received',
      received: 'Received',
      rejected: 'Rejected',
      cancelled: 'Cancelled',
      deleted: 'Deleted / Archived'
    };
    const statusClasses = {
      draft: 'text-neutral-300 border-white/15',
      pending_manager_approval: 'text-cyan-300 border-cyan-500/30',
      pending_approval: 'text-amber-300 border-amber-500/30',
      returned_to_requester: 'text-orange-300 border-orange-500/30',
      issued: 'text-blue-300 border-blue-500/30',
      partially_received: 'text-amber-300 border-amber-500/30',
      received: 'text-emerald-300 border-emerald-500/30',
      rejected: 'text-red-300 border-red-500/30',
      cancelled: 'text-red-300 border-red-500/30',
      deleted: 'text-neutral-500 border-white/10'
    };
    tbody.innerHTML = orders.length ? orders.map(order => {
      const value = (order.items || []).reduce((sum, item) => sum + Number(item.orderedQty || 0) * Number(item.unitCost || 0), 0);
      let actions = '—';
      if (order.status === 'draft') {
        if (state.role === 'admin') {
          actions = order.createdRole === 'sales'
            ? `<button type="button" class="po-delete-btn text-xs text-red-400 hover:underline" data-id="${escapeHtml(order.id)}">Delete</button>`
            : `<button type="button" class="po-edit-btn text-xs text-gold-400 hover:underline mr-2" data-id="${escapeHtml(order.id)}">Edit</button><button type="button" class="po-issue-btn text-xs text-emerald-300 hover:underline mr-2" data-id="${escapeHtml(order.id)}">Issue</button><button type="button" class="po-cancel-btn text-xs text-red-400 hover:underline" data-id="${escapeHtml(order.id)}">Cancel</button>`;
        } else if (order.createdBy === state.staffId && (order.createdRole || state.role) === state.role) {
          const submitLabel = state.role === 'sales' ? 'Submit to Manager' : 'Submit to Admin';
          actions = `<button type="button" class="po-edit-btn text-xs text-gold-400 hover:underline mr-2" data-id="${escapeHtml(order.id)}">Edit</button><button type="button" class="po-submit-btn text-xs text-emerald-300 hover:underline" data-id="${escapeHtml(order.id)}">${submitLabel}</button>`;
        }
      } else if (order.status === 'returned_to_requester') {
        if (state.role !== 'admin' && order.createdBy === state.staffId && (order.createdRole || state.role) === state.role) {
          const submitLabel = state.role === 'sales' ? 'Resubmit to Manager' : 'Resubmit to Admin';
          actions = `<button type="button" class="po-edit-btn text-xs text-gold-400 hover:underline mr-2" data-id="${escapeHtml(order.id)}">Edit</button><button type="button" class="po-submit-btn text-xs text-emerald-300 hover:underline" data-id="${escapeHtml(order.id)}">${submitLabel}</button>`;
        } else if (state.role === 'admin') {
          actions = `<button type="button" class="po-delete-btn text-xs text-red-400 hover:underline" data-id="${escapeHtml(order.id)}">Delete</button>`;
        }
      } else if (order.status === 'pending_manager_approval') {
        if (state.role === 'manager') {
          actions = `<button type="button" class="po-manager-approve-btn text-xs text-emerald-300 hover:underline mr-2" data-id="${escapeHtml(order.id)}">Approve to Admin</button><button type="button" class="po-return-btn text-xs text-orange-300 hover:underline" data-id="${escapeHtml(order.id)}">Return</button>`;
        } else if (state.role === 'admin') {
          actions = `<button type="button" class="po-delete-btn text-xs text-red-400 hover:underline" data-id="${escapeHtml(order.id)}">Delete</button>`;
        }
      } else if (order.status === 'pending_approval' && state.role === 'admin') {
        actions = `<button type="button" class="po-issue-btn text-xs text-emerald-300 hover:underline mr-2" data-id="${escapeHtml(order.id)}">Approve / Issue</button><button type="button" class="po-return-btn text-xs text-orange-300 hover:underline mr-2" data-id="${escapeHtml(order.id)}">Return</button><button type="button" class="po-delete-btn text-xs text-red-400 hover:underline" data-id="${escapeHtml(order.id)}">Delete</button>`;
      } else if (['issued', 'partially_received'].includes(order.status)) {
        actions = `<button type="button" class="po-receive-btn text-xs text-gold-400 hover:underline${state.role === 'admin' ? ' mr-2' : ''}" data-id="${escapeHtml(order.id)}">Receive Goods</button>${state.role === 'admin' ? `<button type="button" class="po-cancel-btn text-xs text-red-400 hover:underline" data-id="${escapeHtml(order.id)}">Cancel</button>` : ''}`;
      }
      const requesterLabel = order.createdBy ? `<span class="block text-[11px] text-neutral-500">By ${escapeHtml(order.createdBy)}</span>` : '';
      const returnNote = order.status === 'returned_to_requester' && order.returnNote
        ? `<span class="block max-w-[16rem] truncate text-[11px] text-orange-300" title="${escapeHtml(order.returnNote)}">Note: ${escapeHtml(order.returnNote)}</span>`
        : '';
      return `
        <tr class="hover:bg-white/[0.02]">
          <td class="py-3 px-4 font-semibold text-gold-400">${escapeHtml(order.poNumber || '')}<span class="block text-[11px] text-neutral-500">${(order.items || []).length} items</span>${requesterLabel}${returnNote}</td>
          <td class="py-3 px-4 text-xs text-white">${escapeHtml(getVendorName(order.vendorId))}</td>
          <td class="py-3 px-4 text-xs text-neutral-400">${order.createdAt ? escapeHtml(new Date(order.createdAt).toLocaleDateString()) : '—'}</td>
          <td class="py-3 px-4 text-xs text-neutral-400">${escapeHtml(order.expectedDate || '—')}</td>
          <td class="py-3 px-4">          <span class="px-2 py-1 rounded-full border text-[10px] ${statusClasses[order.status] || 'text-neutral-300 border-white/15'}">${escapeHtml(statusLabels[order.status] || order.status)}</span></td>
          <td class="py-3 px-4 text-xs text-white">${formatMoney(value)}</td>
          <td class="py-3 px-4 text-right whitespace-nowrap">${actions}</td>
        </tr>
      `;
    }).join('') : `<tr><td colspan="7" class="py-8 text-center text-neutral-500 text-sm">No purchase orders match this filter.</td></tr>`;
  }

  function getGrnVariance(referenceCost, unitCost) {
    const reference = Number(referenceCost);
    const actual = Number(unitCost);
    if (!Number.isFinite(reference) || reference < 0 || !Number.isFinite(actual)) return null;
    return {
      referenceUnitCost: reference,
      priceVariance: actual - reference,
      variancePercent: reference === 0 ? null : ((actual - reference) / reference) * 100
    };
  }

  function updateGrnVariance(row) {
    const input = row.querySelector('.grn-unit-cost');
    const message = row.querySelector('.grn-price-variance');
    if (!input.value.trim()) {
      input.classList.remove('border-amber-400', 'border-emerald-500');
      message.textContent = 'Enter a unit cost to compare';
      message.className = 'grn-price-variance text-[11px] text-neutral-500';
      return;
    }
    const variance = row.dataset.referenceCost === ''
      ? null
      : getGrnVariance(row.dataset.referenceCost, input.value);
    input.classList.remove('border-amber-400', 'border-emerald-500');
    if (!variance) {
      message.textContent = 'No previous price for comparison';
      message.className = 'grn-price-variance text-[11px] text-neutral-500';
      return;
    }
    if (Math.abs(variance.priceVariance) < 0.0001) {
      input.classList.add('border-emerald-500');
      message.textContent = `Matches reference ${formatMoney(variance.referenceUnitCost)}`;
      message.className = 'grn-price-variance text-[11px] text-emerald-300';
      return;
    }
    input.classList.add('border-amber-400');
    const sign = variance.priceVariance > 0 ? '+' : '';
    const percent = variance.variancePercent === null ? '' : ` (${sign}${variance.variancePercent.toFixed(1)}%)`;
    message.textContent = `Price variance ${sign}${formatMoney(variance.priceVariance)}${percent} vs ${formatMoney(variance.referenceUnitCost)}`;
    message.className = 'grn-price-variance text-[11px] text-amber-300';
  }

  function renderPurchaseOrderGrnItems(purchaseOrder) {
    const inventory = getInventory();
    const rows = (purchaseOrder.items || []).filter(item =>
      Number(item.orderedQty) - Number(item.receivedQty || 0) > 0
    );
    document.getElementById('goodsReceivedItems').innerHTML = rows.map(item => {
      const outstanding = Math.max(0, Number(item.orderedQty) - Number(item.receivedQty || 0));
      const referenceCost = Number(item.unitCost || 0);
      return `
        <div class="grn-item-row rounded-xl border border-white/10 bg-dark-500/60 p-3 space-y-2" data-kind="po" data-inventory-id="${escapeHtml(item.inventoryId)}" data-unit="${escapeHtml(item.unit || '')}" data-ordered-qty="${Number(item.orderedQty)}" data-outstanding="${outstanding}" data-reference-cost="${referenceCost}">
          <div class="flex flex-wrap items-start justify-between gap-2">
            <div><p class="text-sm font-medium text-white">${escapeHtml(item.itemName || inventory.find(stock => stock.id === item.inventoryId)?.name || 'Unknown item')}</p>
            <p class="text-[11px] text-neutral-500">PO ordered: ${Number(item.orderedQty)} ${escapeHtml(item.unit || '')} · Previously accepted: ${Number(item.receivedQty || 0)} · Remaining: ${outstanding}</p></div>
            <span class="text-[11px] text-neutral-400">Expected cost: ${formatMoney(referenceCost)} / ${escapeHtml(item.unit || 'unit')}</span>
          </div>
          <div class="grid grid-cols-2 md:grid-cols-4 gap-2">
            <label class="text-[10px] uppercase tracking-wider text-neutral-500">Accepted
              <input class="grn-accepted mt-1 w-full px-2.5 py-2 rounded-lg text-xs" type="number" min="0" max="${outstanding}" step="any" value="0">
            </label>
            <label class="text-[10px] uppercase tracking-wider text-neutral-500">Rejected
              <input class="grn-rejected mt-1 w-full px-2.5 py-2 rounded-lg text-xs" type="number" min="0" max="${outstanding}" step="any" value="0">
            </label>
            <label class="text-[10px] uppercase tracking-wider text-neutral-500">Unit Cost (৳)
              <input class="grn-unit-cost mt-1 w-full px-2.5 py-2 rounded-lg text-xs" type="number" min="0" step="any" value="${referenceCost}">
            </label>
            <label class="text-[10px] uppercase tracking-wider text-neutral-500">Rejection Note
              <input class="grn-rejection-reason mt-1 w-full px-2.5 py-2 rounded-lg text-xs" type="text" placeholder="Required if rejected">
            </label>
          </div>
          <p class="grn-price-variance text-[11px] text-neutral-500"></p>
        </div>
      `;
    }).join('');
  }

  function renderDirectGrnItemRow(item = {}) {
    const inventory = getInventory();
    const selectedItem = inventory.find(entry => entry.id === item.inventoryId);
    const referenceCost = Number(item.referenceUnitCost ?? selectedItem?.lastUnitCost ?? selectedItem?.cost ?? 0);
    return `
      <div class="grn-item-row rounded-xl border border-white/10 bg-dark-500/60 p-3 space-y-2" data-kind="direct" data-unit="${escapeHtml(selectedItem?.unit || '')}" data-reference-cost="${selectedItem ? referenceCost : ''}">
        <div class="grid grid-cols-1 md:grid-cols-[minmax(0,1.3fr)_6rem_6rem_6rem] gap-2">
          <label class="text-[10px] uppercase tracking-wider text-neutral-500">Inventory Item
            <select class="grn-inventory-select mt-1 w-full px-3 py-2 rounded-lg text-xs [color-scheme:dark]">
              <option value="">Select item</option>
              ${inventory.map(entry => `<option value="${escapeHtml(entry.id)}" ${entry.id === item.inventoryId ? 'selected' : ''}>${escapeHtml(entry.name)}</option>`).join('')}
            </select>
          </label>
          <label class="text-[10px] uppercase tracking-wider text-neutral-500">Delivered
            <input class="grn-ordered mt-1 w-full px-2 py-2 rounded-lg text-xs" type="number" min="0" step="any" value="${escapeHtml(item.orderedQty ?? '')}">
          </label>
          <label class="text-[10px] uppercase tracking-wider text-neutral-500">Accepted
            <input class="grn-accepted mt-1 w-full px-2 py-2 rounded-lg text-xs" type="number" min="0" step="any" value="${escapeHtml(item.acceptedQty ?? 0)}">
          </label>
          <label class="text-[10px] uppercase tracking-wider text-neutral-500">Rejected
            <input class="grn-rejected mt-1 w-full px-2 py-2 rounded-lg text-xs" type="number" min="0" step="any" value="${escapeHtml(item.rejectedQty ?? 0)}">
          </label>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] gap-2 items-end">
          <label class="text-[10px] uppercase tracking-wider text-neutral-500">Unit Cost (৳)
            <input class="grn-unit-cost mt-1 w-full px-2.5 py-2 rounded-lg text-xs" type="number" min="0" step="any" value="${escapeHtml(item.unitCost ?? (selectedItem?.lastUnitCost ?? selectedItem?.cost ?? ''))}">
          </label>
          <label class="text-[10px] uppercase tracking-wider text-neutral-500">Rejection Note
            <input class="grn-rejection-reason mt-1 w-full px-2.5 py-2 rounded-lg text-xs" type="text" value="${escapeHtml(item.rejectionReason || '')}" placeholder="Required if rejected">
          </label>
          <button type="button" class="grn-item-remove px-3 py-2 text-xs text-red-400 hover:underline">Remove</button>
        </div>
        <p class="grn-price-variance text-[11px] text-neutral-500"></p>
      </div>
    `;
  }

  function openGoodsReceivedModal(purchaseOrderId = null) {
    if (!['admin', 'sales', 'manager'].includes(state.role)) return;
    if (state.role === 'manager' && !purchaseOrderId) {
      showToast('Managers must receive goods against an Admin-approved purchase order.');
      return;
    }
    const purchaseOrder = purchaseOrderId
      ? getPurchaseOrders().find(order => order.id === purchaseOrderId)
      : null;
    if (purchaseOrderId && (!purchaseOrder || !['issued', 'partially_received'].includes(purchaseOrder.status))) {
      showToast('Goods can only be received against an issued or partially received PO.');
      return;
    }
    if (!getVendors().length) {
      showToast('Ask an admin to add a vendor before recording a GRN.');
      return;
    }
    if (!purchaseOrder && state.role === 'sales' && !getAccountsConfig().managementPassHash) {
      showToast('Management approval must be configured before a salesperson can submit a direct GRN.');
      return;
    }

    state.activeGrnPurchaseOrderId = purchaseOrder?.id || null;
    const form = document.getElementById('goodsReceivedForm');
    form.reset();
    document.getElementById('goodsReceivedPoId').value = purchaseOrder?.id || '';
    document.getElementById('goodsReceivedInvoice').value = '';
    document.getElementById('goodsReceivedNotes').value = '';
    document.getElementById('goodsReceivedFormError').classList.add('hidden');
    document.getElementById('goodsReceivedModalTitle').textContent = purchaseOrder
      ? `Receive Goods · ${purchaseOrder.poNumber}`
      : 'Direct / Emergency Buy';
    document.getElementById('goodsReceivedModalHint').textContent = purchaseOrder
      ? `Vendor: ${getVendorName(purchaseOrder.vendorId)} · Record only quantities accepted or rejected in this delivery.`
      : 'Standalone purchase without a PO. Enter delivered, accepted, and rejected quantities.';
    populateVendorSelect(document.getElementById('goodsReceivedVendor'), purchaseOrder?.vendorId || '');
    document.getElementById('goodsReceivedVendor').disabled = Boolean(purchaseOrder);
    document.getElementById('addDirectGrnItemBtn').classList.toggle('hidden', Boolean(purchaseOrder));
    document.getElementById('goodsReceivedItems').innerHTML = '';
    if (purchaseOrder) {
      renderPurchaseOrderGrnItems(purchaseOrder);
    } else {
      document.getElementById('goodsReceivedItems').innerHTML = renderDirectGrnItemRow();
    }
    document.getElementById('goodsReceivedModal').classList.remove('hidden');
    document.querySelectorAll('#goodsReceivedItems .grn-item-row').forEach(updateGrnVariance);
  }

  function collectGoodsReceivedSubmission() {
    const errorEl = document.getElementById('goodsReceivedFormError');
    const showError = message => {
      errorEl.textContent = message;
      errorEl.classList.remove('hidden');
      return null;
    };
    const poId = document.getElementById('goodsReceivedPoId').value || null;
    const vendorId = document.getElementById('goodsReceivedVendor').value;
    if (!getVendors().some(vendor => vendor.id === vendorId)) return showError('Select a valid vendor.');

    const inventory = getInventory();
    const inventoryById = new Map(inventory.map(item => [item.id, item]));
    const seenInventoryIds = new Set();
    const items = [];
    for (const row of document.querySelectorAll('#goodsReceivedItems .grn-item-row')) {
      const direct = row.dataset.kind === 'direct';
      const inventoryId = direct
        ? row.querySelector('.grn-inventory-select').value
        : row.dataset.inventoryId;
      const inventoryItem = inventoryById.get(inventoryId);
      const acceptedQty = Number(row.querySelector('.grn-accepted').value || 0);
      const rejectedQty = Number(row.querySelector('.grn-rejected').value || 0);
      const unitCostValue = row.querySelector('.grn-unit-cost').value;
      const unitCost = Number(unitCostValue);
      const orderedQty = direct
        ? Number(row.querySelector('.grn-ordered').value || 0)
        : Number(row.dataset.orderedQty);
      const limit = direct ? orderedQty : Number(row.dataset.outstanding);
      const rejectionReason = row.querySelector('.grn-rejection-reason').value.trim();
      if (!inventoryItem) return showError('Select a valid inventory item for every received line.');
      if (seenInventoryIds.has(inventoryId)) return showError('Each inventory item can appear only once in a GRN.');
      if (!Number.isFinite(acceptedQty) || acceptedQty < 0 || !Number.isFinite(rejectedQty) || rejectedQty < 0
        || !Number.isFinite(limit) || limit <= 0 || acceptedQty + rejectedQty <= 0
        || acceptedQty + rejectedQty > limit + 0.000001) {
        return showError(`Accepted and rejected quantities for ${inventoryItem.name} must be greater than zero and not exceed the available quantity.`);
      }
      if (!unitCostValue.trim() || !Number.isFinite(unitCost) || unitCost < 0) {
        return showError(`Enter a valid non-negative unit cost for ${inventoryItem.name}.`);
      }
      if (rejectedQty > 0 && !rejectionReason) {
        return showError(`Add a short rejection reason for ${inventoryItem.name}.`);
      }
      const referenceCost = Number(row.dataset.referenceCost);
      seenInventoryIds.add(inventoryId);
      items.push({
        inventoryId,
        itemName: inventoryItem.name,
        unit: inventoryItem.unit,
        orderedQty,
        acceptedQty,
        rejectedQty,
        rejectionReason,
        unitCost,
        ...(Number.isFinite(referenceCost) && referenceCost >= 0
          ? {
            referenceUnitCost: referenceCost,
            priceVariance: unitCost - referenceCost
          }
          : {})
      });
    }
    if (!items.length) return showError('Add at least one accepted or rejected item to this GRN.');
    if (poId) {
      const purchaseOrder = getPurchaseOrders().find(order => order.id === poId);
      if (!purchaseOrder || purchaseOrder.vendorId !== vendorId) return showError('The selected purchase order or vendor is no longer valid.');
      for (const item of items) {
        const poItem = (purchaseOrder.items || []).find(line => line.inventoryId === item.inventoryId);
        const outstanding = poItem ? Number(poItem.orderedQty) - Number(poItem.receivedQty || 0) : 0;
        if (!poItem || item.acceptedQty + item.rejectedQty > outstanding + 0.000001) {
          return showError(`The remaining ordered quantity for ${item.itemName} has changed. Reopen the GRN and try again.`);
        }
      }
    }
    return {
      poId,
      vendorId,
      items,
      invoiceRef: document.getElementById('goodsReceivedInvoice').value.trim(),
      notes: document.getElementById('goodsReceivedNotes').value.trim()
    };
  }

  function restoreStorageSnapshot(snapshot) {
    Object.entries(snapshot).forEach(([key, raw]) => {
      const targetKey = resolveStorageKey(key);
      if (raw === null) localStorage.removeItem(targetKey);
      else localStorage.setItem(targetKey, raw);
    });
  }

  function commitStorageUpdates(updates, auditEvent = null, failureMessage = 'The change could not be saved.') {
    const keys = Object.keys(updates);
    if (auditEvent) keys.push(STORAGE_KEYS.audit);
    const snapshot = keys.reduce((previous, key) => {
      previous[key] = localStorage.getItem(resolveStorageKey(key));
      return previous;
    }, {});
    try {
      Object.entries(updates).forEach(([key, value]) => writeStorage(key, value));
      if (auditEvent) recordAuditEvent(auditEvent.action, auditEvent.items, auditEvent.order || null, auditEvent.details);
      return true;
    } catch (error) {
      try {
        restoreStorageSnapshot(snapshot);
      } catch (restoreError) {
        console.error('Unable to roll back a failed purchase or inventory update.', restoreError);
      }
      console.error(failureMessage, error);
      showToast(failureMessage);
      return false;
    }
  }

  function submitGoodsReceivedNote(payload, approvedForSales = false) {
    if (state.submittingGrn) return false;
    if (state.role === 'manager' && !payload.poId) {
      showToast('Managers must receive goods against an Admin-approved purchase order.');
      return false;
    }
    if (state.role !== 'admin' && state.role !== 'manager' && !(state.role === 'sales' && approvedForSales)) {
      showToast('Management approval is required before a salesperson can submit a GRN.');
      return false;
    }
    state.submittingGrn = true;
    const inventory = getInventory();
    const inventoryById = new Map(inventory.map(item => [item.id, item]));
    const updatedInventory = inventory.map(item => ({ ...item }));
    const updatedInventoryById = new Map(updatedInventory.map(item => [item.id, item]));
    const purchaseOrders = getPurchaseOrders();
    const goodsReceivedNotes = getGoodsReceivedNotes();
    const purchaseOrder = payload.poId
      ? purchaseOrders.find(order => order.id === payload.poId)
      : null;
    if (payload.poId && (
      !purchaseOrder
      || !['issued', 'partially_received'].includes(purchaseOrder.status)
      || purchaseOrder.vendorId !== payload.vendorId
    )) {
      state.submittingGrn = false;
      showToast('This purchase order is no longer open for receiving or its vendor has changed.');
      return false;
    }

    let acceptedSpend = 0;
    let priceVarianceTotal = 0;
    const stockMovements = [];
    for (const item of payload.items) {
      const inventoryItem = inventoryById.get(item.inventoryId);
      if (!inventoryItem) {
        state.submittingGrn = false;
        showToast(`Inventory item "${item.itemName}" no longer exists.`);
        return false;
      }
      if (purchaseOrder) {
        const poItem = (purchaseOrder.items || []).find(line => line.inventoryId === item.inventoryId);
        const outstanding = poItem ? Number(poItem.orderedQty) - Number(poItem.receivedQty || 0) : 0;
        if (!poItem || item.acceptedQty + item.rejectedQty > outstanding + 0.000001) {
          state.submittingGrn = false;
          showToast(`The available PO quantity for ${item.itemName} changed. Reopen the GRN and retry.`);
          return false;
        }
      }
      const updatedItem = updatedInventoryById.get(item.inventoryId);
      const oldQty = Number(updatedItem.qty || 0);
      const acceptedQty = Number(item.acceptedQty || 0);
      if (acceptedQty > 0) {
        const oldCost = Number(updatedItem.cost || 0);
        const purchaseCost = Number(item.unitCost);
        const newQty = Number((oldQty + acceptedQty).toFixed(6));
        updatedItem.qty = newQty;
        updatedItem.cost = oldQty > 0
          ? Number(((oldQty * oldCost + acceptedQty * purchaseCost) / (oldQty + acceptedQty)).toFixed(4))
          : purchaseCost;
        updatedItem.lastUnitCost = purchaseCost;
        stockMovements.push({
          inventoryId: item.inventoryId,
          type: 'GRN_RECEIPT',
          qtyChange: acceptedQty,
          balanceBefore: oldQty,
          balanceAfter: newQty,
          note: 'Accepted goods receipt.'
        });
      }
      acceptedSpend += acceptedQty * Number(item.unitCost);
      priceVarianceTotal += acceptedQty * Number(item.priceVariance || 0);
    }

    if (purchaseOrder) {
      payload.items.forEach(receivedItem => {
        const poItem = purchaseOrder.items.find(item => item.inventoryId === receivedItem.inventoryId);
        poItem.receivedQty = Number((Number(poItem.receivedQty || 0) + Number(receivedItem.acceptedQty || 0)).toFixed(6));
      });
      const allReceived = purchaseOrder.items.every(item => Number(item.receivedQty || 0) >= Number(item.orderedQty));
      const anyAccepted = purchaseOrder.items.some(item => Number(item.receivedQty || 0) > 0);
      purchaseOrder.status = allReceived ? 'received' : anyAccepted ? 'partially_received' : 'issued';
    }

    const grn = {
      id: createRecordId('grn'),
      grnNumber: createDocumentNumber('GRN', goodsReceivedNotes, 'grnNumber'),
      poId: purchaseOrder?.id || null,
      vendorId: payload.vendorId,
      items: payload.items.map(item => ({ ...item })),
      invoiceRef: payload.invoiceRef,
      receivedBy: state.staffId,
      receivedAt: new Date().toISOString(),
      notes: payload.notes,
      receivedByRole: state.role
    };
    stockMovements.forEach(movement => {
      movement.refNumber = grn.grnNumber;
      movement.note = `Accepted on ${grn.grnNumber}${grn.invoiceRef ? ` · Invoice ${grn.invoiceRef}` : ''}`;
    });
    goodsReceivedNotes.unshift(grn);
    const stockLedger = appendStockLedgerEntries(getStockLedger(), stockMovements);
    const auditAction = purchaseOrder ? 'grn-submitted' : 'direct-grn-submitted';
    const auditDetails = {
      documentNumber: grn.grnNumber,
      vendorName: getVendorName(grn.vendorId),
      notes: grn.notes,
      poNumber: purchaseOrder?.poNumber || 'Direct Purchase',
      acceptedSpend,
      priceVarianceTotal
    };
    const saved = commitStorageUpdates({
      [STORAGE_KEYS.inventory]: updatedInventory,
      [STORAGE_KEYS.purchaseOrders]: purchaseOrders,
      [STORAGE_KEYS.goodsReceivedNotes]: goodsReceivedNotes,
      [STORAGE_KEYS.stockLedger]: stockLedger
    }, {
      action: auditAction,
      items: grn.items,
      details: auditDetails
    }, 'The GRN and stock update could not be saved.');
    if (!saved) {
      state.submittingGrn = false;
      return false;
    }

    state.submittingGrn = false;
    state.activeGrnPurchaseOrderId = null;
    document.getElementById('goodsReceivedModal').classList.add('hidden');
    document.getElementById('goodsReceivedForm').reset();
    renderInventory();
    renderStockLedger();
    renderPurchaseOrders();
    renderGoodsReceivedNotes();
    renderDailyReport();
    showToast(`${grn.grnNumber} saved; accepted goods added to stock.`);
    return true;
  }

  function renderGoodsReceivedNotes() {
    const tbody = document.getElementById('goodsReceivedTableBody');
    const notes = getGoodsReceivedNotes()
      .filter(note => state.role === 'admin' || note.receivedBy === state.staffId)
      .sort((a, b) => String(b.receivedAt || '').localeCompare(String(a.receivedAt || '')));
    tbody.innerHTML = notes.length ? notes.map(note => {
      const acceptedQty = (note.items || []).reduce((sum, item) => sum + Number(item.acceptedQty || 0), 0);
      const rejectedQty = (note.items || []).reduce((sum, item) => sum + Number(item.rejectedQty || 0), 0);
      const acceptedSpend = (note.items || []).reduce((sum, item) => sum + Number(item.acceptedQty || 0) * Number(item.unitCost || 0), 0);
      const actions = state.role === 'admin'
        ? `<button type="button" class="grn-adjust-btn text-xs text-gold-400 hover:underline" data-id="${escapeHtml(note.id)}">Adjust Stock</button>`
        : '—';
      return `
        <tr class="hover:bg-white/[0.02]">
          <td class="py-3 px-4 font-semibold text-gold-400">${escapeHtml(note.grnNumber || '')}<span class="block text-[11px] text-neutral-500">${note.invoiceRef ? `Invoice ${escapeHtml(note.invoiceRef)}` : ''}</span></td>
          <td class="py-3 px-4 text-xs text-neutral-400">${note.receivedAt ? escapeHtml(new Date(note.receivedAt).toLocaleString()) : '—'}</td>
          <td class="py-3 px-4 text-xs text-white">${escapeHtml(getVendorName(note.vendorId))}<span class="block text-[11px] text-neutral-500">${escapeHtml(note.receivedBy || '')}</span></td>
          <td class="py-3 px-4 text-xs ${note.poId ? 'text-blue-300' : 'text-amber-300'}">${note.poId ? escapeHtml(getPurchaseOrders().find(order => order.id === note.poId)?.poNumber || 'PO') : 'Direct Purchase'}</td>
          <td class="py-3 px-4 text-xs text-neutral-300">${acceptedQty} accepted / ${rejectedQty} rejected</td>
          <td class="py-3 px-4 text-xs text-white">${formatMoney(acceptedSpend)}</td>
          <td class="py-3 px-4 text-right">${actions}</td>
        </tr>
      `;
    }).join('') : `<tr><td colspan="7" class="py-8 text-center text-neutral-500 text-sm">No goods received notes recorded yet.</td></tr>`;
  }

  function openGrnAdjustment(grnId) {
    if (state.role !== 'admin') return;
    const grn = getGoodsReceivedNotes().find(note => note.id === grnId);
    if (!grn) {
      showToast('Goods received note not found.');
      return;
    }
    const eligibleItems = (grn.items || []).filter(item =>
      Number(item.acceptedQty || 0) > 0 && getInventory().some(stock => stock.id === item.inventoryId)
    );
    if (!eligibleItems.length) {
      showToast('This GRN has no accepted stock available to adjust.');
      return;
    }
    document.getElementById('grnAdjustmentForm').reset();
    document.getElementById('grnAdjustmentId').value = grn.id;
    document.getElementById('grnAdjustmentReference').textContent = `${grn.grnNumber} · ${getVendorName(grn.vendorId)} · Original GRN remains unchanged`;
    document.getElementById('grnAdjustmentItem').innerHTML = eligibleItems.map(item =>
      `<option value="${escapeHtml(item.inventoryId)}">${escapeHtml(item.itemName)} · accepted ${Number(item.acceptedQty)} ${escapeHtml(item.unit || '')}</option>`
    ).join('');
    document.getElementById('grnAdjustmentModal').classList.remove('hidden');
  }

  function openStockAdjustment(inventoryId = '') {
    if (state.role !== 'admin') return;
    const inventory = getInventory();
    if (!inventory.length) {
      showToast('Add an inventory item before recording a stock adjustment.');
      return;
    }
    document.getElementById('grnAdjustmentForm').reset();
    document.getElementById('grnAdjustmentId').value = '';
    document.getElementById('grnAdjustmentReference').textContent = 'Record a signed, reason-required stock transaction. Current stock will not be overwritten.';
    document.getElementById('grnAdjustmentItem').innerHTML = inventory.map(item =>
      `<option value="${escapeHtml(item.id)}">${escapeHtml(item.name)} · current ${Number(item.qty || 0)} ${escapeHtml(item.unit || '')}</option>`
    ).join('');
    if (inventory.some(item => item.id === inventoryId)) {
      document.getElementById('grnAdjustmentItem').value = inventoryId;
    }
    document.getElementById('grnAdjustmentModal').classList.remove('hidden');
  }

  function saveGrnAdjustment() {
    if (state.role !== 'admin') return;
    const grnId = document.getElementById('grnAdjustmentId').value;
    const grn = getGoodsReceivedNotes().find(note => note.id === grnId);
    const inventoryId = document.getElementById('grnAdjustmentItem').value;
    const adjustmentQty = Number(document.getElementById('grnAdjustmentQty').value);
    const adjustmentType = document.getElementById('grnAdjustmentType').value;
    const reason = document.getElementById('grnAdjustmentReason').value.trim();
    const grnItem = grn?.items?.find(item => item.inventoryId === inventoryId && Number(item.acceptedQty || 0) > 0);
    const inventory = getInventory();
    const inventoryItem = inventory.find(item => item.id === inventoryId);
    if ((grnId && (!grn || !grnItem)) || !inventoryItem || !Number.isFinite(adjustmentQty) || adjustmentQty === 0 || !reason) {
      showToast('Choose an inventory item, enter a non-zero adjustment, and provide a reason.');
      return;
    }
    if (!['correction', 'wastage'].includes(adjustmentType) || (adjustmentType === 'wastage' && adjustmentQty > 0)) {
      showToast('Wastage must be recorded as a negative quantity change.');
      return;
    }
    const balanceBefore = Number(inventoryItem.qty || 0);
    const balanceAfter = Number((balanceBefore + adjustmentQty).toFixed(6));
    inventoryItem.qty = balanceAfter;
    const stockLedger = getStockLedger();
    const refNumber = createDocumentNumber('ADJ', stockLedger, 'refNumber');
    const ledger = appendStockLedgerEntries(stockLedger, [{
      inventoryId,
      type: adjustmentType === 'wastage' ? 'WASTAGE_ADJUSTMENT' : 'STOCK_ADJUSTMENT',
      refNumber,
      qtyChange: adjustmentQty,
      balanceBefore,
      balanceAfter,
      note: `${reason}${grn ? ` · correction for ${grn.grnNumber}` : ''}`
    }]);
    const saved = commitStorageUpdates({
      [STORAGE_KEYS.inventory]: inventory,
      [STORAGE_KEYS.stockLedger]: ledger
    }, {
      action: 'inventory-adjustment',
      items: [{
        inventoryId,
        name: inventoryItem.name,
        unit: inventoryItem.unit,
        qty: adjustmentQty,
        price: Number(inventoryItem.lastUnitCost ?? inventoryItem.cost ?? 0)
      }],
      details: {
        documentNumber: refNumber,
        vendorName: grn ? getVendorName(grn.vendorId) : '',
        reason,
        adjustmentType: adjustmentType === 'wastage' ? 'WASTAGE_ADJUSTMENT' : 'STOCK_ADJUSTMENT',
        relatedGrn: grn?.grnNumber || ''
      }
    }, 'The stock adjustment could not be saved.');
    if (!saved) return;
    document.getElementById('grnAdjustmentModal').classList.add('hidden');
    renderInventory();
    renderGoodsReceivedNotes();
    renderStockLedger();
    renderDailyReport();
    showToast(`${inventoryItem.name} stock adjusted by ${adjustmentQty > 0 ? '+' : ''}${adjustmentQty} ${inventoryItem.unit}.`);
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
          <td class="py-3 px-4 font-semibold text-white">${formatMoney(order.total)}${order.refundedAmount ? `<span class="block text-[10px] text-amber-300">Refunded ${formatMoney(order.refundedAmount)}</span>` : ''}</td>
          <td class="py-3 px-4 text-right whitespace-nowrap">
            <button type="button" class="ord-receipt-btn text-xs text-gold-400 hover:underline mr-2.5" data-id="${escapeHtml(order.id)}">Receipt</button>
            <button type="button" class="ord-refund-btn text-xs text-amber-300 hover:underline mr-2.5" data-id="${escapeHtml(order.id)}">Refund</button>
            <button type="button" class="ord-del-btn text-xs text-red-400 hover:underline" data-id="${escapeHtml(order.id)}">Void</button>
          </td>
        </tr>
      `;
    }).join('');
  }

  function showReceipt(order) {
    const area = document.getElementById('receiptPrintArea');
    const receiptFields = getReceiptFields();
    const itemsHtml = (order.items || []).map(i => `
      <div class="flex justify-between gap-2">
        <span>${receiptFields.itemQuantities ? `${Number(i.qty)}x ` : ''}${escapeHtml(i.name)}${i.variant ? ` (${escapeHtml(i.variant)})` : ''}</span>
        ${receiptFields.itemPrices ? `<span class="whitespace-nowrap">${formatMoney(i.price * i.qty)}</span>` : ''}
      </div>
    `).join('');
    const headerContent = [
      receiptFields.restaurantName ? '<p class="font-display text-lg font-semibold text-gold-400">The Rihla Lounge</p>' : '',
      receiptFields.restaurantAddress ? '<p class="text-[11px] text-neutral-400">6th Avenue, Plot-20, Uttara Sector 17, Dhaka</p>' : '',
      receiptFields.orderInfo ? `<p class="text-[11px] text-neutral-500 mt-1">Order ${escapeHtml(order.id)} &bull; ${escapeHtml(new Date(order.createdAt).toLocaleString())}</p>` : '',
      receiptFields.serviceInfo ? `<p class="text-[11px] text-neutral-400">${escapeHtml(order.orderType)}${order.tableRef ? ` — ${escapeHtml(order.tableRef)}` : ''} &bull; Guests: ${Number(order.guests || 1)}${order.soldBy ? ` &bull; Staff: ${escapeHtml(order.soldBy)}` : ''}</p>` : '',
      receiptFields.customerInfo && (order.customerName || order.customerPhone || order.membershipNo)
        ? `<p class="text-[11px] text-neutral-300 mt-0.5">${[order.customerName, order.customerPhone, order.membershipNo ? `Member: ${order.membershipNo}` : ''].filter(Boolean).map(escapeHtml).join(' • ')}</p>`
        : ''
    ].filter(Boolean).join('');
    const headerHtml = headerContent
      ? `<div class="text-center border-b border-white/10 pb-3">${headerContent}</div>`
      : '';

    area.innerHTML = `
      ${headerHtml}
      ${receiptFields.items ? `<div class="space-y-1.5 py-2 border-b border-white/10">${itemsHtml}</div>` : ''}
      <div class="space-y-1 pt-1">
        ${receiptFields.subtotal ? `<div class="flex justify-between text-neutral-400"><span>Subtotal</span><span>${formatMoney(order.subtotal)}</span></div>` : ''}
        ${receiptFields.discount && order.discountAmount > 0 ? `<div class="flex justify-between text-neutral-400"><span>Discount (${order.discountPct}%)</span><span>-${formatMoney(order.discountAmount)}</span></div>` : ''}
        ${receiptFields.tax && order.taxAmount > 0 ? `<div class="flex justify-between text-neutral-400"><span>VAT &amp; Service</span><span>${formatMoney(order.taxAmount)}</span></div>` : ''}
        ${receiptFields.total ? `<div class="flex justify-between text-sm font-semibold text-white pt-1 border-t border-white/10"><span>Total${receiptFields.paymentMethod ? ` (${escapeHtml(order.paymentMethod)})` : ''}</span><span class="text-gold-400">${formatMoney(order.total)}</span></div>` : ''}
      </div>
      ${receiptFields.thankYou ? '<p class="text-center text-[11px] text-neutral-500 pt-2">Thank you for dining with us!</p>' : ''}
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
      'order-voided': 'Order Voided',
      'order-refunded': 'Order Refunded',
      'po-submitted-for-approval': 'Purchase Order Submitted for Approval',
      'po-submitted-for-manager-approval': 'Purchase Request Submitted for Manager Approval',
      'po-manager-approved': 'Purchase Request Approved by Manager',
      'po-returned-to-requester': 'Purchase Request Returned',
      'po-deleted': 'Purchase Request Archived',
      'po-approved': 'Purchase Order Approved',
      'po-rejected': 'Purchase Order Rejected',
      'po-cancelled': 'Purchase Order Cancelled',
      'grn-submitted': 'Goods Received',
      'direct-grn-submitted': 'Direct Purchase Received',
      'inventory-adjustment': 'Inventory Adjustment'
    };
    return labels[action] || 'Activity';
  }

  function formatAuditItems(items) {
    return (Array.isArray(items) ? items : []).filter(item => item && typeof item === 'object').map(item =>
      item.acceptedQty !== undefined || item.rejectedQty !== undefined
        ? `${item.name || 'Unknown item'}: ${Number(item.acceptedQty || 0)} accepted / ${Number(item.rejectedQty || 0)} rejected ${item.unit || ''} @ ${formatMoney(Number(item.price || 0))}${item.rejectionReason ? ` (${item.rejectionReason})` : ''}`
        : `${Number(item.qty || 0)}x ${item.name || 'Unknown item'}${item.variant ? ` (${item.variant})` : ''} @ ${formatMoney(Number(item.price || 0))}`
    ).join('; ');
  }

  function formatAuditDetails(details) {
    if (!details || typeof details !== 'object') return '';
    return [details.documentNumber, details.vendorName, details.reason, details.returnNote, details.notes]
      .filter(Boolean)
      .join(' • ');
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

  function recordMatchesReportPeriod(record, dateProperty, period) {
    if (!record || !record[dateProperty]) return false;
    if (period.mode === 'all') return true;
    const dateKey = getLocalDateKey(record[dateProperty]);
    if (period.mode === 'range') return dateKey >= period.start && dateKey <= period.end;
    return dateKey === period.start;
  }

  function buildActivityLogSheet(events) {
    return {
      name: 'Activity Log',
      rows: [
        ['Date / Time', 'Staff ID', 'Role', 'Action', 'Document', 'Vendor', 'Order ID', 'Items', 'Notes / Reason', 'Order Total (BDT)'],
        ...events.map(event => [
          event.occurredAt ? new Date(event.occurredAt).toLocaleString() : '',
          event.staffId || '',
          event.role || '',
          getAuditActionLabel(event.action),
          event.details?.documentNumber || '',
          event.details?.vendorName || '',
          event.orderId || '',
          formatAuditItems(event.items),
          [event.details?.notes, event.details?.reason, event.details?.returnNote].filter(Boolean).join(' · '),
          event.action === 'order-voided' ? Math.round(Number(event.total || 0)) : ''
        ])
      ]
    };
  }

  function buildPurchaseReportSheets(period) {
    const vendors = new Map(getVendors().map(vendor => [vendor.id, vendor.name]));
    const allPurchaseOrders = getPurchaseOrders();
    const purchaseOrders = allPurchaseOrders.filter(order => recordMatchesReportPeriod(order, 'createdAt', period));
    const goodsReceivedNotes = getGoodsReceivedNotes().filter(note => recordMatchesReportPeriod(note, 'receivedAt', period));
    const poById = new Map(allPurchaseOrders.map(order => [order.id, order]));

    const purchaseOrderRows = [
      ['PO Number', 'Created At', 'Vendor', 'Status', 'Expected Date', 'Items', 'Ordered Value (BDT)', 'Accepted Value (BDT)', 'Created By', 'Manager Approved By', 'Admin Approved By', 'Return Note']
    ];
    purchaseOrders.forEach(order => {
      const orderedValue = (order.items || []).reduce((sum, item) => sum + Number(item.orderedQty || 0) * Number(item.unitCost || 0), 0);
      const acceptedValue = (order.items || []).reduce((sum, item) => sum + Number(item.receivedQty || 0) * Number(item.unitCost || 0), 0);
      purchaseOrderRows.push([
        order.poNumber || '',
        order.createdAt ? new Date(order.createdAt).toLocaleString() : '',
        vendors.get(order.vendorId) || 'Unknown vendor',
        ({
          pending_manager_approval: 'Pending Manager Approval',
          pending_approval: 'Pending Admin Approval',
          returned_to_requester: 'Returned to Requester',
          deleted: 'Deleted / Archived'
        })[order.status] || order.status || '',
        order.expectedDate || '',
        (order.items || []).length,
        Math.round(orderedValue),
        Math.round(acceptedValue),
        order.createdBy || '',
        order.managerApprovedBy || '',
        order.approvedBy || '',
        order.returnNote || ''
      ]);
    });

    const goodsReceivedRows = [
      ['GRN Number', 'Received At', 'Vendor', 'Source', 'Invoice / Ref', 'Accepted Qty', 'Rejected Qty', 'Accepted Spend (BDT)', 'Rejected Value (BDT)', 'Price Variance (BDT)', 'Received By', 'Notes']
    ];
    const priceVarianceRows = [
      ['GRN Number', 'Date', 'Vendor', 'Item', 'Unit', 'Reference Unit Cost (BDT)', 'Actual Unit Cost (BDT)', 'Variance / Unit (BDT)', 'Accepted Qty', 'Total Variance (BDT)']
    ];
    const vendorTotals = new Map();
    goodsReceivedNotes.forEach(note => {
      let acceptedQty = 0;
      let rejectedQty = 0;
      let acceptedSpend = 0;
      let rejectedValue = 0;
      let varianceTotal = 0;
      (note.items || []).forEach(item => {
        const accepted = Number(item.acceptedQty || 0);
        const rejected = Number(item.rejectedQty || 0);
        const unitCost = Number(item.unitCost || 0);
        const variancePerUnit = Number(item.priceVariance || 0);
        acceptedQty += accepted;
        rejectedQty += rejected;
        acceptedSpend += accepted * unitCost;
        rejectedValue += rejected * unitCost;
        varianceTotal += accepted * variancePerUnit;
        if (item.referenceUnitCost !== undefined && Math.abs(variancePerUnit) >= 0.0001) {
          priceVarianceRows.push([
            note.grnNumber || '',
            note.receivedAt ? new Date(note.receivedAt).toLocaleString() : '',
            vendors.get(note.vendorId) || 'Unknown vendor',
            item.itemName || '',
            item.unit || '',
            Number(item.referenceUnitCost || 0),
            unitCost,
            variancePerUnit,
            accepted,
            Math.round(accepted * variancePerUnit)
          ]);
        }
      });
      const purchaseOrder = note.poId ? poById.get(note.poId) : null;
      goodsReceivedRows.push([
        note.grnNumber || '',
        note.receivedAt ? new Date(note.receivedAt).toLocaleString() : '',
        vendors.get(note.vendorId) || 'Unknown vendor',
        purchaseOrder?.poNumber || 'Direct Purchase',
        note.invoiceRef || '',
        acceptedQty,
        rejectedQty,
        Math.round(acceptedSpend),
        Math.round(rejectedValue),
        Math.round(varianceTotal),
        note.receivedBy || '',
        note.notes || ''
      ]);

      const vendorName = vendors.get(note.vendorId) || 'Unknown vendor';
      const total = vendorTotals.get(note.vendorId) || {
        vendorName,
        grnCount: 0,
        acceptedQty: 0,
        rejectedQty: 0,
        acceptedSpend: 0,
        rejectedValue: 0,
        varianceTotal: 0
      };
      total.grnCount += 1;
      total.acceptedQty += acceptedQty;
      total.rejectedQty += rejectedQty;
      total.acceptedSpend += acceptedSpend;
      total.rejectedValue += rejectedValue;
      total.varianceTotal += varianceTotal;
      vendorTotals.set(note.vendorId, total);
    });

    const vendorSpendRows = [
      ['Vendor', 'GRNs', 'Accepted Qty', 'Rejected Qty', 'Accepted Spend (BDT)', 'Rejected Value (BDT)', 'Price Variance (BDT)'],
      ...Array.from(vendorTotals.values()).sort((a, b) => a.vendorName.localeCompare(b.vendorName)).map(total => [
        total.vendorName,
        total.grnCount,
        total.acceptedQty,
        total.rejectedQty,
        Math.round(total.acceptedSpend),
        Math.round(total.rejectedValue),
        Math.round(total.varianceTotal)
      ])
    ];

    return [
      { name: 'Purchase Orders', rows: purchaseOrderRows },
      { name: 'Goods Received', rows: goodsReceivedRows },
      { name: 'Vendor Spend', rows: vendorSpendRows },
      { name: 'Price Variance', rows: priceVarianceRows }
    ];
  }

  function buildStockLedgerReportSheets(period) {
    const inventory = getInventory();
    const inventoryById = new Map(inventory.map(item => [item.id, item]));
    const ledger = getStockLedger().filter(entry => recordMatchesReportPeriod(entry, 'timestamp', period));
    const ledgerRows = [
      ['Date / Time', 'Inventory Item', 'Transaction Type', 'Reference', 'Qty Change', 'Balance Before', 'Balance After', 'Performed By', 'Note'],
      ...ledger.map(entry => {
        const item = inventoryById.get(entry.inventoryId);
        const unit = item?.unit || '';
        return [
          entry.timestamp ? new Date(entry.timestamp).toLocaleString() : '',
          item?.name || entry.inventoryId || '',
          entry.type || '',
          entry.refNumber || '',
          `${Number(entry.qtyChange || 0)} ${unit}`.trim(),
          `${Number(entry.balanceBefore || 0)} ${unit}`.trim(),
          `${Number(entry.balanceAfter || 0)} ${unit}`.trim(),
          entry.performedBy || '',
          entry.note || ''
        ];
      })
    ];
    const negativeRows = [
      ['Record Type', 'Date / Time', 'Inventory Item', 'Transaction Type', 'Reference', 'Qty Change', 'Balance Before', 'Balance After', 'Performed By', 'Note']
    ];
    ledger.filter(entry => Number(entry.balanceBefore) < 0 || Number(entry.balanceAfter) < 0).forEach(entry => {
      const item = inventoryById.get(entry.inventoryId);
      const unit = item?.unit || '';
      negativeRows.push([
        'Negative-balance movement',
        entry.timestamp ? new Date(entry.timestamp).toLocaleString() : '',
        item?.name || entry.inventoryId || '',
        entry.type || '',
        entry.refNumber || '',
        `${Number(entry.qtyChange || 0)} ${unit}`.trim(),
        `${Number(entry.balanceBefore || 0)} ${unit}`.trim(),
        `${Number(entry.balanceAfter || 0)} ${unit}`.trim(),
        entry.performedBy || '',
        entry.note || ''
      ]);
    });
    inventory.filter(item => Number(item.qty) < 0).forEach(item => {
      negativeRows.push([
        'Current negative balance',
        new Date().toLocaleString(),
        item.name || item.id || '',
        'CURRENT_BALANCE',
        '',
        '',
        '',
        `${Number(item.qty)} ${item.unit || ''}`.trim(),
        '',
        'Current stock remains negative; use sales, GRNs, voids, or audited adjustments to change it.'
      ]);
    });
    return [
      { name: 'Stock Ledger', rows: ledgerRows },
      { name: 'Negative Stock Audit', rows: negativeRows }
    ];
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
      tbody.innerHTML = `<tr><td colspan="6" class="py-8 text-center text-neutral-500 text-sm">No recorded activity during this period.</td></tr>`;
      return;
    }

    tbody.innerHTML = events.map(event => {
      const dateText = new Date(event.occurredAt).toLocaleString();
      const roleLabel = event.role === 'admin' ? 'Admin' : event.role === 'manager' ? 'Manager' : event.role === 'sales' ? 'Sales' : '—';
      const orderTotal = event.action === 'order-voided' ? formatMoney(Number(event.total || 0)) : '—';
      return `
        <tr class="hover:bg-white/[0.02]">
          <td class="py-3 px-4 text-xs text-neutral-400 whitespace-nowrap">${escapeHtml(dateText)}</td>
          <td class="py-3 px-4 text-xs text-white">${escapeHtml(event.staffId || '—')} <span class="text-neutral-500">(${roleLabel})</span></td>
          <td class="py-3 px-4 text-xs text-amber-300">${escapeHtml(getAuditActionLabel(event.action))}</td>
          <td class="py-3 px-4 text-xs text-gold-400">${escapeHtml(event.orderId || '—')}</td>
          <td class="py-3 px-4 text-xs text-neutral-300">${escapeHtml([formatAuditItems(event.items), formatAuditDetails(event.details)].filter(Boolean).join(' • ')) || '—'}</td>
          <td class="py-3 px-4 text-right text-xs text-white">${orderTotal}</td>
        </tr>
      `;
    }).join('');
  }

  function renderSalesPerformance() {
    if (state.role !== 'sales') return;

    const today = new Date();
    const todayKey = getLocalDateKey(today);
    const currentStart = getLocalDateKey(new Date(today.getFullYear(), today.getMonth(), 1));
    const elapsedDays = today.getDate();
    const previousMonthDays = new Date(today.getFullYear(), today.getMonth(), 0).getDate();
    const comparisonDays = Math.min(elapsedDays, previousMonthDays);
    const previousStart = getLocalDateKey(new Date(today.getFullYear(), today.getMonth() - 1, 1));
    const previousEnd = getLocalDateKey(new Date(today.getFullYear(), today.getMonth() - 1, comparisonDays));
    const scopedOrders = getOrders()
    .filter(order => order.soldBy === state.staffId && order.status !== 'voided' && order.createdAt)
    .map(order => ({
      date: getLocalDateKey(order.createdAt),
      total: Math.max(0, Number(order.total || 0) - Number(order.refundedAmount || 0))
    }));

    const summarize = (start, end) => scopedOrders.reduce((summary, order) => {
    if (order.date >= start && order.date <= end && order.total > 0) {
      summary.total += order.total;
      summary.orders += 1;
    }
    return summary;
    }, { total: 0, orders: 0 });

    const current = summarize(currentStart, todayKey);
    const previous = summarize(previousStart, previousEnd);
    const formatShortDate = dateKey => new Date(`${dateKey}T12:00:00`).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric'
    });

    document.getElementById('salesCurrentPeriodLabel').textContent =
    `${today.toLocaleDateString(undefined, { month: 'long' })} to date`;
    document.getElementById('salesCurrentPeriodTotal').textContent = formatMoney(current.total);
    document.getElementById('salesCurrentPeriodOrders').textContent =
    `${current.orders} ${current.orders === 1 ? 'order' : 'orders'}`;
    document.getElementById('salesPreviousPeriodLabel').textContent =
    `Same dates · ${new Date(today.getFullYear(), today.getMonth() - 1, 1).toLocaleDateString(undefined, { month: 'long' })}`;
    document.getElementById('salesPreviousPeriodTotal').textContent = formatMoney(previous.total);
    document.getElementById('salesPreviousPeriodOrders').textContent =
    `${previous.orders} ${previous.orders === 1 ? 'order' : 'orders'}`;

    const changeEl = document.getElementById('salesPeriodChange');
    const changeNoteEl = document.getElementById('salesPeriodChangeNote');
    changeEl.classList.remove('text-emerald-300', 'text-red-300', 'text-white');
    if (previous.total > 0) {
    const changePct = ((current.total - previous.total) / previous.total) * 100;
    const difference = current.total - previous.total;
    changeEl.textContent = `${changePct > 0 ? '+' : ''}${changePct.toFixed(1)}%`;
    changeEl.classList.add(changePct > 0 ? 'text-emerald-300' : changePct < 0 ? 'text-red-300' : 'text-white');
    changeNoteEl.textContent = `${difference >= 0 ? '+' : '-'}${formatMoney(Math.abs(difference))} vs. last month`;
    } else if (current.total > 0) {
    changeEl.textContent = 'New sales';
    changeEl.classList.add('text-emerald-300');
    changeNoteEl.textContent = 'No sales in the comparison period';
    } else {
    changeEl.textContent = '—';
    changeEl.classList.add('text-white');
    changeNoteEl.textContent = 'No sales in either period';
    }

    const chartEnd = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const chartStart = new Date(chartEnd);
    chartStart.setDate(chartStart.getDate() - 29);
    const chartStartKey = getLocalDateKey(chartStart);
    const dailyTotals = new Map();
    scopedOrders.forEach(order => {
    if (order.date >= chartStartKey && order.date <= todayKey) {
      dailyTotals.set(order.date, (dailyTotals.get(order.date) || 0) + order.total);
    }
    });

    const days = [];
    for (let offset = 0; offset < 30; offset += 1) {
    const day = new Date(chartStart);
    day.setDate(chartStart.getDate() + offset);
    const date = getLocalDateKey(day);
    days.push({ date, total: dailyTotals.get(date) || 0 });
    }
    const maxDailyTotal = Math.max(0, ...days.map(day => day.total));
    document.getElementById('salesTrendChartRange').textContent =
    `${formatShortDate(chartStartKey)} – ${formatShortDate(todayKey)}`;
    document.getElementById('salesPerformanceSubtitle').textContent =
    `Compares this month's sales to the same number of days last month.`;
    document.getElementById('salesPerformanceRange').textContent =
    `${formatShortDate(currentStart)} – ${formatShortDate(todayKey)} vs. ${formatShortDate(previousStart)} – ${formatShortDate(previousEnd)}`;
    document.getElementById('salesTrendBars').innerHTML = days.map(day => {
    const height = maxDailyTotal ? Math.max(4, Math.round((day.total / maxDailyTotal) * 100)) : 2;
    const opacity = day.total ? '1' : '0.25';
    return `<span class="block w-full rounded-t bg-gold-400 hover:bg-gold-300 transition-colors" style="height:${height}%;opacity:${opacity}" title="${escapeHtml(formatShortDate(day.date))}: ${escapeHtml(formatMoney(day.total))}" aria-label="${escapeHtml(formatShortDate(day.date))}: ${escapeHtml(formatMoney(day.total))}"></span>`;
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

    renderSalesPerformance();
    renderAuditReport();
    if (window.RihlaReportsUI) window.RihlaReportsUI.render();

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
      workbookSheets.push(
        buildActivityLogSheet(getAuditEventsForReport()),
        ...buildPurchaseReportSheets(period),
        ...buildStockLedgerReportSheets(period)
      );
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

  function renderManagerAccounts() {
    if (state.role !== 'admin') return;
    const container = document.getElementById('managerAccountsList');
    const accounts = getAccountsConfig();
    if (!accounts.managerUsers.length) {
      container.innerHTML = `<p class="text-xs text-neutral-500 py-2">No manager accounts configured yet.</p>`;
      return;
    }
    container.innerHTML = accounts.managerUsers.map(user => {
      const active = user.active !== false;
      return `
        <div class="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-dark-500/70 border border-white/5 text-xs">
          <div class="flex items-center gap-2 min-w-0">
            <span class="w-2 h-2 rounded-full ${active ? 'bg-emerald-400' : 'bg-neutral-600'}"></span>
            <span class="font-medium text-white truncate">${escapeHtml(user.id)}</span>
            <span class="text-[10px] px-2 py-0.5 rounded-full border ${active ? 'border-emerald-500/30 text-emerald-300 bg-emerald-500/10' : 'border-white/10 text-neutral-500'}">${active ? 'Active' : 'Disabled'}</span>
          </div>
          <div class="flex items-center gap-3 flex-shrink-0">
            <button type="button" class="manager-toggle-btn text-gold-400 hover:underline" data-id="${escapeHtml(user.id)}">${active ? 'Disable' : 'Enable'}</button>
            <button type="button" class="manager-del-btn text-red-400 hover:underline" data-id="${escapeHtml(user.id)}">Remove</button>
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
      ['Item ID', 'Item Name', 'Category', 'Quantity', 'Unit', 'Min Alert', 'Weighted Avg Unit Cost (BDT)', 'Last Unit Cost (BDT)', 'Stock Value (BDT)', 'Status'],
      ...inventory.map(item => [
        item.id || '',
        item.name || '',
        item.category || '',
        Number(item.qty || 0),
        item.unit || '',
        Number(item.min || 0),
        Number(item.cost || 0),
        Number(item.lastUnitCost ?? item.cost ?? 0),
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

    const allTimePeriod = { mode: 'all', start: null, end: null, label: 'All time' };
    const blob = buildXlsxWorkbook([
      { name: 'Summary', rows: summaryRows, headerRows: summaryHeaderRows },
      { name: 'Orders', rows: orderRows },
      { name: 'Order Items', rows: orderItemRows },
      { name: 'Inventory', rows: inventoryRows },
      { name: 'Menu', rows: menuRows },
      buildActivityLogSheet(getAuditEvents()),
      ...buildPurchaseReportSheets(allTimePeriod),
      ...buildStockLedgerReportSheets(allTimePeriod)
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
          <button type="button" class="menu-edit-btn text-xs text-gold-400 hover:underline mr-3" data-ci="${r.ci}" data-si="${r.si}" data-ii="${r.ii}">Edit Item &amp; Recipe</button>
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
  function switchInventorySubtab(tabName) {
    const allowedTabs = state.role === 'admin'
      ? ['stock', 'stock-ledger', 'purchase-orders', 'grn', 'vendors']
      : state.role === 'manager'
        ? ['purchase-orders', 'grn']
        : state.role === 'sales'
          ? ['purchase-orders', 'grn']
          : [];
    const defaultTab = state.role === 'admin' ? 'stock' : ['manager', 'sales'].includes(state.role) ? 'purchase-orders' : 'grn';
    if (!allowedTabs.includes(tabName)) tabName = defaultTab;
    state.inventorySubtab = tabName;
    document.querySelectorAll('.inventory-subtab').forEach(button => {
      const active = button.dataset.inventoryTab === tabName;
      button.classList.toggle('active', active);
      button.classList.toggle('border-gold-500/40', active);
      button.classList.toggle('bg-gold-500/15', active);
      button.classList.toggle('text-gold-400', active);
      button.classList.toggle('border-white/10', !active);
      button.classList.toggle('text-neutral-400', !active);
    });
    document.querySelectorAll('.inventory-subpanel').forEach(panel => {
      panel.classList.toggle('hidden', panel.id !== `inventory-panel-${tabName}`);
    });

    if (tabName === 'stock') renderInventory();
    if (tabName === 'stock-ledger') renderStockLedger();
    if (tabName === 'purchase-orders') renderPurchaseOrders();
    if (tabName === 'grn') renderGoodsReceivedNotes();
    if (tabName === 'vendors') renderVendors();
  }

  function switchPortalTab(tabName) {
    if (state.role === 'manager' && tabName !== 'inventory') {
      tabName = 'inventory';
    } else if (state.role === 'sales' && !['pos', 'daily', 'inventory'].includes(tabName)) {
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
    if (tabName === 'inventory') {
      switchInventorySubtab(state.role === 'admin' || state.role === 'manager' || state.role === 'sales' ? state.inventorySubtab : 'grn');
    }
    if (tabName === 'daily') renderDailyReport();
    if (tabName === 'orders') renderOrders();
    if (tabName === 'menu') renderMenuManager();
    if (tabName === 'settings') {
      renderSalesAccounts();
      renderManagerAccounts();
      renderManagementPasswordStatus();
      renderReceiptPrintSettings();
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
      renderReceiptPrintSettings();
      document.getElementById('credNewId').value = getAccountsConfig().admin.id;
      renderInventory();
      getStockLedger();
      renderOrders();
      renderMenuManager();
      renderSalesAccounts();
      renderManagerAccounts();
      renderPurchaseOrders();
      renderGoodsReceivedNotes();
      renderVendors();
      renderStockLedger();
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
    document.getElementById('inventorySubnav').addEventListener('click', e => {
      const button = e.target.closest('.inventory-subtab');
      if (button) switchInventorySubtab(button.dataset.inventoryTab);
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
        const hideTable = state.orderType === 'Delivery' || state.orderType === 'Third-Party';
        tableInput.classList.toggle('hidden', hideTable);
        if (hideTable) tableInput.value = '';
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
        tableRef: (state.orderType === 'Delivery' || state.orderType === 'Third-Party') ? '' : document.getElementById('orderTableRef').value.trim(),
        customerName: document.getElementById('orderCustomerName').value.trim(),
        customerPhone: document.getElementById('orderCustomerPhone').value.trim(),
        membershipNo: document.getElementById('orderMembershipNo').value.trim(),
        guests: Math.max(1, Math.round(Number(document.getElementById('orderGuests')?.value || 1))),
        paymentMethod: state.paymentMethod,
        paymentSplits: [{ method: state.paymentMethod, amount: totals.total }],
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
      orders.unshift(order);
      const stockMovements = recipeResult.stockMovements.map(movement => ({
        ...movement,
        refNumber: order.id,
        note: `Recipe ingredients deducted for sale ${order.id}.`
      }));
      const updates = {
        [STORAGE_KEYS.orders]: orders,
        [STORAGE_KEYS.stockLedger]: appendStockLedgerEntries(getStockLedger(), stockMovements)
      };
      if (recipeResult.deductions.length) {
        updates[STORAGE_KEYS.inventory] = recipeResult.updatedInventory;
      }
      const saved = commitStorageUpdates(updates, null, 'The sale and stock deduction could not be saved.');
      if (!saved) return;
      state.cart = [];
      document.getElementById('orderTableRef').value = '';
      document.getElementById('orderCustomerName').value = '';
      document.getElementById('orderCustomerPhone').value = '';
      document.getElementById('orderMembershipNo').value = '';
      if (document.getElementById('orderGuests')) document.getElementById('orderGuests').value = '1';
      document.getElementById('cartDiscountPct').value = '0';
      renderCart();
      renderDailyReport();
      if (state.role === 'admin') {
        renderInventory();
        renderStockLedger();
      }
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
      const existingItem = items.find(item => item.id === editId);
      if (editId && !existingItem) {
        showToast('This inventory item no longer exists.');
        return;
      }
      const payload = {
        id: editId || `inv-${Date.now()}`,
        name: document.getElementById('invItemName').value.trim(),
        category: document.getElementById('invItemCategory').value,
        unit: document.getElementById('invItemUnit').value,
        qty: existingItem ? Number(existingItem.qty || 0) : 0,
        min: Math.max(0, Number(document.getElementById('invItemMin').value)),
        cost: Number(existingItem?.cost || 0),
        ...(existingItem?.lastUnitCost !== undefined ? { lastUnitCost: Number(existingItem.lastUnitCost) } : {})
      };

      if (editId) {
        const idx = items.findIndex(i => i.id === editId);
        if (items[idx].unit !== payload.unit && getMenuItemsUsingIngredient(editId).length) {
          showToast('Remove this ingredient from linked recipes before changing its stock unit.');
          return;
        }
        items[idx] = { ...items[idx], ...payload };
      } else {
        items.unshift(payload);
      }
      writeStorage(STORAGE_KEYS.inventory, items);
      document.getElementById('inventoryModal').classList.add('hidden');
      renderInventory();
      renderStockLedger();
      showToast(editId ? 'Stock item updated.' : 'Stock item added.');
    });

    document.getElementById('inventoryTableBody').addEventListener('click', e => {
      if (state.role !== 'admin') return;
      const viewLedgerBtn = e.target.closest('.inv-view-ledger-btn');
      if (viewLedgerBtn) {
        state.stockLedgerFilterInventoryId = viewLedgerBtn.dataset.id;
        switchInventorySubtab('stock-ledger');
        return;
      }
      const adjustStockBtn = e.target.closest('.inv-adjust-stock-btn');
      if (adjustStockBtn) {
        openStockAdjustment(adjustStockBtn.dataset.id);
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
        if (getStockLedger().some(entry => entry.inventoryId === delBtn.dataset.id)) {
          showToast('This item has stock history and cannot be deleted. Keep it inactive by renaming it if it is no longer used.');
          return;
        }
        const items = getInventory().filter(i => i.id !== delBtn.dataset.id);
        writeStorage(STORAGE_KEYS.inventory, items);
        renderInventory();
        renderStockLedger();
        showToast('Stock item removed.');
      }
    });
    document.getElementById('stockLedgerItemFilter').addEventListener('change', e => {
      state.stockLedgerFilterInventoryId = e.target.value;
      renderStockLedger();
    });

    // Vendors, purchase orders, and receiving
    document.getElementById('addVendorBtn').addEventListener('click', () => openVendorModal());
    document.getElementById('cancelVendorModal').addEventListener('click', () => {
      document.getElementById('vendorModal').classList.add('hidden');
    });
    document.getElementById('vendorForm').addEventListener('submit', e => {
      e.preventDefault();
      saveVendor();
    });
    document.getElementById('vendorsTableBody').addEventListener('click', e => {
      if (state.role !== 'admin') return;
      const editButton = e.target.closest('.vendor-edit-btn');
      if (editButton) {
        const vendor = getVendors().find(item => item.id === editButton.dataset.id);
        if (vendor) openVendorModal(vendor);
        return;
      }
      const deleteButton = e.target.closest('.vendor-delete-btn');
      if (!deleteButton) return;
      if (vendorIsReferenced(deleteButton.dataset.id)) {
        showToast('This vendor is used by purchase or receiving records and cannot be deleted.');
        return;
      }
      if (!window.confirm('Delete this vendor?')) return;
      writeStorage(STORAGE_KEYS.vendors, getVendors().filter(vendor => vendor.id !== deleteButton.dataset.id));
      renderVendors();
      showToast('Vendor deleted.');
    });

    document.getElementById('createPurchaseOrderBtn').addEventListener('click', () => openPurchaseOrderModal());
    document.getElementById('reorderLowStockBtn').addEventListener('click', () => {
      if (!['admin', 'manager', 'sales'].includes(state.role)) return;
      const lowItems = getInventory().filter(item => Number(item.qty) <= Number(item.min));
      if (!lowItems.length) {
        showToast('No stock items are at or below their minimum level.');
        return;
      }
      const suggestedItems = lowItems.map(item => ({
        inventoryId: item.id,
        orderedQty: Math.max(Number(item.min) - Number(item.qty), 1),
        unitCost: Number(item.lastUnitCost ?? item.cost ?? 0),
        receivedQty: 0
      }));
      openPurchaseOrderModal(suggestedItems);
    });
    document.getElementById('cancelPurchaseOrderModal').addEventListener('click', () => {
      document.getElementById('purchaseOrderModal').classList.add('hidden');
    });
    document.getElementById('addPurchaseOrderItemBtn').addEventListener('click', () => {
      if (!['admin', 'manager', 'sales'].includes(state.role)) return;
      const items = Array.from(document.querySelectorAll('#purchaseOrderItems .purchase-order-item-row'), row => ({
        inventoryId: row.querySelector('.po-item-inventory').value,
        orderedQty: row.querySelector('.po-item-qty').value,
        unitCost: row.querySelector('.po-item-cost').value
      }));
      items.push({ inventoryId: '', orderedQty: '', unitCost: '' });
      renderPurchaseOrderItems(items);
    });
    document.getElementById('purchaseOrderItems').addEventListener('click', e => {
      const removeButton = e.target.closest('.po-item-remove');
      if (!removeButton) return;
      removeButton.closest('.purchase-order-item-row').remove();
    });
    document.getElementById('purchaseOrderItems').addEventListener('change', e => {
      const select = e.target.closest('.po-item-inventory');
      if (!select) return;
      const inventoryItem = getInventory().find(item => item.id === select.value);
      const row = select.closest('.purchase-order-item-row');
      row.querySelector('.po-item-unit').textContent = inventoryItem?.unit || 'Unit';
      const costInput = row.querySelector('.po-item-cost');
      if (!costInput.value) costInput.value = inventoryItem ? Number(inventoryItem.lastUnitCost ?? inventoryItem.cost ?? 0) : '';
    });
    document.getElementById('purchaseOrderForm').addEventListener('submit', e => {
      e.preventDefault();
      if (!['admin', 'manager', 'sales'].includes(state.role)) return;
      savePurchaseOrder(e.submitter?.dataset.poAction || 'draft');
    });
    document.getElementById('cancelPoReturn').addEventListener('click', () => {
      document.getElementById('poReturnModal').classList.add('hidden');
    });
    document.getElementById('poReturnForm').addEventListener('submit', e => {
      e.preventDefault();
      returnPurchaseOrderToRequester(
        document.getElementById('poReturnId').value,
        document.getElementById('poReturnNote').value
      );
    });
    document.getElementById('poStatusFilter').addEventListener('change', renderPurchaseOrders);
    document.getElementById('purchaseOrdersTableBody').addEventListener('click', e => {
      if (!['admin', 'manager', 'sales'].includes(state.role)) return;
      const button = e.target.closest('button[data-id]');
      if (!button) return;
      const order = getPurchaseOrders().find(item => item.id === button.dataset.id);
      if (!order) return;
      if (button.classList.contains('po-edit-btn') && order) {
        openPurchaseOrderModal([], order);
      } else if (button.classList.contains('po-submit-btn')) {
        submitPurchaseOrderForApproval(button.dataset.id);
      } else if (button.classList.contains('po-issue-btn')) {
        issuePurchaseOrder(button.dataset.id);
      } else if (button.classList.contains('po-manager-approve-btn')) {
        approveSalesPurchaseRequest(button.dataset.id);
      } else if (button.classList.contains('po-return-btn')) {
        openPurchaseOrderReturnModal(button.dataset.id);
      } else if (button.classList.contains('po-delete-btn')) {
        deletePurchaseOrder(button.dataset.id);
      } else if (button.classList.contains('po-cancel-btn')) {
        cancelPurchaseOrder(button.dataset.id);
      } else if (button.classList.contains('po-receive-btn')) {
        switchPortalTab('inventory');
        switchInventorySubtab('grn');
        openGoodsReceivedModal(button.dataset.id);
      }
    });

    document.getElementById('createDirectGrnBtn').addEventListener('click', () => openGoodsReceivedModal());
    document.getElementById('addDirectGrnItemBtn').addEventListener('click', () => {
      if (document.getElementById('goodsReceivedPoId').value) return;
      document.getElementById('goodsReceivedItems').insertAdjacentHTML('beforeend', renderDirectGrnItemRow());
    });
    document.getElementById('cancelGoodsReceivedModal').addEventListener('click', () => {
      state.activeGrnPurchaseOrderId = null;
      document.getElementById('goodsReceivedModal').classList.add('hidden');
    });
    document.getElementById('goodsReceivedItems').addEventListener('click', e => {
      const removeButton = e.target.closest('.grn-item-remove');
      if (removeButton) removeButton.closest('.grn-item-row').remove();
    });
    document.getElementById('goodsReceivedItems').addEventListener('input', e => {
      const row = e.target.closest('.grn-item-row');
      if (row && e.target.classList.contains('grn-unit-cost')) updateGrnVariance(row);
    });
    document.getElementById('goodsReceivedItems').addEventListener('change', e => {
      const select = e.target.closest('.grn-inventory-select');
      if (!select) return;
      const row = select.closest('.grn-item-row');
      const inventoryItem = getInventory().find(item => item.id === select.value);
      const referenceCost = Number(inventoryItem?.lastUnitCost ?? inventoryItem?.cost ?? 0);
      row.dataset.unit = inventoryItem?.unit || '';
      row.dataset.referenceCost = String(referenceCost);
      const costInput = row.querySelector('.grn-unit-cost');
      costInput.value = inventoryItem ? String(referenceCost) : '';
      updateGrnVariance(row);
    });
    document.getElementById('goodsReceivedForm').addEventListener('submit', e => {
      e.preventDefault();
      if (!['admin', 'sales', 'manager'].includes(state.role)) return;
      const payload = collectGoodsReceivedSubmission();
      if (!payload) return;
      if (state.role === 'sales') {
        requestManagementApproval({ type: 'submit-grn', payload });
      } else {
        submitGoodsReceivedNote(payload);
      }
    });
    document.getElementById('goodsReceivedTableBody').addEventListener('click', e => {
      if (state.role !== 'admin') return;
      const button = e.target.closest('.grn-adjust-btn');
      if (button) openGrnAdjustment(button.dataset.id);
    });
    document.getElementById('cancelGrnAdjustment').addEventListener('click', () => {
      document.getElementById('grnAdjustmentModal').classList.add('hidden');
    });
    document.getElementById('grnAdjustmentForm').addEventListener('submit', e => {
      e.preventDefault();
      saveGrnAdjustment();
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
      const refBtn = e.target.closest('.ord-refund-btn');
      if (refBtn) {
        openRefundModal(refBtn.dataset.id);
        return;
      }
      const delBtn = e.target.closest('.ord-del-btn');
      if (delBtn) {
        voidOrder(delBtn.dataset.id);
      }
    });

    // Refund, Physical Count, Labor Cost & Test Sandbox controls
    document.getElementById('openPhysicalCountBtn')?.addEventListener('click', openPhysicalCountModal);
    document.getElementById('cancelPhysicalCountModal')?.addEventListener('click', () => {
      document.getElementById('physicalCountModal').classList.add('hidden');
    });
    document.getElementById('physicalCountForm')?.addEventListener('submit', e => {
      e.preventDefault();
      submitPhysicalCount();
    });

    document.getElementById('cancelRefundModal')?.addEventListener('click', () => {
      document.getElementById('refundModal').classList.add('hidden');
    });
    document.getElementById('refundForm')?.addEventListener('submit', e => {
      e.preventDefault();
      submitRefund();
    });

    document.getElementById('cancelLaborModal')?.addEventListener('click', () => {
      document.getElementById('laborCostModal').classList.add('hidden');
    });
    document.getElementById('laborCostForm')?.addEventListener('submit', e => {
      e.preventDefault();
      submitLaborEntry();
    });

    document.getElementById('resetTestSandboxBtn')?.addEventListener('click', () => {
      if (!state.isTestMode) return;
      if (!window.confirm('Reset all test sandbox data back to the 14-day seeded dataset?')) return;
      seedTestSandboxData(true);
      initWorkspace();
      showToast('Test sandbox reset with fresh sample transactions.');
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

      const isPerPerson = rawPriceInput.toLowerCase().includes('person');
      if (rawPriceInput.includes('/') && !isPerPerson) {
        showToast('Create a separate menu item for each size/variant so each has its own recipe.');
        return;
      }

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
        price: rawPriceInput,
        recipe,
        recipeLocked: document.getElementById('menuRecipeLocked').value === 'true'
      };
      if (priceLabel) newItem.priceLabel = priceLabel;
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
    document.getElementById('printReceiptBtn').addEventListener('click', () => {
      applyReceiptPrintSettings();
      window.print();
    });

    // Settings: receipt print layout
    document.getElementById('receiptPaperFormat').addEventListener('change', event => {
      document.getElementById('receiptCustomWidthMm').disabled = event.target.value !== 'custom';
      updateReceiptPrintMarginLimit();
      updateReceiptSettingsPreview();
    });
    document.getElementById('receiptCustomWidthMm').addEventListener('input', () => {
      updateReceiptPrintMarginLimit();
      updateReceiptSettingsPreview();
    });
    document.getElementById('receiptMarginMm').addEventListener('input', updateReceiptSettingsPreview);
    document.getElementById('receiptFontSizePt').addEventListener('input', updateReceiptSettingsPreview);
    document.querySelectorAll('[data-receipt-field-toggle]').forEach(input => {
      input.addEventListener('change', updateReceiptSettingsPreview);
    });
    document.getElementById('saveReceiptPrintSettingsBtn').addEventListener('click', () => {
      if (state.role !== 'admin') return;
      const current = getBillingSettings();
      const format = document.getElementById('receiptPaperFormat').value;
      const customWidth = document.getElementById('receiptCustomWidthMm');
      const margin = document.getElementById('receiptMarginMm');
      const fontSize = document.getElementById('receiptFontSizePt');
      if (format === 'custom' && !customWidth.reportValidity()) return;
      if (!margin.reportValidity() || !fontSize.reportValidity()) return;
      writeStorage(STORAGE_KEYS.settings, {
        ...current,
        receiptPaperFormat: format,
        receiptCustomWidthMm: Number(customWidth.value),
        receiptMarginMm: Number(margin.value),
        receiptFontSizePt: Number(fontSize.value),
        receiptFields: getReceiptFieldControls()
      });
      applyReceiptPrintSettings();
      updateReceiptSettingsPreview();
      showToast('Receipt print settings saved.');
    });
    document.getElementById('restoreDefaultReceiptSettingsBtn').addEventListener('click', () => {
      if (state.role !== 'admin') return;
      writeStorage(STORAGE_KEYS.settings, {
        ...getBillingSettings(),
        receiptPaperFormat: 'thermal80',
        receiptCustomWidthMm: 80,
        receiptMarginMm: 3,
        receiptFontSizePt: 10,
        receiptFields: { ...DEFAULT_RECEIPT_FIELDS }
      });
      renderReceiptPrintSettings();
      showToast('Default receipt layout restored.');
    });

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
      if (accounts.salesUsers.some(u => u.id === newId) || accounts.managerUsers.some(u => u.id === newId)) {
        showToast('Admin ID cannot match another staff ID.');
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
      if (salesId === accounts.admin.id || accounts.managerUsers.some(user => user.id === salesId)) {
        showToast('Sales ID cannot match another staff ID.');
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

    document.getElementById('addManagerForm').addEventListener('submit', e => {
      e.preventDefault();
      if (state.role !== 'admin') return;
      const accounts = getAccountsConfig();
      const managerId = document.getElementById('newManagerId').value.trim();
      const managerPass = document.getElementById('newManagerPass').value;
      if (!managerId || managerPass.length < 4) {
        showToast('Provide a Manager ID and 4+ char password.');
        return;
      }
      if (managerId === accounts.admin.id || accounts.salesUsers.some(user => user.id === managerId)) {
        showToast('Manager ID cannot match another staff ID.');
        return;
      }
      const existing = accounts.managerUsers.find(user => user.id === managerId);
      if (existing) {
        existing.passHash = hashPass(managerPass);
        existing.active = true;
      } else {
        accounts.managerUsers.push({ id: managerId, passHash: hashPass(managerPass), active: true });
      }
      writeStorage(STORAGE_KEYS.accounts, accounts);
      document.getElementById('addManagerForm').reset();
      renderManagerAccounts();
      showToast(existing ? `Manager ID "${managerId}" password updated.` : `Manager ID "${managerId}" created.`);
    });

    document.getElementById('managerAccountsList').addEventListener('click', e => {
      if (state.role !== 'admin') return;
      const accounts = getAccountsConfig();
      const toggleButton = e.target.closest('.manager-toggle-btn');
      if (toggleButton) {
        const user = accounts.managerUsers.find(item => item.id === toggleButton.dataset.id);
        if (user) {
          user.active = user.active === false;
          writeStorage(STORAGE_KEYS.accounts, accounts);
          renderManagerAccounts();
          showToast(`Manager ID "${user.id}" ${user.active ? 'enabled' : 'disabled'}.`);
        }
        return;
      }
      const deleteButton = e.target.closest('.manager-del-btn');
      if (deleteButton) {
        accounts.managerUsers = accounts.managerUsers.filter(item => item.id !== deleteButton.dataset.id);
        writeStorage(STORAGE_KEYS.accounts, accounts);
        renderManagerAccounts();
        showToast(`Manager ID "${deleteButton.dataset.id}" removed.`);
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
      writeStorage(STORAGE_KEYS.settings, { ...getBillingSettings(), vatPct, servicePct });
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
        menuData: getCurrentMenuData(),
        vendors: getVendors(),
        purchaseOrders: getPurchaseOrders(),
        goodsReceivedNotes: getGoodsReceivedNotes(),
        stockLedger: getStockLedger(),
        refunds: getRefunds(),
        laborCosts: getLaborEntries(),
        physicalCounts: getPhysicalCounts()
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
          writeStorage(STORAGE_KEYS.vendors, Array.isArray(data.vendors) ? data.vendors : []);
          writeStorage(STORAGE_KEYS.purchaseOrders, Array.isArray(data.purchaseOrders) ? data.purchaseOrders : []);
          writeStorage(STORAGE_KEYS.goodsReceivedNotes, Array.isArray(data.goodsReceivedNotes) ? data.goodsReceivedNotes : []);
          writeStorage(STORAGE_KEYS.stockLedger, Array.isArray(data.stockLedger) ? data.stockLedger : []);
          if (Array.isArray(data.refunds)) writeStorage(STORAGE_KEYS.refunds, data.refunds);
          if (Array.isArray(data.laborCosts)) writeStorage(STORAGE_KEYS.labor, data.laborCosts);
          if (Array.isArray(data.physicalCounts)) writeStorage(STORAGE_KEYS.physicalCounts, data.physicalCounts);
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
      if (e.key === STORAGE_KEYS.inventory) {
        renderInventory();
      }
      if (e.key === STORAGE_KEYS.vendors) {
        renderVendors();
        renderPurchaseOrders();
        renderGoodsReceivedNotes();
      }
      if (e.key === STORAGE_KEYS.purchaseOrders) renderPurchaseOrders();
      if (e.key === STORAGE_KEYS.goodsReceivedNotes) renderGoodsReceivedNotes();
      if (e.key === STORAGE_KEYS.stockLedger) renderStockLedger();
    });
  }

  // ==========================================
  // REFUNDS, PHYSICAL COUNTS & LABOR COSTING
  // ==========================================
  function openRefundModal(orderId) {
    if (state.role !== 'admin') return;
    const order = getOrders().find(o => o.id === orderId);
    if (!order) {
      showToast('Order not found.');
      return;
    }
    const alreadyRefunded = Number(order.refundedAmount || 0);
    const maxRefundable = Math.max(0, Number(order.total || 0) - alreadyRefunded);
    if (maxRefundable <= 0) {
      showToast(`Order ${order.id} has already been fully refunded.`);
      return;
    }
    document.getElementById('refundForm').reset();
    document.getElementById('refundOrderId').value = order.id;
    document.getElementById('refundModalMeta').textContent = `${order.id} • Total ${formatMoney(order.total)} • Remaining refundable: ${formatMoney(maxRefundable)}`;
    const amountInput = document.getElementById('refundAmount');
    amountInput.max = String(maxRefundable);
    amountInput.value = String(maxRefundable);
    document.getElementById('refundModal').classList.remove('hidden');
    amountInput.focus();
  }

  function submitRefund() {
    if (state.role !== 'admin') return;
    const orderId = document.getElementById('refundOrderId').value;
    const amount = Number(document.getElementById('refundAmount').value);
    const reason = document.getElementById('refundReason').value.trim();
    const orders = getOrders();
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    const alreadyRefunded = Number(order.refundedAmount || 0);
    const maxRefundable = Math.max(0, Number(order.total || 0) - alreadyRefunded);
    if (!Number.isFinite(amount) || amount <= 0 || amount > maxRefundable) {
      showToast(`Refund amount must be between ৳ 1 and ${formatMoney(maxRefundable)}.`);
      return;
    }
    if (!reason) {
      showToast('Please enter a refund reason.');
      return;
    }

    const nextRefunded = Number((alreadyRefunded + amount).toFixed(2));
    order.refundedAmount = nextRefunded;
    order.status = nextRefunded >= Number(order.total || 0) ? 'refunded' : 'partially_refunded';

    const refunds = getRefunds();
    refunds.unshift({
      id: createRecordId('ref'),
      orderId: order.id,
      refundType: order.status === 'refunded' ? 'full' : 'partial',
      amount,
      paymentMethod: order.paymentMethod || 'Cash',
      reason,
      soldBy: order.soldBy || '',
      refundedBy: state.staffId || 'admin',
      refundedAt: new Date().toISOString()
    });

    const saved = commitStorageUpdates({
      [STORAGE_KEYS.orders]: orders,
      [STORAGE_KEYS.refunds]: refunds
    }, {
      action: 'order-refunded',
      items: order.items || [],
      order,
      details: { documentNumber: order.id, reason, refundAmount: amount }
    }, 'The refund could not be saved.');
    if (!saved) return;

    document.getElementById('refundModal').classList.add('hidden');
    renderOrders();
    renderDailyReport();
    showToast(`Refund of ${formatMoney(amount)} recorded for ${order.id}.`);
  }

  function openPhysicalCountModal() {
    if (state.role !== 'admin') return;
    const inventory = getInventory();
    if (!inventory.length) {
      showToast('Add inventory items before recording a physical count.');
      return;
    }
    document.getElementById('physicalCountNotes').value = '';
    document.getElementById('physicalCountItems').innerHTML = inventory.map(item => `
      <div class="physical-count-row grid grid-cols-[minmax(0,1fr)_5.5rem_6.5rem_4rem] items-center gap-2 rounded-xl border border-white/10 bg-dark-500/60 px-3 py-2 text-xs" data-id="${escapeHtml(item.id)}">
        <span class="font-medium text-white truncate">${escapeHtml(item.name)}</span>
        <span class="text-neutral-400 text-right">${Number(item.qty || 0)} ${escapeHtml(item.unit)}</span>
        <input type="number" step="any" min="0" value="${Number(item.qty || 0)}" class="pc-actual-qty px-2.5 py-1.5 rounded-lg text-xs text-right" aria-label="Counted quantity for ${escapeHtml(item.name)}">
        <span class="text-neutral-500">${escapeHtml(item.unit)}</span>
      </div>
    `).join('');
    document.getElementById('physicalCountModal').classList.remove('hidden');
  }

  function submitPhysicalCount() {
    if (state.role !== 'admin') return;
    const inventory = getInventory();
    const updatedInventory = inventory.map(item => ({ ...item }));
    const invById = new Map(updatedInventory.map(item => [item.id, item]));
    const countNumber = createDocumentNumber('CNT', getPhysicalCounts(), 'countNumber');
    const notes = document.getElementById('physicalCountNotes').value.trim();
    const countItems = [];
    const movements = [];

    for (const row of document.querySelectorAll('#physicalCountItems .physical-count-row')) {
      const invItem = invById.get(row.dataset.id);
      if (!invItem) continue;
      const actualQty = Number(row.querySelector('.pc-actual-qty').value);
      if (!Number.isFinite(actualQty) || actualQty < 0) {
        showToast(`Enter a valid non-negative count for ${invItem.name}.`);
        return;
      }
      const systemQty = Number(invItem.qty || 0);
      const varianceQty = Number((actualQty - systemQty).toFixed(6));
      countItems.push({
        inventoryId: invItem.id,
        itemName: invItem.name,
        unit: invItem.unit,
        systemQty,
        countedQty: actualQty,
        varianceQty,
        unitCost: Number(invItem.cost ?? invItem.lastUnitCost ?? 0)
      });
      if (Math.abs(varianceQty) >= 0.000001) {
        invItem.qty = actualQty;
        movements.push({
          inventoryId: invItem.id,
          type: 'PHYSICAL_COUNT',
          refNumber: countNumber,
          qtyChange: varianceQty,
          balanceBefore: systemQty,
          balanceAfter: actualQty,
          note: notes || `Physical count ${countNumber} (${varianceQty > 0 ? '+' : ''}${varianceQty} ${invItem.unit})`
        });
      }
    }

    const counts = getPhysicalCounts();
    counts.unshift({
      id: createRecordId('cnt'),
      countNumber,
      countedBy: state.staffId || 'admin',
      countedAt: new Date().toISOString(),
      notes,
      items: countItems
    });

    const updates = {
      [STORAGE_KEYS.physicalCounts]: counts
    };
    if (movements.length) {
      updates[STORAGE_KEYS.inventory] = updatedInventory;
      updates[STORAGE_KEYS.stockLedger] = appendStockLedgerEntries(getStockLedger(), movements);
    }

    const saved = commitStorageUpdates(updates, {
      action: 'inventory-adjustment',
      items: countItems.filter(i => Math.abs(i.varianceQty) >= 0.000001).map(i => ({
        inventoryId: i.inventoryId,
        name: i.itemName,
        unit: i.unit,
        qty: i.varianceQty,
        price: i.unitCost
      })),
      details: { documentNumber: countNumber, notes: notes || 'Physical stock count' }
    }, 'The physical stock count could not be saved.');
    if (!saved) return;

    document.getElementById('physicalCountModal').classList.add('hidden');
    renderInventory();
    renderStockLedger();
    renderDailyReport();
    showToast(`${countNumber} recorded (${movements.length} variance adjustment${movements.length === 1 ? '' : 's'}).`);
  }

  function openLaborModal() {
    if (state.role !== 'admin') return;
    document.getElementById('laborCostForm').reset();
    document.getElementById('laborShiftDate').value = getLocalDateKey();
    document.getElementById('laborStaffCount').value = '5';
    document.getElementById('laborCostModal').classList.remove('hidden');
    document.getElementById('laborAmount').focus();
  }

  function submitLaborEntry() {
    if (state.role !== 'admin') return;
    const shiftDate = document.getElementById('laborShiftDate').value;
    const department = document.getElementById('laborDepartment').value;
    const staffCount = Math.max(1, Math.round(Number(document.getElementById('laborStaffCount').value || 1)));
    const laborCost = Number(document.getElementById('laborAmount').value);
    const notes = document.getElementById('laborNotes').value.trim();

    if (!shiftDate || !Number.isFinite(laborCost) || laborCost < 0) {
      showToast('Enter a valid shift date and labor cost.');
      return;
    }

    const entries = getLaborEntries();
    entries.unshift({
      id: createRecordId('labor'),
      shiftDate,
      department,
      staffCount,
      laborCost,
      notes,
      recordedBy: state.staffId || 'admin',
      createdAt: new Date().toISOString()
    });
    writeStorage(STORAGE_KEYS.labor, entries);
    document.getElementById('laborCostModal').classList.add('hidden');
    renderDailyReport();
    showToast(`Labor cost (${formatMoney(laborCost)}) recorded for ${shiftDate}.`);
  }

  function deleteLaborEntry(entryId) {
    if (state.role !== 'admin') return;
    const next = getLaborEntries().filter(e => e.id !== entryId);
    writeStorage(STORAGE_KEYS.labor, next);
    renderDailyReport();
    showToast('Labor cost entry removed.');
  }

  window.RihlaPosAPI = {
    getRole: () => state.role,
    getStaffId: () => state.staffId,
    isTestMode: () => state.isTestMode,
    getOrders,
    getRefunds,
    getLaborEntries,
    getPhysicalCounts,
    getInventory,
    getStockLedger,
    getVendors,
    getPurchaseOrders,
    getGoodsReceivedNotes,
    getCashClosings,
    saveCashClosing,
    getAuditEvents,
    getCurrentMenuData,
    getBillingSettings,
    formatMoney,
    escapeHtml,
    showToast,
    showReceipt,
    voidOrder,
    openRefundModal,
    openPhysicalCountModal,
    openLaborModal,
    deleteLaborEntry,
    openMenuItemModal,
    buildXlsxWorkbook,
    requestManagementApproval
  };

  // Resume session if already unlocked in this tab
  try {
    const rawSession = sessionStorage.getItem(STORAGE_KEYS.session);
    if (rawSession) {
      const parsed = JSON.parse(rawSession);
      const accounts = getAccountsConfig();
      const validTest = parsed.isTest && parsed.staffId === DEFAULT_TEST.id;
      const validAdmin = !parsed.isTest && parsed.role === 'admin' && parsed.staffId === accounts.admin.id;
      const validSales = !parsed.isTest && parsed.role === 'sales' && accounts.salesUsers.some(u => u.active !== false && u.id === parsed.staffId);
      const validManager = !parsed.isTest && parsed.role === 'manager' && accounts.managerUsers.some(u => u.active !== false && u.id === parsed.staffId);
      if (validTest || validAdmin || validSales || validManager) {
        unlockApp(parsed.staffId, parsed.role, Boolean(parsed.isTest));
      }
    }
  } catch {
    sessionStorage.removeItem(STORAGE_KEYS.session);
  }
})();

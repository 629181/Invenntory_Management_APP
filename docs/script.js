/* ==========================================================================
   Deal It — Interactive Website Logic
   Pure Vanilla JS · Zero Dependencies · GitHub Pages Ready
   ========================================================================== */

(() => {
  'use strict';

  // Currency helper matching Android Locale("en", "IN")
  const formatINR = (value, decimals = 0) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(value);

  /* ------------------------------------------------------------------------
     1. Site Dark / Light Theme Toggle + Sticky Navbar + Mobile Drawer
     ------------------------------------------------------------------------ */
  const htmlEl = document.documentElement;
  const siteThemeToggle = document.getElementById('siteThemeToggle');
  const savedTheme = localStorage.getItem('dealit_site_theme');
  if (savedTheme === 'dark' || savedTheme === 'light') {
    htmlEl.setAttribute('data-theme', savedTheme);
  }

  siteThemeToggle?.addEventListener('click', () => {
    const next = htmlEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    htmlEl.setAttribute('data-theme', next);
    localStorage.setItem('dealit_site_theme', next);
  });

  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar?.classList.toggle('scrolled', window.scrollY > 12);
  }, { passive: true });

  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileNav = document.getElementById('mobileNav');
  mobileMenuBtn?.addEventListener('click', () => {
    const isOpen = mobileMenuBtn.classList.toggle('open');
    mobileNav?.classList.toggle('open', isOpen);
    mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
    mobileNav?.setAttribute('aria-hidden', String(!isOpen));
  });

  mobileNav?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileMenuBtn?.classList.remove('open');
      mobileNav?.classList.remove('open');
      mobileMenuBtn?.setAttribute('aria-expanded', 'false');
      mobileNav?.setAttribute('aria-hidden', 'true');
    });
  });

  /* ------------------------------------------------------------------------
     2. Interactive App Screenshot Tour (6 Live Compose-Accurate Screens)
     ------------------------------------------------------------------------ */
  const tourPhone = document.getElementById('tourPhone');
  const tourViewport = document.getElementById('tourViewport');
  const tourTabs = document.querySelectorAll('.tour-tab');
  const stageAppIcon = document.getElementById('stageAppIcon');
  const stageAppLabel = document.getElementById('stageAppLabel');
  const phoneThemeToggle = document.getElementById('phoneThemeToggle');
  const phoneThemeIcon = document.getElementById('phoneThemeIcon');
  const phoneThemeText = document.getElementById('phoneThemeText');

  // Shared Demo State
  const tourState = {
    activeScreen: 'dashboard',
    dashboardRange: 'This Month',
    inventoryTab: 'ALL',
    inventorySearch: '',
    outletsSubTab: 'outlets',
    posCart: {
      sample_1: 2,
      sample_2: 4,
      sample_6: 1,
    },
    outletCart: {
      sample_1: 1,
      sample_2: 3,
    },
    outletDiscountMode: 'BILLWISE',
    outletToast: '',
    supplierToast: '',
    outletStock: {
      sample_1: 14,
      sample_2: 38,
      sample_3: 22,
      sample_5: 42,
      sample_6: 18,
    },
  };

  // Sample products directly from BillingsScreen.kt & CsvDatabaseManager.kt
  const catalogItems = [
    { id: 'sample_1', name: 'Fresh Cream Cake (1 kg)', category: 'IN_HOUSE', costPrice: 250, sellingPrice: 450, stock: 15, minStock: 10, unit: 'Pcs', supplier: 'In-House Bakery' },
    { id: 'sample_2', name: 'Chocolate Brownie', category: 'IN_HOUSE', costPrice: 30, sellingPrice: 80, stock: 40, minStock: 15, unit: 'Pcs', supplier: 'In-House Bakery' },
    { id: 'sample_3', name: 'Butter Croissant', category: 'IN_HOUSE', costPrice: 25, sellingPrice: 60, stock: 6, minStock: 12, unit: 'Pcs', supplier: 'In-House Bakery' },
    { id: 'sample_4', name: 'Artisanal Bread Loaf', category: 'IN_HOUSE', costPrice: 20, sellingPrice: 50, stock: 25, minStock: 10, unit: 'Pcs', supplier: 'In-House Bakery' },
    { id: 'sample_5', name: 'Packaged Fruit Juice (1L)', category: 'THIRD_PARTY', costPrice: 70, sellingPrice: 110, stock: 50, minStock: 15, unit: 'Bottle', supplier: 'PepsiCo Beverages Dist.' },
    { id: 'sample_6', name: 'Organic Honey Jar (500g)', category: 'THIRD_PARTY', costPrice: 180, sellingPrice: 299, stock: 8, minStock: 10, unit: 'Jar', supplier: 'Nature Organics Co.' },
  ];

  const dashboardData = {
    Today: {
      stockVal: 482500,
      itemsCount: 144,
      revenue: 18640,
      txns: 24,
      profit: 6920,
      loss: 0,
      bars: [
        { label: '10 AM', sales: 35, profit: 18 },
        { label: '12 PM', sales: 68, profit: 39 },
        { label: '2 PM', sales: 54, profit: 31 },
        { label: '4 PM', sales: 82, profit: 48 },
        { label: '6 PM', sales: 96, profit: 58 },
        { label: '8 PM', sales: 74, profit: 42 },
      ],
    },
    'This Week': {
      stockVal: 482500,
      itemsCount: 144,
      revenue: 94280,
      txns: 138,
      profit: 34810,
      loss: 0,
      bars: [
        { label: 'Mon', sales: 56, profit: 30 },
        { label: 'Tue', sales: 74, profit: 44 },
        { label: 'Wed', sales: 62, profit: 36 },
        { label: 'Thu', sales: 92, profit: 56 },
        { label: 'Fri', sales: 84, profit: 49 },
        { label: 'Sat', sales: 98, profit: 62 },
      ],
    },
    'This Month': {
      stockVal: 482500,
      itemsCount: 144,
      revenue: 318450,
      txns: 462,
      profit: 114920,
      loss: 0,
      bars: [
        { label: '05 Nov', sales: 64, profit: 36 },
        { label: '10 Nov', sales: 78, profit: 45 },
        { label: '15 Nov', sales: 70, profit: 40 },
        { label: '20 Nov', sales: 88, profit: 52 },
        { label: '25 Nov', sales: 94, profit: 58 },
        { label: '02 Dec', sales: 98, profit: 63 },
      ],
    },
    'All Time': {
      stockVal: 482500,
      itemsCount: 144,
      revenue: 1486200,
      txns: 2180,
      profit: 541300,
      loss: 0,
      bars: [
        { label: 'Jul', sales: 52, profit: 28 },
        { label: 'Aug', sales: 66, profit: 37 },
        { label: 'Sep', sales: 75, profit: 44 },
        { label: 'Oct', sales: 84, profit: 50 },
        { label: 'Nov', sales: 93, profit: 56 },
        { label: 'Dec', sales: 99, profit: 64 },
      ],
    },
  };

  const demoOutlets = [
    { name: 'Park Street Flagship', manager: 'Rohan Sen', address: '42 Park St, Kolkata', stockUnits: 128, revenue: 118400 },
    { name: 'Salt Lake Sector V', manager: 'Ananya Roy', address: 'Infinity Benchmark', stockUnits: 96, revenue: 92650 },
    { name: 'New Town Express', manager: 'Vikram Das', address: 'Axis Mall Ground Flr', stockUnits: 84, revenue: 68200 },
    { name: 'South City Counter', manager: 'Priya Mehta', address: 'Prince Anwar Shah Rd', stockUnits: 72, revenue: 39200 },
  ];

  const demoAllotments = [
    { item: 'Fresh Cream Cake (1 kg)', outlet: 'Park Street Flagship', qty: '14 Pcs', date: '03 Dec, 09:40 AM' },
    { item: 'Chocolate Brownie', outlet: 'Salt Lake Sector V', qty: '30 Pcs', date: '03 Dec, 08:55 AM' },
    { item: 'Packaged Fruit Juice (1L)', outlet: 'New Town Express', qty: '24 Bottle', date: '02 Dec, 06:15 PM' },
    { item: 'Butter Croissant', outlet: 'South City Counter', qty: '20 Pcs', date: '02 Dec, 04:20 PM' },
  ];

  const demoSuppliers = [
    {
      name: 'PepsiCo Beverages Dist.',
      contact: 'Suresh Agarwal',
      phone: '+91 98301 55210',
      email: 'orders@pepsidist.in',
      categories: ['Cold Drinks', 'Fruit Juices'],
      products: ['Packaged Fruit Juice (1L) · ₹70 CP / ₹110 SP'],
    },
    {
      name: 'Mother Dairy Fresh Hub',
      contact: 'Rakesh Sharma',
      phone: '+91 98312 88940',
      email: 'supply@motherdairy-hub.in',
      categories: ['Dairy', 'Fresh Cream', 'Butter'],
      products: ['Whipped Bakery Cream · ₹190 CP / ₹260 SP'],
    },
    {
      name: 'Nature Organics Co.',
      contact: 'Meera Kapoor',
      phone: '+91 90512 44120',
      email: 'b2b@natureorganics.in',
      categories: ['Organic', 'Gourmet Jars'],
      products: ['Organic Honey Jar (500g) · ₹180 CP / ₹299 SP'],
    },
  ];

  const renderAdminTopBar = (activeNav) => `
    <div class="p-topbar">
      <div class="p-topbar-brand">
        <div class="p-avatar">AB</div>
        <div>
          <div class="p-company-name">Artisan Bakehouse</div>
          <div class="p-company-id">Company ID: BAKE-01</div>
        </div>
      </div>
      <span class="p-badge amber">LIVE 3s</span>
    </div>
  `;

  const renderAdminBottomNav = (active, isPrivate = false) => `
    <div class="p-bottom-nav">
      <span class="${active === 'dashboard' ? 'active' : ''}">Dashboard</span>
      <span class="${active === 'inventory' ? 'active' : ''}">Inventory</span>
      <span class="${active === (isPrivate ? 'billings' : 'outlets') ? 'active' : ''}">${isPrivate ? 'Billings' : 'Outlets'}</span>
      <span class="${active === 'suppliers' ? 'active' : ''}">3rd Party</span>
    </div>
  `;

  function renderTourScreen() {
    if (!tourViewport || !tourPhone) return;
    const screen = tourState.activeScreen;
    const isOutletApp = screen === 'outletapp';

    tourPhone.setAttribute('data-app-accent', isOutletApp ? 'purple' : 'amber');
    if (stageAppIcon) stageAppIcon.src = isOutletApp ? './assets/icon-outlet.png' : './assets/icon-admin.png';
    if (stageAppLabel) stageAppLabel.textContent = isOutletApp ? 'Deal It Outlet Sales · Royal Purple' : 'Deal It Admin · Executive Amber';

    if (screen === 'dashboard') {
      const d = dashboardData[tourState.dashboardRange];
      const ranges = ['Today', 'This Week', 'This Month', 'All Time'];
      tourViewport.innerHTML = `
        ${renderAdminTopBar('dashboard')}
        <div class="p-body">
          <div>
            <div class="p-heading">Dashboard Overview</div>
            <div class="p-subhead">Real-time stock, sales &amp; financial analytics</div>
          </div>

          <div class="p-chips">
            ${ranges
              .map(
                (r) =>
                  `<button type="button" class="p-chip ${tourState.dashboardRange === r ? 'active' : ''}" data-dash-range="${r}">${r}</button>`
              )
              .join('')}
          </div>

          <div class="p-kpi-grid">
            <div class="p-kpi">
              <div class="p-kpi-label">Central Stock Value</div>
              <div class="p-kpi-val">${formatINR(d.stockVal)}</div>
              <div class="p-kpi-sub">${d.itemsCount} units in warehouse</div>
            </div>
            <div class="p-kpi">
              <div class="p-kpi-label">Sales Revenue</div>
              <div class="p-kpi-val">${formatINR(d.revenue)}</div>
              <div class="p-kpi-sub">${d.txns} transactions logged</div>
            </div>
            <div class="p-kpi profit">
              <div class="p-kpi-label">Net Profit</div>
              <div class="p-kpi-val">${formatINR(d.profit)}</div>
              <div class="p-kpi-sub">Gross profit margin</div>
            </div>
            <div class="p-kpi loss">
              <div class="p-kpi-label">Net Loss</div>
              <div class="p-kpi-val">${formatINR(d.loss)}</div>
              <div class="p-kpi-sub">Zero deficit</div>
            </div>
          </div>

          <div class="p-card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
              <div>
                <div style="font-weight:800;font-size:12px;">Time-wise Performance</div>
                <div style="font-size:9.5px;color:var(--p-muted);">Sales Revenue vs Profit Margins</div>
              </div>
              <div class="mini-legend">
                <i class="dot-amber"></i>Sales
                <i class="dot-green"></i>Profit
              </div>
            </div>
            <div class="p-chart-bars">
              ${d.bars
                .map(
                  (b) => `
                <div class="p-bar-col">
                  <div class="p-bar-sales" style="height:${b.sales}%"></div>
                  <div class="p-bar-profit" style="height:${b.profit}%"></div>
                </div>`
                )
                .join('')}
            </div>
            <div class="p-chart-labels">
              ${d.bars.map((b) => `<span>${b.label}</span>`).join('')}
            </div>
          </div>

          <div class="p-alert-banner">
            <div>
              <strong>Low Stock Alerts (2)</strong>
              <div style="font-size:10px;">Butter Croissant (6 Pcs) · Honey Jar (8 Jar)</div>
            </div>
            <span class="p-badge amber">Restock</span>
          </div>
        </div>
        ${renderAdminBottomNav('dashboard')}
      `;

      tourViewport.querySelectorAll('[data-dash-range]').forEach((btn) => {
        btn.addEventListener('click', () => {
          tourState.dashboardRange = btn.getAttribute('data-dash-range');
          renderTourScreen();
        });
      });
    } else if (screen === 'inventory') {
      const filtered = catalogItems.filter((item) => {
        const matchTab = tourState.inventoryTab === 'ALL' || item.category === tourState.inventoryTab;
        const q = tourState.inventorySearch.trim().toLowerCase();
        const matchSearch = !q || item.name.toLowerCase().includes(q) || item.supplier.toLowerCase().includes(q);
        return matchTab && matchSearch;
      });

      tourViewport.innerHTML = `
        ${renderAdminTopBar('inventory')}
        <div class="p-body">
          <div>
            <div class="p-heading">Inventory &amp; Stock</div>
            <div class="p-subhead">Add, restock &amp; allot central inventory items</div>
          </div>

          <input type="text" class="p-search" id="phoneInvSearch" placeholder="Search items or suppliers..." value="${tourState.inventorySearch}" />

          <div class="p-tabs">
            <button type="button" class="p-tab-btn ${tourState.inventoryTab === 'ALL' ? 'active' : ''}" data-inv-tab="ALL">All (${catalogItems.length})</button>
            <button type="button" class="p-tab-btn ${tourState.inventoryTab === 'IN_HOUSE' ? 'active' : ''}" data-inv-tab="IN_HOUSE">In-House</button>
            <button type="button" class="p-tab-btn ${tourState.inventoryTab === 'THIRD_PARTY' ? 'active' : ''}" data-inv-tab="THIRD_PARTY">3rd Party</button>
          </div>

          ${filtered
            .map((item) => {
              const isLow = item.stock <= item.minStock;
              return `
              <div class="p-item-row">
                <div>
                  <div class="p-item-title">${item.name}</div>
                  <div class="p-item-meta">${item.supplier} · CP ₹${item.costPrice} / SP ₹${item.sellingPrice}</div>
                  <div style="margin-top:4px;display:flex;gap:5px;flex-wrap:wrap;">
                    <span class="p-badge ${isLow ? 'amber' : 'green'}">${item.stock} ${item.unit} ${isLow ? '· Low' : ''}</span>
                    <span class="p-badge blue">+₹${item.sellingPrice - item.costPrice} margin</span>
                  </div>
                </div>
                <span class="p-badge amber">Allot</span>
              </div>`;
            })
            .join('') || '<div class="p-card" style="text-align:center;color:var(--p-muted);">No matching items found.</div>'}
        </div>
        ${renderAdminBottomNav('inventory')}
      `;

      tourViewport.querySelectorAll('[data-inv-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          tourState.inventoryTab = btn.getAttribute('data-inv-tab');
          renderTourScreen();
        });
      });

      const searchInput = document.getElementById('phoneInvSearch');
      searchInput?.addEventListener('input', (e) => {
        const pos = e.target.selectionStart;
        tourState.inventorySearch = e.target.value;
        renderTourScreen();
        const fresh = document.getElementById('phoneInvSearch');
        if (fresh) {
          fresh.focus();
          fresh.setSelectionRange(pos, pos);
        }
      });
    } else if (screen === 'billings') {
      const subtotal = catalogItems.reduce((sum, it) => sum + it.sellingPrice * (tourState.posCart[it.id] || 0), 0);
      const discount = subtotal * 0.05;
      const gst = (subtotal - discount) * 0.05;
      const grandTotal = subtotal - discount + gst;

      tourViewport.innerHTML = `
        ${renderAdminTopBar('billings')}
        <div class="p-body">
          <div>
            <div class="p-heading">Point of Sale &amp; Billings</div>
            <div class="p-subhead">Private Shop Mode · Tap + / − to test cart</div>
          </div>

          ${catalogItems.slice(0, 4).map((item) => {
            const qty = tourState.posCart[item.id] || 0;
            return `
            <div class="p-item-row">
              <div>
                <div class="p-item-title">${item.name}</div>
                <div class="p-item-meta">${formatINR(item.sellingPrice)} / ${item.unit} · Stock: ${item.stock}</div>
              </div>
              <div class="p-qty-ctrl">
                <button type="button" class="p-qty-btn" data-pos-dec="${item.id}">−</button>
                <strong style="min-width:16px;text-align:center;">${qty}</strong>
                <button type="button" class="p-qty-btn add" data-pos-inc="${item.id}">+</button>
              </div>
            </div>`;
          }).join('')}

          <div class="p-card" style="display:flex;flex-direction:column;gap:6px;">
            <div style="display:flex;justify-content:space-between;font-size:11px;">
              <span>Subtotal</span><strong>${formatINR(subtotal, 2)}</strong>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:11px;color:#10b981;">
              <span>Discount (5%)</span><span>−${formatINR(discount, 2)}</span>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--p-muted);">
              <span>GST (5%)</span><span>+${formatINR(gst, 2)}</span>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:800;border-top:1px solid var(--p-border);padding-top:6px;">
              <span>Payable Total</span><span>${formatINR(grandTotal, 2)}</span>
            </div>
            <button type="button" class="p-action-btn" id="phonePreviewPdfBtn" style="margin-top:4px;">
              📄 Preview A4 Tax Invoice PDF
            </button>
          </div>
        </div>
        ${renderAdminBottomNav('billings', true)}
      `;

      tourViewport.querySelectorAll('[data-pos-inc]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-pos-inc');
          const item = catalogItems.find((i) => i.id === id);
          const cur = tourState.posCart[id] || 0;
          if (item && cur < item.stock) {
            tourState.posCart[id] = cur + 1;
            renderTourScreen();
          }
        });
      });

      tourViewport.querySelectorAll('[data-pos-dec]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-pos-dec');
          const cur = tourState.posCart[id] || 0;
          if (cur > 0) {
            tourState.posCart[id] = cur - 1;
            renderTourScreen();
          }
        });
      });

      document.getElementById('phonePreviewPdfBtn')?.addEventListener('click', () => {
        syncPdfModalFromPosCart();
        openModal('pdfModal');
      });
    } else if (screen === 'outlets') {
      tourViewport.innerHTML = `
        ${renderAdminTopBar('outlets')}
        <div class="p-body">
          <div>
            <div class="p-heading">Outlets &amp; Allotments</div>
            <div class="p-subhead">Manage branches, stock dispatches &amp; billing sync</div>
          </div>

          <div class="p-alert-banner">
            <div>
              <strong>Active Outlets Plan Quota</strong>
              <div style="font-size:10px;">4 of 5 Outlets Active</div>
            </div>
            <span class="p-badge amber" style="background:#78350f;color:#fff;">Upgrade</span>
          </div>

          <div class="p-tabs two">
            <button type="button" class="p-tab-btn ${tourState.outletsSubTab === 'outlets' ? 'active' : ''}" data-outlet-tab="outlets">Outlets (4)</button>
            <button type="button" class="p-tab-btn ${tourState.outletsSubTab === 'history' ? 'active' : ''}" data-outlet-tab="history">Allotment History</button>
          </div>

          ${
            tourState.outletsSubTab === 'outlets'
              ? demoOutlets
                  .map(
                    (o) => `
                  <div class="p-card" style="display:flex;flex-direction:column;gap:5px;">
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                      <strong style="font-size:12px;">${o.name}</strong>
                      <span class="p-badge green">${o.stockUnits} units</span>
                    </div>
                    <div class="p-item-meta">Mgr: ${o.manager} · ${o.address}</div>
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:2px;">
                      <span style="font-size:10.5px;font-weight:700;color:var(--p-primary);">Sales: ${formatINR(o.revenue)}</span>
                      <span class="p-badge blue">Allot Stock</span>
                    </div>
                  </div>`
                  )
                  .join('')
              : demoAllotments
                  .map(
                    (a) => `
                  <div class="p-item-row">
                    <div>
                      <div class="p-item-title">${a.item}</div>
                      <div class="p-item-meta">→ ${a.outlet} · ${a.date}</div>
                    </div>
                    <span class="p-badge green">+${a.qty}</span>
                  </div>`
                  )
                  .join('')
          }
        </div>
        ${renderAdminBottomNav('outlets')}
      `;

      tourViewport.querySelectorAll('[data-outlet-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          tourState.outletsSubTab = btn.getAttribute('data-outlet-tab');
          renderTourScreen();
        });
      });
    } else if (screen === 'suppliers') {
      tourViewport.innerHTML = `
        ${renderAdminTopBar('suppliers')}
        <div class="p-body">
          <div>
            <div class="p-heading">3rd Party Suppliers</div>
            <div class="p-subhead">Procure from wholesale vendors into HQ or outlets</div>
          </div>

          ${tourState.supplierToast ? `<div class="p-toast">${tourState.supplierToast}</div>` : ''}

          ${demoSuppliers
            .map(
              (s) => `
            <div class="p-card" style="display:flex;flex-direction:column;gap:6px;">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;">
                <div>
                  <div style="font-weight:800;font-size:12px;">${s.name}</div>
                  <div class="p-item-meta">Contact: ${s.contact}</div>
                </div>
                <span class="p-badge amber">Vendor</span>
              </div>
              <div class="p-item-meta">📞 ${s.phone} · ✉️ ${s.email}</div>
              <div style="display:flex;gap:5px;flex-wrap:wrap;">
                ${s.categories.map((c) => `<span class="p-badge blue">${c}</span>`).join('')}
              </div>
              <div class="p-item-meta" style="padding-top:4px;border-top:1px solid var(--p-border);">• ${s.products[0]}</div>
              <button type="button" class="p-action-btn secondary" data-procure-supplier="${s.name}" style="padding:7px;">
                Procure Goods
              </button>
            </div>`
            )
            .join('')}
        </div>
        ${renderAdminBottomNav('suppliers')}
      `;

      tourViewport.querySelectorAll('[data-procure-supplier]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const name = btn.getAttribute('data-procure-supplier');
          tourState.supplierToast = `✓ Procurement order logged for ${name}`;
          renderTourScreen();
          setTimeout(() => {
            tourState.supplierToast = '';
            if (tourState.activeScreen === 'suppliers') renderTourScreen();
          }, 2600);
        });
      });
    } else if (screen === 'outletapp') {
      const outletProducts = catalogItems.filter((i) => tourState.outletStock[i.id] !== undefined);
      const subtotal = outletProducts.reduce((sum, p) => sum + p.sellingPrice * (tourState.outletCart[p.id] || 0), 0);
      const hasItems = subtotal > 0;

      tourViewport.innerHTML = `
        <div class="p-body" style="padding-top:12px;">
          <div class="p-card" style="background:var(--p-primary-soft);color:var(--p-on-primary-soft);border:none;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <div>
                <div style="font-weight:800;font-size:14px;">Park Street Flagship</div>
                <div style="font-size:10px;font-family:var(--font-mono);opacity:0.9;">Company ID: BAKE-01 · 3s Sync</div>
              </div>
              <span class="p-badge purple">Outlet POS</span>
            </div>
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong style="font-size:12px;">Products &amp; outlet stock</strong>
            <div style="display:flex;gap:4px;">
              <button type="button" class="p-chip ${tourState.outletDiscountMode === 'BILLWISE' ? 'active' : ''}" data-disc-mode="BILLWISE" style="padding:3px 7px;font-size:9.5px;">Billwise</button>
              <button type="button" class="p-chip ${tourState.outletDiscountMode === 'ITEMWISE' ? 'active' : ''}" data-disc-mode="ITEMWISE" style="padding:3px 7px;font-size:9.5px;">Itemwise</button>
            </div>
          </div>

          ${tourState.outletToast ? `<div class="p-toast">${tourState.outletToast}</div>` : ''}

          ${outletProducts
            .map((p) => {
              const avail = tourState.outletStock[p.id];
              const qty = tourState.outletCart[p.id] || 0;
              return `
              <div class="p-item-row">
                <div>
                  <div class="p-item-title">${p.name}</div>
                  <div class="p-item-meta">${formatINR(p.sellingPrice)} / ${p.unit} · Available: ${avail} ${p.unit}</div>
                  ${qty > 0 ? `<div style="font-size:10px;font-weight:700;color:var(--p-primary);">After this bill: ${avail - qty} ${p.unit}</div>` : ''}
                </div>
                <div class="p-qty-ctrl">
                  <button type="button" class="p-qty-btn" data-out-dec="${p.id}">−</button>
                  <strong style="min-width:16px;text-align:center;">${qty}</strong>
                  <button type="button" class="p-qty-btn add" data-out-inc="${p.id}">+</button>
                </div>
              </div>`;
            })
            .join('')}

          <div class="p-card" style="margin-top:auto;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <span style="font-size:11px;color:var(--p-muted);">Subtotal (${tourState.outletDiscountMode.toLowerCase()} ready)</span>
              <strong style="font-size:15px;">${formatINR(subtotal, 2)}</strong>
            </div>
            <button type="button" class="p-action-btn" id="outletCheckoutBtn" ${hasItems ? '' : 'disabled style="opacity:0.5;"'}>
              Complete purchase
            </button>
          </div>
        </div>
      `;

      tourViewport.querySelectorAll('[data-out-inc]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-out-inc');
          const avail = tourState.outletStock[id] || 0;
          const cur = tourState.outletCart[id] || 0;
          if (cur < avail) {
            tourState.outletCart[id] = cur + 1;
            renderTourScreen();
          }
        });
      });

      tourViewport.querySelectorAll('[data-out-dec]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-out-dec');
          const cur = tourState.outletCart[id] || 0;
          if (cur > 0) {
            tourState.outletCart[id] = cur - 1;
            renderTourScreen();
          }
        });
      });

      tourViewport.querySelectorAll('[data-disc-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          tourState.outletDiscountMode = btn.getAttribute('data-disc-mode');
          renderTourScreen();
        });
      });

      document.getElementById('outletCheckoutBtn')?.addEventListener('click', () => {
        if (!hasItems) return;
        Object.keys(tourState.outletCart).forEach((id) => {
          const qty = tourState.outletCart[id] || 0;
          if (qty > 0 && tourState.outletStock[id] !== undefined) {
            tourState.outletStock[id] = Math.max(0, tourState.outletStock[id] - qty);
          }
        });
        tourState.outletCart = {};
        tourState.outletToast = `✓ Purchase complete (${formatINR(subtotal, 2)}) · Synced to Admin HQ`;
        renderTourScreen();
        setTimeout(() => {
          tourState.outletToast = '';
          if (tourState.activeScreen === 'outletapp') renderTourScreen();
        }, 3200);
      });
    }
  }

  tourTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tourTabs.forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      tourState.activeScreen = tab.getAttribute('data-screen');
      renderTourScreen();
    });
  });

  phoneThemeToggle?.addEventListener('click', () => {
    if (!tourPhone) return;
    const isDark = tourPhone.getAttribute('data-phone-theme') === 'dark';
    const next = isDark ? 'light' : 'dark';
    tourPhone.setAttribute('data-phone-theme', next);
    if (phoneThemeIcon) phoneThemeIcon.textContent = next === 'dark' ? '☀️' : '🌙';
    if (phoneThemeText) phoneThemeText.textContent = next === 'dark' ? 'Phone Light Mode' : 'Phone Dark Mode';
  });

  renderTourScreen();

  /* ------------------------------------------------------------------------
     3. Interactive Pricing Calculator (Exact SubscriptionPlanCalculator.kt)
     ------------------------------------------------------------------------ */
  const PRICING = {
    PRIVATE_SHOP_PRICE_MONTHLY: 499,
    BASE_OUTLETS: 5,
    BASE_PRICE_MONTHLY: 999,
    EXTRA_BLOCK_SIZE: 2,
    EXTRA_BLOCK_PRICE_MONTHLY: 349,
    ANNUAL_DISCOUNT_PERCENT: 20,
  };

  const pricingState = {
    mode: 'MULTI_OUTLET', // 'PRIVATE_SHOP' | 'MULTI_OUTLET'
    outlets: 5,
    isAnnual: false,
  };

  const modePrivateBtn = document.getElementById('modePrivateBtn');
  const modeMultiBtn = document.getElementById('modeMultiBtn');
  const multiOutletControls = document.getElementById('multiOutletControls');
  const privateShopControls = document.getElementById('privateShopControls');
  const outletRange = document.getElementById('outletRange');
  const outletCountDisplay = document.getElementById('outletCountDisplay');
  const outletMinus = document.getElementById('outletMinus');
  const outletPlus = document.getElementById('outletPlus');
  const cycleMonthly = document.getElementById('cycleMonthly');
  const cycleAnnual = document.getElementById('cycleAnnual');
  const summaryPlanBadge = document.getElementById('summaryPlanBadge');
  const summaryFinalTotal = document.getElementById('summaryFinalTotal');
  const summaryPeriod = document.getElementById('summaryPeriod');
  const summaryPerOutletNote = document.getElementById('summaryPerOutletNote');
  const priceBreakdownList = document.getElementById('priceBreakdownList');

  function updatePricingUI() {
    if (pricingState.mode === 'PRIVATE_SHOP') {
      modePrivateBtn?.classList.add('active');
      modePrivateBtn?.setAttribute('aria-selected', 'true');
      modeMultiBtn?.classList.remove('active');
      modeMultiBtn?.setAttribute('aria-selected', 'false');
      multiOutletControls?.classList.add('hidden');
      privateShopControls?.classList.remove('hidden');

      if (summaryPlanBadge) summaryPlanBadge.textContent = 'Private Single Store';
      if (summaryFinalTotal) summaryFinalTotal.textContent = formatINR(PRICING.PRIVATE_SHOP_PRICE_MONTHLY);
      if (summaryPeriod) summaryPeriod.textContent = '/ month';
      if (summaryPerOutletNote) summaryPerOutletNote.textContent = 'Flat fixed monthly license · All POS & GST PDF tools included';

      if (priceBreakdownList) {
        priceBreakdownList.innerHTML = `
          <div class="breakdown-row"><span>Store Locations Included</span><strong>1 Private Shop</strong></div>
          <div class="breakdown-row"><span>POS Billing &amp; A4 GST PDFs</span><strong>Included</strong></div>
          <div class="breakdown-row"><span>Local CSV + Local P2P Sync</span><strong>Included</strong></div>
          <div class="breakdown-row"><span>Monthly Total Payable</span><strong>${formatINR(PRICING.PRIVATE_SHOP_PRICE_MONTHLY)}</strong></div>
        `;
      }
      return;
    }

    // MULTI_OUTLET Exact Calculation
    modeMultiBtn?.classList.add('active');
    modeMultiBtn?.setAttribute('aria-selected', 'true');
    modePrivateBtn?.classList.remove('active');
    modePrivateBtn?.setAttribute('aria-selected', 'false');
    multiOutletControls?.classList.remove('hidden');
    privateShopControls?.classList.add('hidden');

    if (outletRange) outletRange.value = String(pricingState.outlets);
    if (outletCountDisplay) outletCountDisplay.textContent = String(pricingState.outlets);

    const extraOutlets = Math.max(0, pricingState.outlets - PRICING.BASE_OUTLETS);
    const extraBlocks = extraOutlets > 0 ? Math.ceil(extraOutlets / PRICING.EXTRA_BLOCK_SIZE) : 0;
    const totalCapacity = PRICING.BASE_OUTLETS + extraBlocks * PRICING.EXTRA_BLOCK_SIZE;
    const extraCostMonthly = extraBlocks * PRICING.EXTRA_BLOCK_PRICE_MONTHLY;
    const monthlySubtotal = PRICING.BASE_PRICE_MONTHLY + extraCostMonthly;

    const annualSubtotal = monthlySubtotal * 12;
    const annualDiscount = annualSubtotal * (PRICING.ANNUAL_DISCOUNT_PERCENT / 100);
    const finalPayable = pricingState.isAnnual ? annualSubtotal - annualDiscount : monthlySubtotal;
    const effectiveMonthlyPerOutlet = (pricingState.isAnnual ? finalPayable / 12 : monthlySubtotal) / pricingState.outlets;

    if (summaryPlanBadge) summaryPlanBadge.textContent = `Multi-Outlet · Up to ${totalCapacity} Outlets`;
    if (summaryFinalTotal) summaryFinalTotal.textContent = formatINR(Math.round(finalPayable));
    if (summaryPeriod) summaryPeriod.textContent = pricingState.isAnnual ? '/ year (billed annually)' : '/ month';
    if (summaryPerOutletNote) {
      summaryPerOutletNote.textContent = `Effective ${formatINR(effectiveMonthlyPerOutlet, 2)} per outlet / month`;
    }

    if (priceBreakdownList) {
      let rows = `
        <div class="breakdown-row"><span>Base Plan (up to ${PRICING.BASE_OUTLETS} outlets)</span><strong>${formatINR(PRICING.BASE_PRICE_MONTHLY)}/mo</strong></div>
      `;
      if (extraBlocks > 0) {
        rows += `
          <div class="breakdown-row"><span>${extraBlocks} Extra Block${extraBlocks > 1 ? 's' : ''} (+${extraBlocks * 2} outlets)</span><strong>${formatINR(extraCostMonthly)}/mo</strong></div>
        `;
      }
      if (pricingState.isAnnual) {
        rows += `
          <div class="breakdown-row"><span>12-Month Subtotal</span><strong>${formatINR(annualSubtotal)}</strong></div>
          <div class="breakdown-row discount"><span>Annual Savings (${PRICING.ANNUAL_DISCOUNT_PERCENT}% OFF)</span><strong>−${formatINR(Math.round(annualDiscount))}</strong></div>
        `;
      }
      rows += `
        <div class="breakdown-row"><span>Companion Deal It Outlet App</span><strong>Included</strong></div>
      `;
      priceBreakdownList.innerHTML = rows;
    }
  }

  modePrivateBtn?.addEventListener('click', () => {
    pricingState.mode = 'PRIVATE_SHOP';
    updatePricingUI();
  });

  modeMultiBtn?.addEventListener('click', () => {
    pricingState.mode = 'MULTI_OUTLET';
    updatePricingUI();
  });

  outletRange?.addEventListener('input', (e) => {
    pricingState.outlets = Math.max(1, Math.min(30, parseInt(e.target.value, 10) || 1));
    updatePricingUI();
  });

  outletMinus?.addEventListener('click', () => {
    pricingState.outlets = Math.max(1, pricingState.outlets - 1);
    updatePricingUI();
  });

  outletPlus?.addEventListener('click', () => {
    pricingState.outlets = Math.min(30, pricingState.outlets + 1);
    updatePricingUI();
  });

  cycleMonthly?.addEventListener('click', () => {
    pricingState.isAnnual = false;
    cycleMonthly.classList.add('active');
    cycleAnnual?.classList.remove('active');
    updatePricingUI();
  });

  cycleAnnual?.addEventListener('click', () => {
    pricingState.isAnnual = true;
    cycleAnnual.classList.add('active');
    cycleMonthly?.classList.remove('active');
    updatePricingUI();
  });

  updatePricingUI();

  /* ------------------------------------------------------------------------
     4. Modals (A4 Tax Invoice PDF & APK Install Guide)
     ------------------------------------------------------------------------ */
  function syncPdfModalFromPosCart() {
    const tbody = document.getElementById('pdfTableBody');
    const summaryBox = document.getElementById('pdfSummaryBox');
    if (!tbody || !summaryBox) return;

    const selected = catalogItems.filter((i) => (tourState.posCart[i.id] || 0) > 0);
    const itemsToRender = selected.length > 0 ? selected : [catalogItems[0], catalogItems[1], catalogItems[5]];

    let subtotal = 0;
    tbody.innerHTML = itemsToRender
      .map((item, idx) => {
        const qty = selected.length > 0 ? tourState.posCart[item.id] : idx === 0 ? 2 : idx === 1 ? 4 : 1;
        const lineTotal = item.sellingPrice * qty;
        subtotal += lineTotal;
        return `
          <tr>
            <td>${idx + 1}</td>
            <td>${item.name}</td>
            <td>${qty}</td>
            <td>${formatINR(item.sellingPrice, 2)}</td>
            <td>${formatINR(lineTotal, 2)}</td>
          </tr>`;
      })
      .join('');

    const discount = subtotal * 0.05;
    const gst = (subtotal - discount) * 0.05;
    const grand = subtotal - discount + gst;

    summaryBox.innerHTML = `
      <div class="pdf-sum-row"><span>Subtotal:</span><span>${formatINR(subtotal, 2)}</span></div>
      <div class="pdf-sum-row"><span>Discount (5%):</span><span>−${formatINR(discount, 2)}</span></div>
      <div class="pdf-sum-row"><span>GST (5%):</span><span>${formatINR(gst, 2)}</span></div>
      <div class="pdf-sum-row grand"><span>Grand Total:</span><span>${formatINR(grand, 2)}</span></div>
    `;
  }

  function openModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.getElementById('openPdfPreviewBtn')?.addEventListener('click', () => {
    syncPdfModalFromPosCart();
    openModal('pdfModal');
  });

  document.getElementById('openInstallGuideBtn')?.addEventListener('click', () => {
    openModal('installModal');
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.getAttribute('data-close-modal')));
  });

  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal(backdrop.id);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-backdrop.open').forEach((m) => closeModal(m.id));
    }
  });

  /* ------------------------------------------------------------------------
     5. FAQ Accordion
     ------------------------------------------------------------------------ */
  document.querySelectorAll('.faq-item').forEach((item) => {
    const btn = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    btn?.addEventListener('click', () => {
      const isOpen = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(isOpen));
      if (answer) {
        answer.style.maxHeight = isOpen ? `${answer.scrollHeight}px` : '0px';
      }
    });
  });

  /* ------------------------------------------------------------------------
     6. Scroll Reveal Observer & Year Stamp
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();

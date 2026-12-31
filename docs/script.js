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

  // Sample products for interactive website showcase preview
  const catalogItems = [
    { id: 'sample_1', name: 'Fresh Cream Cake (1 kg)', category: 'IN_HOUSE', costPrice: 250, sellingPrice: 450, stock: 15, minStock: 10, unit: 'Pcs', supplier: null },
    { id: 'sample_2', name: 'Chocolate Brownie', category: 'IN_HOUSE', costPrice: 30, sellingPrice: 80, stock: 40, minStock: 15, unit: 'Pcs', supplier: null },
    { id: 'sample_3', name: 'Butter Croissant', category: 'IN_HOUSE', costPrice: 25, sellingPrice: 60, stock: 6, minStock: 12, unit: 'Pcs', supplier: null },
    { id: 'sample_4', name: 'Artisanal Bread Loaf', category: 'IN_HOUSE', costPrice: 20, sellingPrice: 50, stock: 25, minStock: 10, unit: 'Pcs', supplier: null },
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
    if (stageAppIcon) stageAppIcon.src = isOutletApp ? './assets/icon-outlet.png?v=2' : './assets/icon-admin.png?v=2';
    if (stageAppLabel) stageAppLabel.textContent = isOutletApp ? 'Deal It Outlet Sales · Royal Purple' : 'Deal It Admin · Royal Purple + Nexus';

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
        const matchSearch =
          !q ||
          item.name.toLowerCase().includes(q) ||
          (item.category === 'THIRD_PARTY' && (item.supplier || '').toLowerCase().includes(q));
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
                  <div class="p-item-meta">${item.category === 'THIRD_PARTY' && item.supplier ? `${item.supplier} · ` : ''}CP ₹${item.costPrice} / SP ₹${item.sellingPrice}</div>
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
            <span class="p-badge amber" style="background:#4c1d95;color:#fff;">Upgrade</span>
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
    PRIVATE_SHOP_CLOUD_ADDON_MONTHLY: 799,
    BASE_OUTLETS: 5,
    BASE_PRICE_MONTHLY: 1799,
    EXTRA_BLOCK_SIZE: 2,
    EXTRA_BLOCK_PRICE_MONTHLY: 499,
    ANNUAL_DISCOUNT_PERCENT: 20,
  };

  const pricingState = {
    mode: 'MULTI_OUTLET', // 'PRIVATE_SHOP' | 'MULTI_OUTLET'
    outlets: 5,
    isAnnual: false,
    privateCloudAddon: false,
  };

  const modePrivateBtn = document.getElementById('modePrivateBtn');
  const modeMultiBtn = document.getElementById('modeMultiBtn');
  const multiOutletControls = document.getElementById('multiOutletControls');
  const privateShopControls = document.getElementById('privateShopControls');
  const privateCloudAddonChk = document.getElementById('privateCloudAddonChk');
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

      const cloudOn = Boolean(pricingState.privateCloudAddon);
      const totalPrivate = PRICING.PRIVATE_SHOP_PRICE_MONTHLY + (cloudOn ? PRICING.PRIVATE_SHOP_CLOUD_ADDON_MONTHLY : 0);

      if (summaryPlanBadge) {
        summaryPlanBadge.textContent = cloudOn
          ? 'Private Store + Cloud Sync (Monthly Plan)'
          : 'Private Store · Offline Shared DB (Monthly Plan)';
      }
      if (summaryFinalTotal) summaryFinalTotal.textContent = formatINR(totalPrivate);
      if (summaryPeriod) summaryPeriod.textContent = '/ month';
      if (summaryPerOutletNote) {
        summaryPerOutletNote.textContent = cloudOn
          ? 'Includes Offline Base + Optional Firebase Cloud Sync across Windows PC & Android'
          : '100% Offline Shared SQLite (TSplus / LAN ready) · Signed 30-day offline timeout';
      }

      if (priceBreakdownList) {
        priceBreakdownList.innerHTML = `
          <div class="breakdown-row"><span>Private Shop Offline Base (Shared SQLite / TSplus)</span><strong>${formatINR(PRICING.PRIVATE_SHOP_PRICE_MONTHLY)}</strong></div>
          <div class="breakdown-row"><span>Optional Cloud Sync Add-On (PC ↔ Android)</span><strong>${cloudOn ? '+' + formatINR(PRICING.PRIVATE_SHOP_CLOUD_ADDON_MONTHLY) : 'Not Selected (₹0)'}</strong></div>
          <div class="breakdown-row"><span>Nexus AI + 7 Bill Templates + Govt e-Invoice (₹0 API)</span><strong>Included</strong></div>
          <div class="breakdown-row"><span>Monthly Total Payable</span><strong>${formatINR(totalPrivate)}</strong></div>
        `;
      }
      return;
    }

    // MULTI_OUTLET Strict 30-Day Consolidated Renewal Calculation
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
    const effectiveMonthlyPerOutlet = monthlySubtotal / pricingState.outlets;

    if (summaryPlanBadge) summaryPlanBadge.textContent = `Multi-Outlet · Up to ${totalCapacity} Outlets (Monthly Plan)`;
    if (summaryFinalTotal) summaryFinalTotal.textContent = formatINR(Math.round(monthlySubtotal));
    if (summaryPeriod) summaryPeriod.textContent = '/ month';
    if (summaryPerOutletNote) {
      summaryPerOutletNote.textContent = `Effective ${formatINR(effectiveMonthlyPerOutlet, 2)} per outlet/month · Mid-cycle additions billed on Day 30`;
    }

    if (priceBreakdownList) {
      let rows = `
        <div class="breakdown-row"><span>Base Plan (up to ${PRICING.BASE_OUTLETS} outlets / month)</span><strong>${formatINR(PRICING.BASE_PRICE_MONTHLY)}</strong></div>
      `;
      if (extraBlocks > 0) {
        rows += `
          <div class="breakdown-row"><span>${extraBlocks} Extra Block${extraBlocks > 1 ? 's' : ''} (+${extraBlocks * 2} outlets · ₹0 mid-cycle)</span><strong>+${formatINR(extraCostMonthly)}</strong></div>
        `;
      }
      rows += `
        <div class="breakdown-row"><span>Companion Deal It Outlet App + Nexus AI</span><strong>Included</strong></div>
        <div class="breakdown-row"><span>Consolidated Monthly Renewal Total</span><strong>${formatINR(monthlySubtotal)}</strong></div>
      `;
      priceBreakdownList.innerHTML = rows;
    }
  }

  modePrivateBtn?.addEventListener('click', () => {
    pricingState.mode = 'PRIVATE_SHOP';
    updatePricingUI();
  });

  privateCloudAddonChk?.addEventListener('change', (e) => {
    pricingState.privateCloudAddon = Boolean(e.target.checked);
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

  /* ------------------------------------------------------------------------
     7. Windows Desktop Showcase (4 Interactive Screen Samples)
     ------------------------------------------------------------------------ */
  const desktopWindow = document.getElementById('desktopWindow');
  const desktopViewport = document.getElementById('desktopViewport');
  const desktopTabs = document.querySelectorAll('.desktop-tab');
  const winTitleIcon = document.getElementById('winTitleIcon');
  const winTitleText = document.getElementById('winTitleText');
  const winModePill = document.getElementById('winModePill');
  const desktopThemeToggle = document.getElementById('desktopThemeToggle');
  const desktopThemeIcon = document.getElementById('desktopThemeIcon');
  const desktopThemeText = document.getElementById('desktopThemeText');

  const deskState = {
    screen: 'admin-enterprise-billings',
    dashRange: 'This Month',
    invCat: 'ALL',
    invSearch: '',
    posCart: { sample_1: 2, sample_2: 4, sample_6: 1 },
    outletCart: { sample_1: 1, sample_2: 3 },
    outletStock: { sample_1: 14, sample_2: 38, sample_3: 9, sample_5: 42 },
    outletDiscMode: 'BILLWISE',
    outletDiscPreset: 'PCT10', // NONE | PCT10 | FLAT50
    outletNotice: '',
    entFilter: 'ALL',
    entFuFilter: 'ALL',
    entNotice: '',
    entSeq: 4,
    entBills: [
      {
        id: 'eb_demo_1',
        invoiceNumber: 'ENT-2026-0001',
        businessModel: 'Wholesale & Distribution',
        companyName: 'Apex Distributors Pvt. Ltd.',
        contactPerson: 'Subhajit Bose',
        contactPhone: '+91 98300 12345',
        contactEmail: 'accounts@apexdist.in',
        companyAddress: '14 Brabourne Road, Kolkata - 700001',
        shippingAddress: 'Apex Central Warehouse, Dankuni, WB',
        partyGstin: '19AABCA8492K1Z5',
        partyPan: 'AABCA8492K',
        placeOfSupply: 'West Bengal (19)',
        poNumber: 'PO-APEX-109',
        ewayBillNo: 'EWB-3819204412',
        billingDate: '2026-12-01',
        creditDays: 0,
        dueDate: '2026-12-01',
        supplyType: 'INTRA_STATE',
        subtotal: 24000,
        gstAmount: 4320,
        grandTotal: 28320,
        paidAmount: 28320,
        dueAmount: 0,
        urgency: 'SETTLED',
        daysPastDue: 0,
        ageingBucket: 'Current',
        nextFollowUpDate: '',
        channel: 'NEFT / RTGS',
        remarks: 'Paid in full via NEFT (UTR9981203)',
        ptpDate: '',
        stockDeducted: true,
        lineItems: [
          { description: 'Fresh Cream Cake (1 kg)', hsnSac: '1905', qty: 40, unit: 'Pcs', rate: 450, gst: 18 },
          { description: 'Organic Honey Jar (500g)', hsnSac: '0409', qty: 20, unit: 'Jar', rate: 300, gst: 18 },
        ],
      },
      {
        id: 'eb_demo_2',
        invoiceNumber: 'ENT-2026-0002',
        businessModel: 'Corporate / Institutional Supply',
        companyName: 'Horizon Tech Parks Ltd.',
        contactPerson: 'Neha Chatterjee',
        contactPhone: '+91 98301 55410',
        contactEmail: 'billing@horizontech.in',
        companyAddress: 'Plot 22, Sector V, Salt Lake, Kolkata',
        shippingAddress: 'Tower B Pantry Hub, Sector V, Kolkata',
        partyGstin: '21AADCH9876K1Z1',
        partyPan: 'AADCH9876K',
        placeOfSupply: 'Odisha (21)',
        poNumber: 'PO-HTP-2026-77',
        ewayBillNo: 'EWB-4410992811',
        billingDate: '2026-11-12',
        creditDays: 15,
        dueDate: '2026-11-27',
        supplyType: 'INTER_STATE',
        subtotal: 32000,
        gstAmount: 5760,
        grandTotal: 37760,
        paidAmount: 15000,
        dueAmount: 22760,
        urgency: 'OVERDUE',
        daysPastDue: 13,
        ageingBucket: '1-15d',
        nextFollowUpDate: 'Overdue (Call Now)',
        channel: 'PHONE',
        remarks: 'Accounts head confirmed balance NEFT release by Friday',
        ptpDate: '2026-12-12',
        stockDeducted: true,
        lineItems: [
          { description: 'Chocolate Brownie Gift Box', hsnSac: '1905', qty: 200, unit: 'Pcs', rate: 80, gst: 18 },
          { description: 'Butter Croissant Bulk Pack', hsnSac: '1905', qty: 200, unit: 'Pcs', rate: 80, gst: 18 },
        ],
      },
      {
        id: 'eb_demo_3',
        invoiceNumber: 'ENT-2026-0003',
        businessModel: 'Pharma, Medical & FMCG',
        companyName: 'Bengal Fresh Mart Chain',
        contactPerson: 'Arindam Sen',
        contactPhone: '+91 98744 61022',
        contactEmail: 'ap@bengalfresh.co.in',
        companyAddress: '88 Rashbehari Ave, Kolkata - 700026',
        shippingAddress: 'Same as Billing Address',
        partyGstin: '19AABCB4512M1Z9',
        partyPan: 'AABCB4512M',
        placeOfSupply: 'West Bengal (19)',
        poNumber: 'PO-BFM-408',
        ewayBillNo: '',
        billingDate: '2026-11-25',
        creditDays: 15,
        dueDate: 'Today',
        supplyType: 'INTRA_STATE',
        subtotal: 18500,
        gstAmount: 3330,
        grandTotal: 21830,
        paidAmount: 0,
        dueAmount: 21830,
        urgency: 'DUE_TODAY',
        daysPastDue: 0,
        ageingBucket: 'Current',
        nextFollowUpDate: 'Today @ 04:00 PM',
        channel: 'WHATSAPP',
        remarks: 'WhatsApp invoice reminder sent with A4 GST PDF attached',
        ptpDate: '',
        stockDeducted: true,
        lineItems: [
          { description: 'Fruit Juice (1L) Carton', hsnSac: '2009', qty: 100, unit: 'Bottle', rate: 110, gst: 18 },
          { description: 'Mineral Water 1L Case', hsnSac: '2201', qty: 150, unit: 'Bottle', rate: 50, gst: 18 },
        ],
      },
    ],
    entDraft: {
      companyName: 'Eastern Retail Distributors',
      partyGstin: '19AAECE4120N1Z3',
      businessModel: 'Wholesale & Distribution',
      supplyType: 'INTRA_STATE',
      paidPct: 50,
      lines: [
        { itemId: 'sample_1', name: 'Fresh Cream Cake (1 kg)', qty: 2, unit: 'Pcs', rate: 450, gst: 18 },
      ],
    },
  };

  function _inrWordsSim(amount) {
    const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    const b100 = (n) => (n < 20 ? ones[n] : `${tens[Math.floor(n / 10)]}${n % 10 ? ' ' + ones[n % 10] : ''}`);
    const b1000 = (n) => (n < 100 ? b100(n) : `${ones[Math.floor(n / 100)]} Hundred${n % 100 ? ' and ' + b100(n % 100) : ''}`);
    const r = Math.round(Math.abs(Number(amount || 0)));
    if (!r) return 'INR Zero Only';
    const parts = [];
    const cr = Math.floor(r / 10000000);
    let rem = r % 10000000;
    const lk = Math.floor(rem / 100000);
    rem %= 100000;
    const th = Math.floor(rem / 1000);
    rem %= 1000;
    if (cr) parts.push(`${b1000(cr)} Crore`);
    if (lk) parts.push(`${b100(lk)} Lakh`);
    if (th) parts.push(`${b100(th)} Thousand`);
    if (rem) parts.push(b1000(rem));
    return `INR ${parts.join(' ')} Only`;
  }

  function openEnterprisePdfModal(bill) {
    const sheet = document.getElementById('enterprisePdfSheet');
    if (!sheet) return;
    const b = bill || deskState.entBills[1] || deskState.entBills[0];
    const isPaid = b.dueAmount <= 0;
    const statusCls = isPaid ? 'paid' : b.paidAmount > 0 ? 'partial' : 'unpaid';
    const statusTxt = isPaid ? 'STATUS: PAID IN FULL' : b.paidAmount > 0 ? 'STATUS: PARTIAL PAID' : 'STATUS: PAYMENT DUE';
    const isInter = b.supplyType === 'INTER_STATE';
    const cgst = isInter ? 0 : b.gstAmount / 2;
    const sgst = isInter ? 0 : b.gstAmount - cgst;
    const igst = isInter ? b.gstAmount : 0;

    sheet.innerHTML = `
      <div class="epdf-banner">
        <div>
          <div style="font-size:1.15rem;font-weight:800;color:#ffffff;">Artisan Bakehouse Pvt. Ltd.</div>
          <div style="font-size:0.74rem;color:#cbd5e1;margin-top:2px;">Wholesale &amp; Gourmet Supply · Portal ID: PORTAL-BAKE01</div>
          <div style="font-size:0.74rem;color:#e2e8f0;">GSTIN: 19AABCA8492K1Z5 · Tel: +91 98300 41290</div>
          <div style="font-size:0.7rem;color:#94a3b8;">42 Park Street, Kolkata, West Bengal 700016</div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:1.05rem;font-weight:800;color:#c4b5fd;letter-spacing:0.03em;">ENTERPRISE TAX INVOICE</div>
          <div style="font-size:0.74rem;color:#cbd5e1;">${b.businessModel}</div>
          <span class="epdf-status-pill ${statusCls}">${statusTxt}</span>
        </div>
      </div>

      <div style="padding:14px 18px 18px;">
        <div class="epdf-meta-grid">
          <div class="epdf-meta-cell"><span>Invoice No.</span><strong style="color:#6d28d9;">${b.invoiceNumber}</strong></div>
          <div class="epdf-meta-cell"><span>Billing Date</span><strong>${b.billingDate}</strong></div>
          <div class="epdf-meta-cell"><span>Credit Terms</span><strong>${b.creditDays > 0 ? `Net ${b.creditDays} Days` : 'Due on Receipt'}</strong></div>
          <div class="epdf-meta-cell"><span>Payment Due Date</span><strong style="color:${isPaid ? '#059669' : '#dc2626'};">${b.dueDate}</strong></div>
          <div class="epdf-meta-cell"><span>Place of Supply</span><strong>${b.placeOfSupply || 'West Bengal (19)'}</strong></div>
          <div class="epdf-meta-cell"><span>P.O. Number</span><strong>${b.poNumber || '-'}</strong></div>
          <div class="epdf-meta-cell"><span>E-Way Bill Ref</span><strong>${b.ewayBillNo || '-'}</strong></div>
          <div class="epdf-meta-cell"><span>GST Supply Type</span><strong>${isInter ? 'Inter-State (IGST)' : 'Intra-State (CGST+SGST)'}</strong></div>
        </div>

        <div class="epdf-party-split">
          <div class="epdf-party-box">
            <div class="epdf-party-head">Billed To (Sundry Debtor / Buyer)</div>
            <div class="epdf-party-body">
              <div style="font-weight:800;color:#0f172a;font-size:0.84rem;">${b.companyName}</div>
              ${b.contactPerson ? `<div>Attn: ${b.contactPerson}</div>` : ''}
              <div>${b.companyAddress || 'Kolkata, West Bengal'}</div>
              <div>Ph: ${b.contactPhone || '+91 98300 00000'}${b.contactEmail ? ` · ${b.contactEmail}` : ''}</div>
              <div style="font-weight:700;color:#0f172a;margin-top:3px;">
                ${b.partyGstin ? `GSTIN: ${b.partyGstin}` : ''}${b.partyPan ? ` · PAN: ${b.partyPan}` : ''}
              </div>
            </div>
          </div>
          <div class="epdf-party-box">
            <div class="epdf-party-head">Shipped To / Dispatch Info</div>
            <div class="epdf-party-body">
              <div style="font-weight:700;color:#0f172a;">${b.companyName}</div>
              <div>${b.shippingAddress || b.companyAddress || 'Same as Billing Address'}</div>
              <div style="margin-top:4px;">Stock Linked: <strong style="color:#059669;">${b.stockDeducted ? 'Yes (Auto-Deducted)' : 'Custom Line'}</strong></div>
              <div>Payment Channel: <strong>${b.channel || 'NEFT / RTGS'}</strong></div>
            </div>
          </div>
        </div>

        <table class="pdf-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Item / Service Description</th>
              <th>HSN/SAC</th>
              <th>Qty</th>
              <th>Rate (₹)</th>
              <th>GST%</th>
              <th>Line Total (₹)</th>
            </tr>
          </thead>
          <tbody>
            ${(b.lineItems || []).map((li, i) => {
              const taxable = li.qty * li.rate;
              const tot = taxable * (1 + (li.gst || 18) / 100);
              return `
                <tr>
                  <td>${i + 1}</td>
                  <td><strong>${li.description}</strong></td>
                  <td>${li.hsnSac || '1905'}</td>
                  <td>${li.qty} ${li.unit || 'Pcs'}</td>
                  <td>${formatINR(li.rate, 2)}</td>
                  <td>${li.gst || 18}%</td>
                  <td><strong>${formatINR(tot, 2)}</strong></td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>

        <div class="epdf-bottom-split">
          <div class="epdf-words-box">
            <div><strong style="font-size:0.65rem;color:#64748b;text-transform:uppercase;">Amount Chargeable (In Words):</strong></div>
            <div style="font-weight:800;color:#0f172a;">${_inrWordsSim(b.grandTotal)}</div>
            <div style="display:flex;gap:14px;padding-top:4px;border-top:1px solid #e2e8f0;">
              <span>Paid: <strong style="color:#059669;">${formatINR(b.paidAmount, 2)}</strong></span>
              <span>Due: <strong style="color:${isPaid ? '#059669' : '#dc2626'};">${formatINR(b.dueAmount, 2)}</strong></span>
            </div>
            <div class="epdf-due-strip ${isPaid ? 'paid' : 'due'}">
              ${isPaid ? '✓ Invoice Settled in Full — No Pending Payment Due' : `Pending Due ${formatINR(b.dueAmount, 2)} · Due Date: ${b.dueDate}${b.nextFollowUpDate ? ` · Follow-Up: ${b.nextFollowUpDate}` : ''}`}
            </div>
            ${b.remarks ? `<div style="font-size:0.7rem;color:#475569;"><strong>Remarks:</strong> ${b.remarks}</div>` : ''}
          </div>

          <div class="pdf-summary-box" style="width:100%;">
            <div class="pdf-sum-row"><span>Taxable Amount:</span><span>${formatINR(b.subtotal, 2)}</span></div>
            ${isInter
              ? `<div class="pdf-sum-row"><span>IGST (Inter-State):</span><span>+${formatINR(igst, 2)}</span></div>`
              : `<div class="pdf-sum-row"><span>CGST (Central Tax):</span><span>+${formatINR(cgst, 2)}</span></div>
                 <div class="pdf-sum-row"><span>SGST (State Tax):</span><span>+${formatINR(sgst, 2)}</span></div>`}
            <div class="pdf-sum-row grand"><span>GRAND TOTAL:</span><span>${formatINR(b.grandTotal, 2)}</span></div>
            <div class="pdf-sum-row" style="color:#059669;font-weight:700;"><span>Amount Paid:</span><span>${formatINR(b.paidAmount, 2)}</span></div>
            <div class="pdf-sum-row" style="color:${isPaid ? '#059669' : '#dc2626'};font-weight:800;"><span>Balance Due:</span><span>${isPaid ? 'NIL (PAID)' : formatINR(b.dueAmount, 2)}</span></div>
          </div>
        </div>

        <div class="pdf-footer-note" style="margin-top:12px;">
          Generated via Deal It Desktop Enterprise B2B Suite · For Artisan Bakehouse Pvt. Ltd. (Authorised Signatory)
        </div>
      </div>
    `;
    openModal('enterprisePdfModal');
  }

  document.getElementById('openEntPdfSampleBtn')?.addEventListener('click', () => openEnterprisePdfModal(deskState.entBills[1] || deskState.entBills[0]));
  document.getElementById('openEntPdfBentoBtn')?.addEventListener('click', () => openEnterprisePdfModal(deskState.entBills[1] || deskState.entBills[0]));

  // Live PC clock ticker for the website's Enterprise Follow-Up Simulator (updates only text, zero flicker)
  setInterval(() => {
    const el = document.getElementById('deskEntLiveClock');
    if (el) {
      el.textContent = new Date().toLocaleString('en-IN', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    }
  }, 1000);

  const renderDesktopAdminSidebar = (activeNav) => {
    const pendingFuCnt = deskState.entBills.filter((b) => b.dueAmount > 0).length;
    const isEnt = activeNav.startsWith('admin-enterprise');
    return `
    <aside class="d-sidebar">
      <div>
        <div class="d-brand">
          <img src="./assets/icon-admin.png?v=2" alt="" />
          <div>
            <div class="d-brand-title">Deal<span style="color:var(--w-accent);">It</span></div>
            <div class="d-brand-sub">Desktop v3.0 · Nexus AI</div>
          </div>
        </div>
        <div class="d-company-pill">
          <div class="d-avatar">AB</div>
          <div>
            <div class="d-cname">Artisan Bakehouse</div>
            <div class="d-ccode">PORTAL-BAKE01</div>
          </div>
        </div>
        <div class="d-storage-chip">
          <span>●</span>
          <span>Firebase RTDB Live Synced</span>
        </div>
        <nav class="d-nav">
          <button type="button" class="d-nav-btn ${activeNav === 'admin-dashboard' ? 'active' : ''}" data-dnav="admin-dashboard">📊 Dashboard</button>
          <button type="button" class="d-nav-btn ${activeNav === 'admin-inventory' ? 'active' : ''}" data-dnav="admin-inventory">📦 Inventory Stock</button>
          <button type="button" class="d-nav-btn ${activeNav === 'admin-pos' ? 'active' : ''}" data-dnav="admin-pos">🧾 POS &amp; Billings</button>
          <button type="button" class="d-nav-btn ${isEnt ? 'active' : ''}" data-dnav="admin-enterprise-billings">
            🏢 Enterprise
            ${pendingFuCnt > 0 ? `<span class="d-nav-pill-cnt">${pendingFuCnt}</span>` : ''}
          </button>
          <button type="button" class="d-nav-btn" data-dnav="outlets-pos">🏪 Switch to Outlets.exe ↗</button>
        </nav>
      </div>
      <div class="d-sidebar-foot">
        <div><strong>Windows 11 Standalone</strong></div>
        <div>Signed by Soumya Naskar</div>
      </div>
    </aside>
  `;
  };

  function syncDesktopTabHighlight() {
    desktopTabs.forEach((btn) => {
      const active = btn.getAttribute('data-dscreen') === deskState.screen;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
  }

  function renderDesktopShowcase() {
    if (!desktopWindow || !desktopViewport) return;
    syncDesktopTabHighlight();

    const isOutlets = deskState.screen === 'outlets-pos';
    desktopWindow.setAttribute('data-win-accent', isOutlets ? 'purple' : 'amber');
    if (winTitleIcon) winTitleIcon.src = isOutlets ? './assets/icon-outlet.png?v=2' : './assets/icon-admin.png?v=2';
    if (winTitleText) {
      winTitleText.textContent = isOutlets
        ? 'Deal It Outlets — Branch Outlet Sales POS Counter'
        : 'Deal It — Desktop Stock Inventory, POS & Multi-Outlet Suite';
    }
    if (winModePill) {
      winModePill.textContent = isOutlets ? 'Deal It Outlets.exe · Royal Purple' : 'Deal It.exe · Royal Purple + Nexus';
    }

    if (deskState.screen === 'admin-enterprise-billings' || deskState.screen === 'admin-enterprise-followup' || deskState.screen === 'admin-enterprise-new') {
      const bills = deskState.entBills;
      const followUpQueue = bills.filter((b) => b.dueAmount > 0);
      const totalBilled = bills.reduce((s, b) => s + b.grandTotal, 0);
      const totalPaid = bills.reduce((s, b) => s + b.paidAmount, 0);
      const totalDue = bills.reduce((s, b) => s + b.dueAmount, 0);
      const collRate = totalBilled > 0 ? ((totalPaid / totalBilled) * 100).toFixed(1) : '100.0';
      const curAge = followUpQueue.filter((b) => b.ageingBucket === 'Current').reduce((s, b) => s + b.dueAmount, 0);
      const age15 = followUpQueue.filter((b) => b.ageingBucket === '1-15d').reduce((s, b) => s + b.dueAmount, 0);
      const liveClock = new Date().toLocaleString('en-IN', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });

      const subHeader = `
        <div class="d-ent-subbar">
          <div class="d-chip-bar">
            <button type="button" class="d-chip ${deskState.screen === 'admin-enterprise-billings' ? 'active' : ''}" data-dnav="admin-enterprise-billings">🧾 Billings (${bills.length})</button>
            <button type="button" class="d-chip ${deskState.screen === 'admin-enterprise-followup' ? 'active' : ''}" data-dnav="admin-enterprise-followup">📞 Follow-Up (${followUpQueue.length})</button>
            <button type="button" class="d-chip ${deskState.screen === 'admin-enterprise-new' ? 'active' : ''}" data-dnav="admin-enterprise-new">➕ New Billing + Import Stock</button>
          </div>
          <span class="d-clock-pill">🕒 PC Clock: <strong id="deskEntLiveClock">${liveClock}</strong></span>
        </div>
        ${deskState.entNotice ? `<div style="padding:8px 12px;border-radius:9px;background:var(--w-profit-soft);color:var(--w-profit);font-size:0.75rem;font-weight:700;">✓ ${deskState.entNotice}</div>` : ''}
      `;

      let innerBody = '';

      if (deskState.screen === 'admin-enterprise-billings') {
        const filtered = bills.filter((b) => {
          if (deskState.entFilter === 'PAID') return b.dueAmount <= 0;
          if (deskState.entFilter === 'PENDING') return b.dueAmount > 0;
          if (deskState.entFilter === 'OVERDUE') return b.dueAmount > 0 && b.urgency === 'OVERDUE';
          return true;
        });

        innerBody = `
          <div class="d-kpi-grid">
            <div class="d-kpi"><div class="d-kpi-label">Total B2B Billed</div><div class="d-kpi-val">${formatINR(totalBilled)}</div><div class="d-kpi-sub">${bills.length} enterprise bills</div></div>
            <div class="d-kpi profit"><div class="d-kpi-label">Amount Collected</div><div class="d-kpi-val">${formatINR(totalPaid)}</div><div class="d-kpi-sub">${collRate}% collection rate</div></div>
            <div class="d-kpi loss"><div class="d-kpi-label">Pending Due</div><div class="d-kpi-val">${formatINR(totalDue)}</div><div class="d-kpi-sub">${followUpQueue.length} in Follow-Up queue</div></div>
            <div class="d-kpi"><div class="d-kpi-label">Settled Bills</div><div class="d-kpi-val">${bills.length - followUpQueue.length}</div><div class="d-kpi-sub">Auto-cleared from Follow-Up</div></div>
          </div>

          <div class="d-ageing-strip">
            <strong style="color:var(--w-muted);text-transform:uppercase;font-size:0.65rem;">Receivables Ageing (Due):</strong>
            <span class="d-age-chip">Current: ${formatINR(curAge)}</span>
            <span class="d-age-chip ${age15 > 0 ? 'warn' : ''}">1–15d: ${formatINR(age15)}</span>
            <span class="d-age-chip">16–30d: ₹0</span>
            <span class="d-age-chip">31–60d: ₹0</span>
            <div style="margin-left:auto;display:flex;gap:5px;">
              ${['ALL', 'PAID', 'PENDING', 'OVERDUE'].map((f) => `<button type="button" class="d-chip ${deskState.entFilter === f ? 'active' : ''}" data-dent-f="${f}">${f === 'ALL' ? 'All' : f === 'PAID' ? '✓ Paid' : f === 'PENDING' ? 'Pending Due' : '⚠ Overdue'}</button>`).join('')}
            </div>
          </div>

          <div class="d-table-wrap">
            <table class="d-table">
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Party Company &amp; Model</th>
                  <th>Total</th>
                  <th>Paid / Due</th>
                  <th>Status</th>
                  <th style="text-align:right;">Simulate Actions</th>
                </tr>
              </thead>
              <tbody>
                ${filtered.map((b) => {
                  const isPaid = b.dueAmount <= 0;
                  return `
                    <tr>
                      <td>
                        <strong style="color:var(--w-accent);">${b.invoiceNumber}</strong>
                        <div style="font-size:0.66rem;color:var(--w-muted);">${b.billingDate} · ${b.supplyType === 'INTER_STATE' ? 'IGST' : 'CGST+SGST'}</div>
                      </td>
                      <td>
                        <strong>${b.companyName}</strong>
                        <div style="font-size:0.66rem;color:var(--w-muted);">${b.businessModel}</div>
                      </td>
                      <td><strong>${formatINR(b.grandTotal)}</strong></td>
                      <td>
                        <div style="color:var(--w-profit);font-size:0.7rem;font-weight:700;">Paid: ${formatINR(b.paidAmount)}</div>
                        <div style="color:${isPaid ? 'var(--w-profit)' : 'var(--w-loss)'};font-size:0.7rem;font-weight:800;">Due: ${formatINR(b.dueAmount)}</div>
                      </td>
                      <td>
                        <span class="d-badge ${isPaid ? 'profit' : b.urgency === 'OVERDUE' ? 'loss' : 'warn'}">
                          ${isPaid ? '✓ PAID' : b.urgency === 'OVERDUE' ? `⚠ OVERDUE (${b.daysPastDue}d)` : '● PENDING'}
                        </span>
                      </td>
                      <td style="text-align:right;white-space:nowrap;">
                        ${!isPaid ? `<button type="button" class="d-btn-xs profit" data-dent-pay="${b.id}">₹ Settle Due</button>` : ''}
                        <button type="button" class="d-btn-xs" data-dent-pdf="${b.id}">📄 PDF</button>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        `;
      } else if (deskState.screen === 'admin-enterprise-followup') {
        const filteredFu = followUpQueue.filter((b) => {
          if (deskState.entFuFilter === 'OVERDUE') return b.urgency === 'OVERDUE';
          if (deskState.entFuFilter === 'DUE_TODAY') return b.urgency === 'DUE_TODAY';
          return true;
        });

        innerBody = `
          <div class="d-toolbar">
            <div class="d-chip-bar">
              <button type="button" class="d-chip ${deskState.entFuFilter === 'ALL' ? 'active' : ''}" data-dent-fuf="ALL">All Pending (${followUpQueue.length})</button>
              <button type="button" class="d-chip ${deskState.entFuFilter === 'OVERDUE' ? 'active' : ''}" data-dent-fuf="OVERDUE">🔴 Overdue (${followUpQueue.filter((b) => b.urgency === 'OVERDUE').length})</button>
              <button type="button" class="d-chip ${deskState.entFuFilter === 'DUE_TODAY' ? 'active' : ''}" data-dent-fuf="DUE_TODAY">🟠 Due Today (${followUpQueue.filter((b) => b.urgency === 'DUE_TODAY').length})</button>
            </div>
            <span style="font-size:0.7rem;color:var(--w-muted);">Paid bills are <strong>automatically excluded</strong> from Follow-Up</span>
          </div>

          ${filteredFu.length === 0
            ? `<div class="d-card" style="text-align:center;padding:28px;">
                 <strong style="color:var(--w-profit);font-size:0.95rem;">✓ All Receivables Settled!</strong>
                 <div style="font-size:0.78rem;color:var(--w-muted);margin-top:6px;">No pending bills remain in Follow-Up. Create a credit invoice in <strong>New Billing + Import Stock</strong> to test stacking it here again.</div>
               </div>`
            : `
          <div class="d-table-wrap">
            <table class="d-table">
              <thead>
                <tr>
                  <th>Urgency</th>
                  <th>Client &amp; Invoice</th>
                  <th>Due Amount</th>
                  <th>Next Follow-Up &amp; Remarks</th>
                  <th style="text-align:right;">Actions</th>
                </tr>
              </thead>
              <tbody>
                ${filteredFu.map((b) => `
                  <tr>
                    <td>
                      <span class="d-badge ${b.urgency === 'OVERDUE' ? 'loss' : 'warn'}">
                        ${b.urgency === 'OVERDUE' ? `OVERDUE · ${b.daysPastDue}d` : 'DUE TODAY'}
                      </span>
                    </td>
                    <td>
                      <strong>${b.companyName}</strong>
                      <div style="font-size:0.68rem;color:var(--w-muted);">${b.invoiceNumber} · ${b.contactPhone}</div>
                    </td>
                    <td>
                      <strong style="color:var(--w-loss);">${formatINR(b.dueAmount)}</strong>
                      <div style="font-size:0.66rem;color:var(--w-muted);">of ${formatINR(b.grandTotal)}</div>
                    </td>
                    <td style="max-width:210px;">
                      <div style="font-size:0.7rem;font-weight:700;">${b.channel} · ${b.nextFollowUpDate || b.dueDate}</div>
                      <div style="font-size:0.68rem;color:var(--w-muted);">${b.remarks}</div>
                    </td>
                    <td style="text-align:right;white-space:nowrap;">
                      <button type="button" class="d-btn-xs primary" data-dent-log="${b.id}">📞 Log Call</button>
                      <button type="button" class="d-btn-xs profit" data-dent-pay="${b.id}">₹ Settle</button>
                      <button type="button" class="d-btn-xs" data-dent-pdf="${b.id}">📄 PDF</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          `}
        `;
      } else {
        // admin-enterprise-new: Interactive New Billing + Import from Stock Auto-Deduction Simulator!
        const dr = deskState.entDraft;
        const sub = dr.lines.reduce((s, l) => s + l.qty * l.rate, 0);
        const tax = Math.round(sub * 0.18 * 100) / 100;
        const grand = Math.round((sub + tax) * 100) / 100;
        const paid = Math.round(grand * (dr.paidPct / 100) * 100) / 100;
        const due = Math.max(0, Math.round((grand - paid) * 100) / 100);

        innerBody = `
          <div class="d-ent-builder-grid">
            <div class="d-card">
              <div class="d-card-head" style="margin-bottom:8px;">
                <div>
                  <div class="d-card-title">New Enterprise B2B Invoice Voucher</div>
                  <div class="d-card-sub">Imported items auto-deduct from your Inventory Stock when saved</div>
                </div>
                <span class="d-badge accent">ENT-2026-000${deskState.entSeq}</span>
              </div>

              <div class="d-ent-input-row">
                <div class="d-mini-field">
                  <label>Party Company Name</label>
                  <input class="d-mini-input" id="dentCompIn" value="${dr.companyName}" />
                </div>
                <div class="d-mini-field">
                  <label>GST Supply Type</label>
                  <select class="d-mini-select" id="dentSupSel">
                    <option value="INTRA_STATE" ${dr.supplyType === 'INTRA_STATE' ? 'selected' : ''}>Intra-State (CGST + SGST)</option>
                    <option value="INTER_STATE" ${dr.supplyType === 'INTER_STATE' ? 'selected' : ''}>Inter-State (IGST)</option>
                  </select>
                </div>
              </div>

              <div class="d-table-wrap" style="margin-bottom:8px;">
                <table class="d-table">
                  <thead><tr><th>Imported Stock Item</th><th>Qty</th><th>Rate</th><th style="text-align:right;">Total (+18% GST)</th><th></th></tr></thead>
                  <tbody>
                    ${dr.lines.length === 0
                      ? `<tr><td colspan="5" style="text-align:center;color:var(--w-muted);padding:12px;">Click <strong>+ Import</strong> on any stock item on the right →</td></tr>`
                      : dr.lines.map((l, idx) => `
                        <tr>
                          <td>
                            <strong>${l.name}</strong>
                            <div style="font-size:0.64rem;color:var(--w-profit);font-weight:700;">✓ Stock Linked (Auto-deducts)</div>
                          </td>
                          <td>
                            <div class="d-stepper">
                              <button type="button" class="d-step-btn" data-dent-ldec="${idx}">−</button>
                              <strong style="min-width:14px;text-align:center;font-size:0.74rem;">${l.qty}</strong>
                              <button type="button" class="d-step-btn plus" data-dent-linc="${idx}">+</button>
                            </div>
                          </td>
                          <td>${formatINR(l.rate)}</td>
                          <td style="text-align:right;font-weight:700;">${formatINR(l.qty * l.rate * 1.18)}</td>
                          <td><button type="button" class="d-btn-xs" data-dent-ldel="${idx}">✕</button></td>
                        </tr>
                      `).join('')}
                  </tbody>
                </table>
              </div>

              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
                <div class="d-chip-bar">
                  <button type="button" class="d-chip ${dr.paidPct === 0 ? 'active' : ''}" data-dent-pp="0">0% Credit</button>
                  <button type="button" class="d-chip ${dr.paidPct === 50 ? 'active' : ''}" data-dent-pp="50">50% Adv</button>
                  <button type="button" class="d-chip ${dr.paidPct === 100 ? 'active' : ''}" data-dent-pp="100">100% Paid</button>
                </div>
                <div style="font-size:0.74rem;">
                  Total: <strong>${formatINR(grand)}</strong> ·
                  <span style="color:${due > 0 ? 'var(--w-loss)' : 'var(--w-profit)'};font-weight:800;">
                    ${due > 0 ? `Due: ${formatINR(due)} → Follow-Up` : '✓ Paid in Full → Billings'}
                  </span>
                </div>
              </div>

              <button type="button" class="d-cta-btn" id="dentSaveBillSimBtn" ${dr.lines.length === 0 ? 'disabled' : ''}>
                💾 Save Bill, Deduct Stock &amp; Preview Enterprise PDF
              </button>
            </div>

            <div class="d-card">
              <div class="d-card-head" style="margin-bottom:8px;">
                <div>
                  <div class="d-card-title">📦 Import from Live Stock</div>
                  <div class="d-card-sub">Click + Import to pull item name, price &amp; auto-deduct stock</div>
                </div>
              </div>
              <div class="d-stock-import-list">
                ${catalogItems.slice(0, 6).map((it) => `
                  <div class="d-stock-import-row">
                    <div>
                      <div style="font-weight:700;">${it.name}</div>
                      <div style="font-size:0.66rem;color:var(--w-muted);">${formatINR(it.sellingPrice)} / ${it.unit} · <strong style="color:${it.stock <= it.minStock ? 'var(--w-warn)' : 'var(--w-profit)'};">Avail: ${it.stock}</strong></div>
                    </div>
                    <button type="button" class="d-btn-xs primary" data-dent-imp="${it.id}" ${it.stock <= 0 ? 'disabled' : ''}>+ Import</button>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        `;
      }

      desktopViewport.innerHTML = `
        <div class="d-shell">
          ${renderDesktopAdminSidebar(deskState.screen)}
          <div class="d-main">
            <div class="d-topbar">
              <div>
                <h3>Enterprise B2B Suite</h3>
                <p>B2B GST billings, Import-from-Stock auto-deduction &amp; live PC-clock Follow-Up</p>
              </div>
              <div class="d-topbar-right">
                <span class="d-badge neutral">ID: PORTAL-BAKE01</span>
                <span class="d-badge profit">● Firebase Synced</span>
              </div>
            </div>
            <div class="d-workspace">
              ${subHeader}
              ${innerBody}
            </div>
          </div>
        </div>
      `;
    } else if (deskState.screen === 'admin-dashboard') {
      const d = dashboardData[deskState.dashRange];
      const ranges = ['Today', 'This Week', 'This Month', 'All Time'];
      desktopViewport.innerHTML = `
        <div class="d-shell">
          ${renderDesktopAdminSidebar('admin-dashboard')}
          <div class="d-main">
            <div class="d-topbar">
              <div>
                <h3>Dashboard Overview</h3>
                <p>Real-time stock valuation, revenue &amp; profit margins</p>
              </div>
              <div class="d-topbar-right">
                <span class="d-badge neutral">ID: PORTAL-BAKE01</span>
                <span class="d-badge profit">● Live Synced</span>
              </div>
            </div>
            <div class="d-workspace">
              <div class="d-toolbar">
                <div class="d-chip-bar">
                  ${ranges.map((r) => `<button type="button" class="d-chip ${deskState.dashRange === r ? 'active' : ''}" data-ddash="${r}">${r}</button>`).join('')}
                </div>
                <span style="font-size:0.72rem;color:var(--w-muted);">Showing <strong>${deskState.dashRange}</strong> performance</span>
              </div>

              <div class="d-kpi-grid">
                <div class="d-kpi">
                  <div class="d-kpi-label">Central Stock Value</div>
                  <div class="d-kpi-val">${formatINR(d.stockVal)}</div>
                  <div class="d-kpi-sub">${d.itemsCount} units in warehouse</div>
                </div>
                <div class="d-kpi">
                  <div class="d-kpi-label">Sales Revenue</div>
                  <div class="d-kpi-val">${formatINR(d.revenue)}</div>
                  <div class="d-kpi-sub">${d.txns} bills logged</div>
                </div>
                <div class="d-kpi profit">
                  <div class="d-kpi-label">Net Profit</div>
                  <div class="d-kpi-val">${formatINR(d.profit)}</div>
                  <div class="d-kpi-sub">Gross profit margin</div>
                </div>
                <div class="d-kpi loss">
                  <div class="d-kpi-label">Net Loss</div>
                  <div class="d-kpi-val">${formatINR(d.loss)}</div>
                  <div class="d-kpi-sub">Zero deficit</div>
                </div>
              </div>

              <div class="d-two-col">
                <div class="d-card">
                  <div class="d-card-head">
                    <div>
                      <div class="d-card-title">Time-wise Performance</div>
                      <div class="d-card-sub">Sales Revenue vs Profit Margins</div>
                    </div>
                    <div style="display:flex;gap:10px;font-size:0.7rem;color:var(--w-muted);">
                      <span><strong style="color:var(--w-accent);">■</strong> Sales</span>
                      <span><strong style="color:var(--w-profit);">■</strong> Profit</span>
                    </div>
                  </div>
                  <div class="d-chart-bars">
                    ${d.bars.map((b) => `
                      <div class="d-bar-col">
                        <div class="d-bar-pair">
                          <div class="d-bar-sales" style="height:${b.sales}%"></div>
                          <div class="d-bar-profit" style="height:${b.profit}%"></div>
                        </div>
                        <span class="d-bar-lbl">${b.label}</span>
                      </div>
                    `).join('')}
                  </div>
                </div>

                <div class="d-card">
                  <div class="d-card-head">
                    <div>
                      <div class="d-card-title">Low Stock Alerts (2)</div>
                      <div class="d-card-sub">Items below threshold</div>
                    </div>
                    <span class="d-badge warn">Action Needed</span>
                  </div>
                  <div class="d-low-list">
                    <div class="d-low-row">
                      <div>
                        <strong>Butter Croissant</strong>
                        <div style="font-size:0.68rem;color:var(--w-warn);font-weight:700;">6 Pcs left (Limit: 12)</div>
                      </div>
                      <button type="button" class="d-chip active" data-dnav="admin-inventory">Restock</button>
                    </div>
                    <div class="d-low-row">
                      <div>
                        <strong>Organic Honey Jar (500g)</strong>
                        <div style="font-size:0.68rem;color:var(--w-warn);font-weight:700;">8 Jar left (Limit: 10)</div>
                      </div>
                      <button type="button" class="d-chip active" data-dnav="admin-inventory">Restock</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (deskState.screen === 'admin-inventory') {
      const q = deskState.invSearch.trim().toLowerCase();
      const filtered = catalogItems.filter((it) => {
        const mCat = deskState.invCat === 'ALL' || it.category === deskState.invCat;
        const mSearch =
          !q ||
          it.name.toLowerCase().includes(q) ||
          (it.category === 'THIRD_PARTY' && (it.supplier || '').toLowerCase().includes(q));
        return mCat && mSearch;
      });
      desktopViewport.innerHTML = `
        <div class="d-shell">
          ${renderDesktopAdminSidebar('admin-inventory')}
          <div class="d-main">
            <div class="d-topbar">
              <div>
                <h3>Inventory &amp; Stock Management</h3>
                <p>Supplier names appear strictly for 3rd-party procured items</p>
              </div>
              <div class="d-topbar-right">
                <span class="d-badge accent">+ Add New Item</span>
                <span class="d-badge neutral">${catalogItems.length} SKUs</span>
              </div>
            </div>
            <div class="d-workspace">
              <div class="d-toolbar">
                <input type="text" class="d-search" id="deskInvSearch" value="${deskState.invSearch}" placeholder="Search items or 3rd-party suppliers..." />
                <div class="d-chip-bar">
                  <button type="button" class="d-chip ${deskState.invCat === 'ALL' ? 'active' : ''}" data-dcat="ALL">All (${catalogItems.length})</button>
                  <button type="button" class="d-chip ${deskState.invCat === 'IN_HOUSE' ? 'active' : ''}" data-dcat="IN_HOUSE">In-House</button>
                  <button type="button" class="d-chip ${deskState.invCat === 'THIRD_PARTY' ? 'active' : ''}" data-dcat="THIRD_PARTY">3rd Party</button>
                </div>
              </div>

              <div class="d-table-wrap">
                <table class="d-table">
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th>Category</th>
                      <th>Cost Price</th>
                      <th>Selling Price</th>
                      <th>Profit Margin</th>
                      <th>Central Stock</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${filtered.map((it) => {
                      const profit = it.sellingPrice - it.costPrice;
                      const pct = ((profit / it.sellingPrice) * 100).toFixed(1);
                      const isLow = it.stock <= it.minStock;
                      return `
                        <tr>
                          <td>
                            <div style="font-weight:700;">${it.name}</div>
                            ${it.category === 'THIRD_PARTY' && it.supplier ? `<div style="font-size:0.68rem;color:var(--w-muted);">Supplier: ${it.supplier}</div>` : ''}
                          </td>
                          <td>
                            <span class="d-badge ${it.category === 'IN_HOUSE' ? 'accent' : 'neutral'}">
                              ${it.category === 'IN_HOUSE' ? 'In-House' : '3rd Party'}
                            </span>
                          </td>
                          <td>${formatINR(it.costPrice)}</td>
                          <td><strong>${formatINR(it.sellingPrice)}</strong></td>
                          <td style="color:var(--w-profit);font-weight:700;">+${formatINR(profit)} (${pct}%)</td>
                          <td>
                            <strong style="color:${isLow ? 'var(--w-warn)' : 'var(--w-text)'};">${it.stock} ${it.unit}</strong>
                            ${isLow ? `<span class="d-badge warn" style="margin-left:5px;">LOW</span>` : ''}
                          </td>
                        </tr>
                      `;
                    }).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (deskState.screen === 'admin-pos') {
      const selected = catalogItems.filter((it) => (deskState.posCart[it.id] || 0) > 0);
      const subtotal = selected.reduce((sum, it) => sum + it.sellingPrice * deskState.posCart[it.id], 0);
      const disc = subtotal * 0.05;
      const gst = (subtotal - disc) * 0.05;
      const grand = subtotal - disc + gst;
      desktopViewport.innerHTML = `
        <div class="d-shell">
          ${renderDesktopAdminSidebar('admin-pos')}
          <div class="d-main">
            <div class="d-topbar">
              <div>
                <h3>Point of Sale &amp; GST Billings</h3>
                <p>Private Shop live Firebase Cloud terminal with instant A4 Tax Invoice PDFs</p>
              </div>
              <div class="d-topbar-right">
                <span class="d-badge profit">● Firebase RTDB Live</span>
              </div>
            </div>
            <div class="d-workspace">
              <div class="d-pos-split">
                <div class="d-pos-grid">
                  ${catalogItems.slice(0, 6).map((it) => {
                    const qty = deskState.posCart[it.id] || 0;
                    return `
                      <div class="d-pos-item ${qty > 0 ? 'in-cart' : ''}">
                        <div>
                          <div style="font-weight:800;font-size:0.8rem;">${it.name}</div>
                          <div style="font-size:0.72rem;color:var(--w-muted);margin-top:2px;">${formatINR(it.sellingPrice)} / ${it.unit}</div>
                        </div>
                        <div style="display:flex;align-items:center;justify-content:space-between;">
                          <span class="d-badge ${it.stock <= it.minStock ? 'warn' : 'neutral'}">Stock: ${it.stock}</span>
                          <div class="d-stepper">
                            <button type="button" class="d-step-btn" data-dpos-dec="${it.id}" ${qty <= 0 ? 'disabled' : ''}>−</button>
                            <strong style="min-width:16px;text-align:center;font-size:0.78rem;">${qty}</strong>
                            <button type="button" class="d-step-btn plus" data-dpos-inc="${it.id}" ${qty >= it.stock ? 'disabled' : ''}>+</button>
                          </div>
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>

                <div class="d-card">
                  <div class="d-card-head">
                    <div>
                      <div class="d-card-title">Customer Bill &amp; GST Checkout</div>
                      <div class="d-card-sub">Enterprise GSTIN · 5% Off · 5% GST</div>
                    </div>
                  </div>
                  <div class="d-cart-lines">
                    ${selected.length === 0
                      ? `<div style="text-align:center;padding:16px 0;color:var(--w-muted);font-size:0.76rem;">Tap + on products to build a bill.</div>`
                      : selected.map((it) => `
                        <div class="d-cart-line">
                          <span><strong>${it.name}</strong> ×${deskState.posCart[it.id]}</span>
                          <strong>${formatINR(it.sellingPrice * deskState.posCart[it.id])}</strong>
                        </div>
                      `).join('')}
                  </div>
                  <div class="d-sum-box">
                    <div class="d-sum-row"><span style="color:var(--w-muted);">Subtotal</span><strong>${formatINR(subtotal, 2)}</strong></div>
                    <div class="d-sum-row" style="color:var(--w-profit);"><span>Discount (5%)</span><strong>−${formatINR(disc, 2)}</strong></div>
                    <div class="d-sum-row"><span style="color:var(--w-muted);">GST (5%)</span><span>+${formatINR(gst, 2)}</span></div>
                    <div class="d-sum-total"><span>Net Payable</span><span style="color:var(--w-accent);">${formatINR(grand, 2)}</span></div>
                  </div>
                  <button type="button" class="d-cta-btn" id="deskPreviewPdfBtn" ${selected.length === 0 ? 'disabled' : ''}>
                    🖨️ Complete &amp; Preview A4 GST PDF
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (deskState.screen === 'outlets-pos') {
      const outletProducts = catalogItems.filter((it) => deskState.outletStock[it.id] !== undefined);
      const selected = outletProducts.filter((it) => (deskState.outletCart[it.id] || 0) > 0);
      const totalUnits = selected.reduce((sum, it) => sum + deskState.outletCart[it.id], 0);
      const subtotal = selected.reduce((sum, it) => sum + it.sellingPrice * deskState.outletCart[it.id], 0);

      let discVal = 0;
      if (deskState.outletDiscPreset === 'PCT10') {
        discVal = Math.round(subtotal * 10) / 100;
      } else if (deskState.outletDiscPreset === 'FLAT50') {
        discVal = deskState.outletDiscMode === 'ITEMWISE' ? Math.min(subtotal, totalUnits * 20) : Math.min(subtotal, 50);
      }
      const payable = Math.max(0, subtotal - discVal);

      desktopViewport.innerHTML = `
        <div style="display:flex;flex-direction:column;min-height:540px;">
          <div class="d-outlet-topbar">
            <div class="d-outlet-pill">
              <img src="./assets/icon-outlet.png?v=2" alt="" />
              <div>
                <div style="font-weight:800;font-size:0.86rem;line-height:1.15;">Park Street Flagship</div>
                <div style="font-size:0.68rem;opacity:0.85;">Company ID: PORTAL-BAKE01</div>
              </div>
            </div>
            <div class="d-topbar-right">
              <span class="d-badge profit">● Firebase Cloud Synced</span>
              <span class="d-badge accent">Sales POS</span>
            </div>
          </div>

          <div class="d-workspace" style="flex:1;">
            ${deskState.outletNotice ? `<div style="padding:9px 12px;border-radius:10px;background:var(--w-profit-soft);color:var(--w-profit);font-size:0.78rem;font-weight:700;">✓ ${deskState.outletNotice}</div>` : ''}
            <div class="d-pos-split">
              <div class="d-pos-grid">
                ${outletProducts.map((it) => {
                  const avail = deskState.outletStock[it.id] || 0;
                  const qty = deskState.outletCart[it.id] || 0;
                  const isLow = avail > 0 && avail <= 10;
                  return `
                    <div class="d-pos-item ${qty > 0 ? 'in-cart' : ''}">
                      <div>
                        <div style="font-weight:800;font-size:0.82rem;">${it.name}</div>
                        <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:4px;">
                          <span style="font-weight:800;font-size:0.76rem;color:var(--w-accent);">${formatINR(it.sellingPrice)} / ${it.unit}</span>
                          <span class="d-badge ${avail === 0 ? 'loss' : isLow ? 'warn' : 'profit'}">
                            ${avail === 0 ? 'Out of Stock' : isLow ? `Low: ${avail}` : `Stock: ${avail}`}
                          </span>
                        </div>
                      </div>
                      <div style="display:flex;align-items:center;justify-content:space-between;padding-top:6px;border-top:1px dashed var(--w-border);">
                        <span style="font-size:0.7rem;color:var(--w-muted);">${qty > 0 ? `Line: ${formatINR(it.sellingPrice * qty)}` : 'Tap + to sell'}</span>
                        <div class="d-stepper">
                          <button type="button" class="d-step-btn" data-dout-dec="${it.id}" ${qty <= 0 ? 'disabled' : ''}>−</button>
                          <strong style="min-width:16px;text-align:center;font-size:0.78rem;">${qty}</strong>
                          <button type="button" class="d-step-btn plus" data-dout-inc="${it.id}" ${qty >= avail ? 'disabled' : ''}>+</button>
                        </div>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>

              <div class="d-card">
                <div class="d-card-head">
                  <div>
                    <div class="d-card-title">🛒 Current Bill (${totalUnits} items)</div>
                    <div class="d-card-sub">Royal Purple Branch POS Counter</div>
                  </div>
                </div>

                <div class="d-cart-lines">
                  ${selected.length === 0
                    ? `<div style="text-align:center;padding:14px 0;color:var(--w-muted);font-size:0.76rem;">Add allotted branch items to bill a customer.</div>`
                    : selected.map((it) => `
                      <div class="d-cart-line">
                        <span><strong>${it.name}</strong> ×${deskState.outletCart[it.id]}</span>
                        <strong>${formatINR(it.sellingPrice * deskState.outletCart[it.id])}</strong>
                      </div>
                    `).join('')}
                </div>

                <div style="font-size:0.7rem;font-weight:800;margin-bottom:6px;">Apply Discount Type</div>
                <div class="d-disc-chips">
                  <button type="button" class="d-disc-chip ${deskState.outletDiscMode === 'BILLWISE' ? 'active' : ''}" data-dout-mode="BILLWISE">Billwise OFF</button>
                  <button type="button" class="d-disc-chip ${deskState.outletDiscMode === 'ITEMWISE' ? 'active' : ''}" data-dout-mode="ITEMWISE">Itemwise OFF</button>
                </div>
                <div class="d-chip-bar" style="margin-bottom:10px;">
                  <button type="button" class="d-chip ${deskState.outletDiscPreset === 'NONE' ? 'active' : ''}" data-dout-preset="NONE">No Discount</button>
                  <button type="button" class="d-chip ${deskState.outletDiscPreset === 'PCT10' ? 'active' : ''}" data-dout-preset="PCT10">10% Off</button>
                  <button type="button" class="d-chip ${deskState.outletDiscPreset === 'FLAT50' ? 'active' : ''}" data-dout-preset="FLAT50">${deskState.outletDiscMode === 'ITEMWISE' ? '₹20/unit Off' : 'Flat ₹50 Off'}</button>
                </div>

                <div class="d-sum-box">
                  <div class="d-sum-row"><span style="color:var(--w-muted);">Subtotal</span><strong>${formatINR(subtotal, 2)}</strong></div>
                  ${discVal > 0 ? `<div class="d-sum-row" style="color:var(--w-profit);"><span>Discount (${deskState.outletDiscMode === 'ITEMWISE' ? 'Itemwise' : 'Billwise'})</span><strong>−${formatINR(discVal, 2)}</strong></div>` : ''}
                  <div class="d-sum-total"><span>Total Payable</span><span style="color:var(--w-accent);">${formatINR(payable, 2)}</span></div>
                </div>

                <button type="button" class="d-cta-btn" id="deskOutletCheckoutBtn" ${totalUnits === 0 ? 'disabled' : ''}>
                  Complete Sale &amp; Sync (${formatINR(payable, 2)})
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    // Bind interactive events inside Desktop Viewport
    desktopViewport.querySelectorAll('[data-dnav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        deskState.screen = btn.getAttribute('data-dnav');
        deskState.outletNotice = '';
        deskState.entNotice = '';
        renderDesktopShowcase();
      });
    });

    desktopViewport.querySelectorAll('[data-dent-f]').forEach((btn) => {
      btn.addEventListener('click', () => {
        deskState.entFilter = btn.getAttribute('data-dent-f');
        renderDesktopShowcase();
      });
    });

    desktopViewport.querySelectorAll('[data-dent-fuf]').forEach((btn) => {
      btn.addEventListener('click', () => {
        deskState.entFuFilter = btn.getAttribute('data-dent-fuf');
        renderDesktopShowcase();
      });
    });

    desktopViewport.querySelectorAll('[data-dent-pdf]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const b = deskState.entBills.find((x) => x.id === btn.getAttribute('data-dent-pdf'));
        if (b) openEnterprisePdfModal(b);
      });
    });

    desktopViewport.querySelectorAll('[data-dent-pay]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const b = deskState.entBills.find((x) => x.id === btn.getAttribute('data-dent-pay'));
        if (!b) return;
        const settledAmt = b.dueAmount;
        b.paidAmount = b.grandTotal;
        b.dueAmount = 0;
        b.urgency = 'SETTLED';
        b.daysPastDue = 0;
        b.nextFollowUpDate = '';
        b.remarks = `Settled ${formatINR(settledAmt)} in full — auto-cleared from Follow-Up!`;
        deskState.entNotice = `${b.invoiceNumber} (${b.companyName}) settled for ${formatINR(settledAmt)} — automatically removed from Follow-Up & marked PAID!`;
        renderDesktopShowcase();
      });
    });

    desktopViewport.querySelectorAll('[data-dent-log]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const b = deskState.entBills.find((x) => x.id === btn.getAttribute('data-dent-log'));
        if (!b) return;
        const nowTime = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
        b.remarks = `Call logged at ${nowTime}: Client confirmed payment transfer by tomorrow.`;
        b.nextFollowUpDate = 'Tomorrow @ 11:00 AM';
        deskState.entNotice = `Follow-Up logged for ${b.invoiceNumber} (${b.companyName}) and synced to PC clock.`;
        renderDesktopShowcase();
      });
    });

    document.getElementById('dentCompIn')?.addEventListener('input', (e) => {
      deskState.entDraft.companyName = e.target.value;
    });
    document.getElementById('dentSupSel')?.addEventListener('change', (e) => {
      deskState.entDraft.supplyType = e.target.value;
    });

    desktopViewport.querySelectorAll('[data-dent-pp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        deskState.entDraft.paidPct = Number(btn.getAttribute('data-dent-pp') || 0);
        renderDesktopShowcase();
      });
    });

    desktopViewport.querySelectorAll('[data-dent-imp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-dent-imp');
        const it = catalogItems.find((x) => x.id === id);
        if (!it || it.stock <= 0) return;
        const existing = deskState.entDraft.lines.find((l) => l.itemId === id);
        if (existing) {
          if (existing.qty < it.stock) existing.qty += 1;
        } else {
          deskState.entDraft.lines.push({ itemId: it.id, name: it.name, qty: 1, unit: it.unit, rate: it.sellingPrice, gst: 18 });
        }
        deskState.entNotice = `Imported "${it.name}" (${formatINR(it.sellingPrice)}/${it.unit}) from Stock — will auto-deduct on Save.`;
        renderDesktopShowcase();
      });
    });

    desktopViewport.querySelectorAll('[data-dent-linc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const l = deskState.entDraft.lines[Number(btn.getAttribute('data-dent-linc'))];
        const it = catalogItems.find((x) => x.id === l?.itemId);
        if (l && (!it || l.qty < it.stock)) {
          l.qty += 1;
          renderDesktopShowcase();
        }
      });
    });

    desktopViewport.querySelectorAll('[data-dent-ldec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-dent-ldec'));
        const l = deskState.entDraft.lines[idx];
        if (!l) return;
        if (l.qty <= 1) deskState.entDraft.lines.splice(idx, 1);
        else l.qty -= 1;
        renderDesktopShowcase();
      });
    });

    desktopViewport.querySelectorAll('[data-dent-ldel]').forEach((btn) => {
      btn.addEventListener('click', () => {
        deskState.entDraft.lines.splice(Number(btn.getAttribute('data-dent-ldel')), 1);
        renderDesktopShowcase();
      });
    });

    document.getElementById('dentSaveBillSimBtn')?.addEventListener('click', () => {
      const dr = deskState.entDraft;
      if (!dr.lines.length) return;
      // Deduct stock directly from catalogItems so Inventory Stock tab reflects it immediately!
      let deductedSummary = [];
      for (const l of dr.lines) {
        const it = catalogItems.find((x) => x.id === l.itemId);
        if (it) {
          const take = Math.min(it.stock, l.qty);
          it.stock = Math.max(0, it.stock - take);
          deductedSummary.push(`${it.name} (−${take})`);
        }
      }
      const sub = dr.lines.reduce((s, l) => s + l.qty * l.rate, 0);
      const gst = Math.round(sub * 0.18 * 100) / 100;
      const grand = Math.round((sub + gst) * 100) / 100;
      const paid = Math.round(grand * (dr.paidPct / 100) * 100) / 100;
      const due = Math.max(0, Math.round((grand - paid) * 100) / 100);
      const invNo = `ENT-2026-000${deskState.entSeq++}`;
      const newBill = {
        id: 'eb_sim_' + Date.now(),
        invoiceNumber: invNo,
        businessModel: dr.businessModel,
        companyName: (dr.companyName || 'Enterprise Client').trim(),
        contactPerson: 'Accounts Desk',
        contactPhone: '+91 98300 77889',
        contactEmail: 'accounts@client.in',
        companyAddress: 'Salt Lake Sector V, Kolkata',
        shippingAddress: 'Same as Billing Address',
        partyGstin: dr.partyGstin,
        partyPan: 'AAECE4120N',
        placeOfSupply: dr.supplyType === 'INTER_STATE' ? 'Odisha (21)' : 'West Bengal (19)',
        poNumber: `PO-${deskState.entSeq * 17}`,
        ewayBillNo: '',
        billingDate: new Date().toISOString().slice(0, 10),
        creditDays: due > 0 ? 15 : 0,
        dueDate: due > 0 ? 'Today' : new Date().toISOString().slice(0, 10),
        supplyType: dr.supplyType,
        subtotal: sub,
        gstAmount: gst,
        grandTotal: grand,
        paidAmount: paid,
        dueAmount: due,
        urgency: due > 0 ? 'DUE_TODAY' : 'SETTLED',
        daysPastDue: 0,
        ageingBucket: 'Current',
        nextFollowUpDate: due > 0 ? 'Today @ 05:00 PM' : '',
        channel: due > 0 ? 'PHONE' : 'NEFT / RTGS',
        remarks: due > 0 ? `New credit bill (${formatINR(due)} pending due)` : 'Paid in full at billing',
        ptpDate: '',
        stockDeducted: true,
        lineItems: dr.lines.map((l) => ({ description: l.name, hsnSac: '1905', qty: l.qty, unit: l.unit, rate: l.rate, gst: l.gst })),
      };
      deskState.entBills.unshift(newBill);
      dr.lines = [];
      deskState.screen = due > 0 ? 'admin-enterprise-followup' : 'admin-enterprise-billings';
      deskState.entNotice = `Saved ${invNo} · Stock auto-deducted (${deductedSummary.join(', ')}) — check the Inventory Stock tab!`;
      renderDesktopShowcase();
      openEnterprisePdfModal(newBill);
    });

    desktopViewport.querySelectorAll('[data-ddash]').forEach((btn) => {
      btn.addEventListener('click', () => {
        deskState.dashRange = btn.getAttribute('data-ddash');
        renderDesktopShowcase();
      });
    });

    desktopViewport.querySelectorAll('[data-dcat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        deskState.invCat = btn.getAttribute('data-dcat');
        renderDesktopShowcase();
      });
    });

    const dInvSearch = document.getElementById('deskInvSearch');
    dInvSearch?.addEventListener('input', (e) => {
      const pos = e.target.selectionStart;
      deskState.invSearch = e.target.value;
      renderDesktopShowcase();
      const ref = document.getElementById('deskInvSearch');
      if (ref) {
        ref.focus();
        ref.setSelectionRange(pos, pos);
      }
    });

    desktopViewport.querySelectorAll('[data-dpos-inc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-dpos-inc');
        const it = catalogItems.find((x) => x.id === id);
        if (it && (deskState.posCart[id] || 0) < it.stock) {
          deskState.posCart[id] = (deskState.posCart[id] || 0) + 1;
          renderDesktopShowcase();
        }
      });
    });
    desktopViewport.querySelectorAll('[data-dpos-dec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-dpos-dec');
        const cur = deskState.posCart[id] || 0;
        if (cur <= 1) delete deskState.posCart[id];
        else deskState.posCart[id] = cur - 1;
        renderDesktopShowcase();
      });
    });

    document.getElementById('deskPreviewPdfBtn')?.addEventListener('click', () => {
      tourState.posCart = { ...deskState.posCart };
      syncPdfModalFromPosCart();
      openModal('pdfModal');
    });

    desktopViewport.querySelectorAll('[data-dout-inc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-dout-inc');
        const avail = deskState.outletStock[id] || 0;
        if ((deskState.outletCart[id] || 0) < avail) {
          deskState.outletCart[id] = (deskState.outletCart[id] || 0) + 1;
          deskState.outletNotice = '';
          renderDesktopShowcase();
        }
      });
    });
    desktopViewport.querySelectorAll('[data-dout-dec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-dout-dec');
        const cur = deskState.outletCart[id] || 0;
        if (cur <= 1) delete deskState.outletCart[id];
        else deskState.outletCart[id] = cur - 1;
        deskState.outletNotice = '';
        renderDesktopShowcase();
      });
    });
    desktopViewport.querySelectorAll('[data-dout-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        deskState.outletDiscMode = btn.getAttribute('data-dout-mode');
        renderDesktopShowcase();
      });
    });
    desktopViewport.querySelectorAll('[data-dout-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        deskState.outletDiscPreset = btn.getAttribute('data-dout-preset');
        renderDesktopShowcase();
      });
    });

    document.getElementById('deskOutletCheckoutBtn')?.addEventListener('click', () => {
      let totalBilled = 0;
      let units = 0;
      for (const [id, qty] of Object.entries(deskState.outletCart)) {
        const it = catalogItems.find((x) => x.id === id);
        if (!it || qty <= 0) continue;
        deskState.outletStock[id] = Math.max(0, (deskState.outletStock[id] || 0) - qty);
        totalBilled += it.sellingPrice * qty;
        units += qty;
      }
      if (deskState.outletDiscPreset === 'PCT10') totalBilled = Math.round(totalBilled * 90) / 100;
      else if (deskState.outletDiscPreset === 'FLAT50') {
        totalBilled = Math.max(0, totalBilled - (deskState.outletDiscMode === 'ITEMWISE' ? units * 20 : 50));
      }
      deskState.outletCart = {};
      deskState.outletNotice = `Purchase Complete! Billed ${formatINR(totalBilled, 2)} — branch stock deducted & synced to HQ.`;
      renderDesktopShowcase();
    });
  }

  desktopTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      deskState.screen = btn.getAttribute('data-dscreen');
      deskState.outletNotice = '';
      deskState.entNotice = '';
      renderDesktopShowcase();
    });
  });

  document.querySelectorAll('[data-jump-dscreen]').forEach((btn) => {
    btn.addEventListener('click', () => {
      deskState.screen = btn.getAttribute('data-jump-dscreen');
      deskState.entNotice = '';
      renderDesktopShowcase();
      document.getElementById('desktop')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  desktopThemeToggle?.addEventListener('click', () => {
    if (!desktopWindow) return;
    const isDark = desktopWindow.getAttribute('data-win-theme') === 'dark';
    const next = isDark ? 'light' : 'dark';
    desktopWindow.setAttribute('data-win-theme', next);
    if (desktopThemeIcon) desktopThemeIcon.textContent = next === 'dark' ? '☀️' : '🌙';
    if (desktopThemeText) desktopThemeText.textContent = next === 'dark' ? 'Desktop Light Mode' : 'Desktop Dark Mode';
  });

  renderDesktopShowcase();

  /* ------------------------------------------------------------------------
     8. Download Platform Filter Tabs (All / Windows .exe / Android .apk)
     ------------------------------------------------------------------------ */
  const dlPlatformTabs = document.querySelectorAll('.dl-ptab');
  const dlCards = document.querySelectorAll('.dl-card[data-platform]');

  dlPlatformTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-dl-platform');
      dlPlatformTabs.forEach((t) => t.classList.toggle('active', t === tab));
      dlCards.forEach((card) => {
        const plat = card.getAttribute('data-platform');
        card.classList.toggle('hidden', target !== 'all' && plat !== target);
      });
    });
  });
})();


// =========================================================================
// Nexus AI Interactive Website Simulator & Image/PDF Catalogue Preview
// =========================================================================
(function () {
  const DEMOS = {
    growth_ideas: {
      user: "Analyze my business and suggest ideas to grow",
      bot: "<strong>Live Growth Plan:</strong><br/>1. <strong>Unlock ₹18,500 Pending Cash:</strong> Share A4 PDFs with scannable <strong>UPI Payment QR</strong> over WhatsApp.<br/>2. <strong>Free ₹7,500 Slow Stock:</strong> Bundle Slow Ceramic Vase at 10% off with best-selling Cold Brew Coffee (60% margin).<br/>3. <strong>Onboard Corporate B2B Buyers:</strong> Issue ₹0-API Govt. GST e-Invoices (NIC IRN + QR).",
      tag: "✓ Live Business Strategist (43-Intent Self-Owned ML)",
    },
    einvoice_guide: {
      user: "How do I generate a Govt e-Invoice step by step?",
      bot: "<strong>Step-by-Step Govt. GST e-Invoice (₹0 API · NIC IRP v1.1):</strong><br/>1. Tick <em>Enable Govt. GST e-Invoice</em> in Enterprise → New Billing &amp; save.<br/>2. Click <em>Save JSON &amp; Open NIC Portal</em> → upload JSON from Downloads on <code>einvoice1.gst.gov.in</code>.<br/>3. Download Signed JSON — Deal It <strong>auto-imports IRN + official NIC QR</strong> onto your A4 PDF!",
      tag: "✓ Built-In Step-by-Step Interactive Guide",
    },
    company_bills: {
      user: "Open the billings of Eastern Infra Projects",
      bot: "Opened 2 Enterprise bill(s) for <strong>Eastern Infra Projects</strong> — Total Billed ₹24,800, Paid ₹16,000, Due ₹8,800. Filtered Enterprise → Billings and opened full ledger + UPI QR preview.",
      tag: "✓ Live Database Customer Bill Opener",
    },
    einvoice_launch: {
      user: "Generate govt e-invoice for Eastern Infra Projects",
      bot: "Opened <strong>1-Click Govt. GST e-Invoice (NIC IRP v1.1)</strong> for Eastern Infra Projects (ENT-2026-009). Click <em>⚡ 1-Click: Save JSON &amp; Open NIC Portal</em> — Zero-Click Auto-Import will attach your official IRN &amp; QR automatically!",
      tag: "✓ 1-Click Govt. e-Invoice Launcher",
    },
    bn_add: {
      user: "সর্ষের তেল ২০ লিটার কেনা ১৪০ বিক্রি ১৭৫ স্টকে যোগ করো",
      bot: "<strong>'Mustard Oil'</strong> (20 Ltr, কেনা ₹140.00, বিক্রি ₹175.00, HSN 1514) পরিষ্কার ইংরেজিতে ফর্ম ভরে ইনভেন্টরিতে যোগ করার জন্য প্রস্তুত! সেভ করতে <em>'হ্যাঁ'</em> বলুন।",
      tag: "✓ Bengali Speech → Clean English Form Auto-Fill",
    },
    hi_stock: {
      user: "सरकारी ई-इनवॉइस कैसे बनाएं?",
      bot: "<strong>स्टेप-बाय-स्टेप सरकारी ई-इनवॉइस (₹0 API):</strong><br/>1. Enterprise → New Billing में <em>Enable Govt. GST e-Invoice</em> टिक करके सेव करें।<br/>2. Downloads में सेव JSON को <code>einvoice1.gst.gov.in</code> पर अपलोड करें।<br/>3. Signed JSON डाउनलोड होते ही Deal It अपने आप IRN व सरकारी QR कोड A4 PDF में जोड़ देगा!",
      tag: "✓ Hindi (हिन्दी) Step-by-Step Guide",
    },
  };

  const feed = document.getElementById("deltaSimFeed");
  const chips = document.querySelectorAll("[data-delta-demo]");
  const langPills = document.querySelectorAll("[data-delta-lang]");

  if (feed && chips.length) {
    chips.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-delta-demo");
        const demo = DEMOS[key];
        if (!demo) return;
        chips.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        feed.innerHTML = `
          <div class="delta-bubble delta-bubble-user">${demo.user}</div>
          <div class="delta-bubble delta-bubble-bot">
            ${demo.bot}
            <div><span class="delta-action-tag">${demo.tag}</span></div>
          </div>
        `;
      });
    });

    langPills.forEach((pill) => {
      pill.addEventListener("click", () => {
        const l = pill.getAttribute("data-delta-lang");
        langPills.forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
        chips.forEach((c) => {
          const cl = c.getAttribute("data-lang");
          c.style.display = l === "all" || cl === l ? "" : "none";
        });
      });
    });
  }

  const ocrTabs = document.querySelectorAll("[data-delta-ocr]");
  const ocrBox = document.getElementById("deltaOcrPreview");
  if (ocrTabs.length && ocrBox) {
    ocrTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const mode = tab.getAttribute("data-delta-ocr");
        ocrTabs.forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        if (mode === "catalog") {
          ocrBox.innerHTML = `
            <table class="delta-ocr-table">
              <thead><tr><th>Dish Name</th><th>Half Plate</th><th>Full Plate</th><th>Stock</th></tr></thead>
              <tbody>
                <tr><td><strong>Chicken Biryani</strong></td><td>₹140</td><td><strong>₹240</strong></td><td>45</td></tr>
                <tr><td><strong>Veg Chowmein</strong></td><td>₹70</td><td><strong>₹120</strong></td><td>60</td></tr>
                <tr><td><strong>Chilli Chicken</strong></td><td>₹130</td><td><strong>₹220</strong></td><td>35</td></tr>
              </tbody>
            </table>
          `;
        } else {
          ocrBox.innerHTML = `
            <table class="delta-ocr-table">
              <thead><tr><th>Product Name</th><th>HSN</th><th>Qty</th><th>Sell ₹</th></tr></thead>
              <tbody>
                <tr><td><strong>Chicken Biryani</strong></td><td><code>210690</code></td><td>45 Plate</td><td><strong>₹240.00</strong></td></tr>
                <tr><td><strong>Veg Chowmein</strong></td><td><code>190230</code></td><td>60 Plate</td><td><strong>₹120.00</strong></td></tr>
                <tr><td><strong>Chilli Chicken</strong></td><td><code>210690</code></td><td>35 Plate</td><td><strong>₹220.00</strong></td></tr>
              </tbody>
            </table>
          `;
        }
      });
    });
  }
})();

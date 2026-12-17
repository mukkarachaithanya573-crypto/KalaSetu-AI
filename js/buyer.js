(function (global) {
  const KS = (global.KalaSetu = global.KalaSetu || {});

  let buyerSearch = '';
  let buyerCategory = 'All';
  let buyerState = 'All';
  let giOnly = false;

  KS.renderBuyerWorkspace = function (state, activeTab) {
    const user = state.currentUser;
    const approvedProducts = state.products.filter((p) => p.status === 'Approved');
    const myCartItems = state.cart.filter((c) => !c.buyerId || c.buyerId === user.activeId);
    const cartCount = myCartItems.reduce((acc, c) => acc + c.qty, 0);
    const myOrders = state.orders.filter((o) => (o.buyerId && user.activeId && o.buyerId === user.activeId) || o.buyerName === user.name);
    const myDisputes = state.disputes.filter((d) => d.petitioner.includes(user.name) || d.respondent === user.name);

    const tabs = [
      { key: 'catalog', label: 'Browse Crafts Catalogs' },
      { key: 'bag', label: 'My Craft Bag', badge: cartCount > 0 ? String(cartCount) : '' },
      { key: 'orders', label: 'My Heritage Orders', badge: String(myOrders.length) },
      { key: 'disputes', label: 'Track Disputes', badge: myDisputes.length > 0 ? String(myDisputes.length) : '' },
      { key: 'profile', label: 'My Profile' }
    ];

    let panelHtml = '';

    if (activeTab === 'catalog') {
      const statesList = ['All', ...new Set(approvedProducts.map((p) => p.state))];
      const catsList = ['All', 'Textiles', 'Paintings', 'Pottery', 'Toys', 'Miscellaneous'];
      const filtered = approvedProducts.filter((p) => {
        const q = buyerSearch.trim().toLowerCase();
        const matchQ = !q || p.title.toLowerCase().includes(q) || p.artisanName.toLowerCase().includes(q) || p.hub.toLowerCase().includes(q);
        const matchC = buyerCategory === 'All' || p.category.toLowerCase() === buyerCategory.toLowerCase();
        const matchS = buyerState === 'All' || p.state === buyerState;
        const matchG = !giOnly || p.giCertified;
        return matchQ && matchC && matchS && matchG;
      });

      panelHtml = `
        <div class="card mb-4">
          <div class="flex items-center justify-between flex-wrap gap-3 mb-3">
            <div>
              <h2 style="margin:0;">Sovereign GI Crafts Marketplace</h2>
              <p class="text-muted" style="margin:2px 0 0;font-size:0.84rem;">Direct-from-loom crafts audited by the Govt GI Lab &amp; protected by KalaSetu Escrow.</p>
            </div>
            <button type="button" class="btn btn-amber btn-sm" id="buyer-open-bag-shortcut">
              ${KS.icons.cart()}
              <span>My Craft Bag (${cartCount})</span>
            </button>
          </div>

          <div class="flex flex-wrap gap-2 items-center">
            <input id="buyer-search" class="input" style="flex:1;min-width:200px;" placeholder="Search Banarasi, Madhubani, artisan, city..." value="${KS.esc(buyerSearch)}" />
            <select id="buyer-cat-select" class="select" style="width:170px;">
              ${catsList.map((c) => `<option value="${c}" ${buyerCategory === c ? 'selected' : ''}>${c === 'All' ? 'All Categories' : c}</option>`).join('')}
            </select>
            <select id="buyer-state-select" class="select" style="width:210px;">
              ${statesList.map((st) => `<option value="${KS.esc(st)}" ${buyerState === st ? 'selected' : ''}>${st === 'All' ? 'All States / UT' : KS.esc(st)}</option>`).join('')}
            </select>
            <button type="button" class="filter-pill amber ${giOnly ? 'active' : ''}" id="buyer-gi-toggle">🏆 GI Certified Only</button>
          </div>
        </div>

        <div class="cards-grid-3">
          ${filtered.map((p) => `
            <article class="card card-hover flex-col justify-between gap-3">
              <div>
                <div class="craft-img-wrap mb-3">
                  <img src="${KS.craftImages[p.imageKey] || KS.craftImages.banarasi}" alt="${KS.esc(p.title)}" />
                  <div class="craft-img-overlay-top">
                    <span class="badge badge-emerald">GI TAGGED SECURE</span>
                    <span class="badge badge-purple">Origin Verified</span>
                  </div>
                </div>
                <div class="flex items-center justify-between gap-2 mb-1">
                  <span style="font-size:0.74rem;font-weight:700;color:var(--amber-bright);text-transform:uppercase;">${KS.esc(p.category)}</span>
                  <span style="font-size:0.8rem;font-weight:700;color:var(--amber-bright);">★ ${p.rating}</span>
                </div>
                <h3 style="margin:0 0 4px;font-size:1.02rem;line-height:1.35;">${KS.esc(p.title)}</h3>
                <div style="font-size:0.8rem;color:var(--text-muted);margin-bottom:10px;">${KS.esc(p.hub)}</div>

                <div class="flex items-center justify-between" style="padding:10px;border-radius:12px;background:rgba(16,13,31,0.85);border:1px solid var(--border-subtle);">
                  <div>
                    <div style="font-size:0.66rem;color:var(--text-muted);font-weight:700;">SECURED PRICE (₹)</div>
                    <div class="text-amber" style="font-weight:900;font-size:1.08rem;">${KS.formatINR(p.price)}</div>
                  </div>
                  <div style="text-align:right;">
                    <div style="font-size:0.66rem;color:var(--text-muted);font-weight:700;">HERITAGE LOOM</div>
                    <div style="font-size:0.82rem;font-weight:700;">${KS.esc(p.artisanName)}</div>
                  </div>
                </div>
              </div>

              <div class="flex gap-2 mt-1">
                <button type="button" class="btn btn-ghost w-full" data-buyer-detail="${p.id}">Inspect</button>
                <button type="button" class="btn btn-amber w-full" data-buyer-add="${p.id}" ${p.stock < 1 ? 'disabled' : ''}>${p.stock < 1 ? 'Sold Out' : '+ Craft Bag'}</button>
              </div>
            </article>
          `).join('')}
        </div>
      `;
    } else if (activeTab === 'bag') {
      const bagItems = myCartItems.map((c) => {
        const prod = state.products.find((p) => p.id === c.productId);
        return prod ? { ...c, prod } : null;
      }).filter(Boolean);
      const total = bagItems.reduce((acc, item) => acc + item.prod.price * item.qty, 0);

      panelHtml = `
        <div class="card">
          <div class="flex items-center justify-between flex-wrap gap-2 mb-4">
            <div>
              <h2 style="margin:0;">My Craft Bag</h2>
              <p class="text-muted" style="margin:2px 0 0;font-size:0.84rem;">100% of fair-price proceeds lock inside KalaSetu Escrow until verified delivery.</p>
            </div>
            <span class="badge badge-emerald">KalaSetu Escrow Protected</span>
          </div>

          ${bagItems.length === 0 ? `
            <div style="padding:36px;text-align:center;border:1px dashed var(--border-subtle);border-radius:16px;">
              <div style="font-size:1.05rem;font-weight:700;margin-bottom:6px;">Your Craft Bag is empty</div>
              <p class="text-muted" style="margin:0 0 16px;font-size:0.86rem;">Explore GI-verified Indian heritage crafts in the catalog.</p>
              <button type="button" class="btn btn-amber" id="bag-browse-btn">Browse Crafts Catalogs →</button>
            </div>
          ` : `
            <div class="flex-col gap-3 mb-4">
              ${bagItems.map(({ prod, qty }) => `
                <div style="border:1px solid var(--border-subtle);border-radius:14px;padding:14px;background:rgba(16,13,31,0.85);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;">
                  <div class="flex items-center gap-3" style="min-width:220px;flex:1;">
                    <img src="${KS.craftImages[prod.imageKey] || KS.craftImages.banarasi}" alt="${KS.esc(prod.title)}" style="width:82px;height:58px;object-fit:cover;border-radius:10px;" />
                    <div>
                      <div style="font-weight:700;">${KS.esc(prod.title)}</div>
                      <div style="font-size:0.78rem;color:var(--text-muted);">${KS.esc(prod.artisanName)} • ${KS.esc(prod.hub)}</div>
                      <div class="text-amber" style="font-weight:700;font-size:0.88rem;margin-top:2px;">${KS.formatINR(prod.price)} each</div>
                    </div>
                  </div>
                  <div class="flex items-center gap-2">
                    <button type="button" class="btn btn-ghost btn-sm" data-bag-dec="${prod.id}">−</button>
                    <span class="font-mono" style="min-width:26px;text-align:center;font-weight:700;">${qty}</span>
                    <button type="button" class="btn btn-ghost btn-sm" data-bag-inc="${prod.id}">+</button>
                    <button type="button" class="btn btn-crimson btn-sm" data-bag-rm="${prod.id}">Remove</button>
                  </div>
                  <div class="text-amber" style="font-weight:800;font-size:1.05rem;min-width:96px;text-align:right;">
                    ${KS.formatINR(prod.price * qty)}
                  </div>
                </div>
              `).join('')}
            </div>

            <div style="border:1px solid rgba(16,185,129,0.4);background:rgba(16,185,129,0.08);border-radius:16px;padding:18px;">
              <div class="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <div class="form-label text-emerald">TOTAL FAIR PRICE BOOKING AMOUNT</div>
                  <div style="font-size:1.65rem;font-weight:900;color:#fff;">${KS.formatINR(total)}</div>
                  <div style="font-size:0.8rem;color:var(--text-secondary);">Includes GI Registry Seal &amp; Escrow Buyer Protection</div>
                </div>
                <button type="button" class="btn btn-amber" id="buyer-checkout-btn">PROCEED WITH ESCROW PURCHASE CHECKOUT →</button>
              </div>
            </div>
          `}
        </div>
      `;
    } else if (activeTab === 'orders') {
      panelHtml = `
        <div class="card">
          <div class="flex items-center justify-between flex-wrap gap-2 mb-4">
            <div>
              <h2 style="margin:0;">My Heritage Orders</h2>
              <p class="text-muted" style="margin:2px 0 0;font-size:0.84rem;">Live escrow delivery tracking synced directly with Artisan fulfillment actions.</p>
            </div>
            <span class="badge badge-purple">${myOrders.length} Orders</span>
          </div>

          <div class="flex-col gap-3">
            ${myOrders.map((ord) => {
              const stepIdx = ord.status === 'Delivered' ? 3 : ord.status === 'Shipped' ? 2 : 1;
              return `
                <div style="border:1px solid var(--border-subtle);border-radius:16px;padding:16px;background:rgba(16,13,31,0.85);">
                  <div class="flex items-start justify-between flex-wrap gap-2">
                    <div>
                      <span class="font-mono badge badge-slate">#${KS.esc(ord.id)}</span>
                      <h3 style="margin:8px 0 4px;font-size:1.06rem;">${KS.esc(ord.productTitle)}</h3>
                      <div style="font-size:0.82rem;color:var(--text-muted);">Artisan: <strong class="text-secondary">${KS.esc(ord.artisanName)}</strong> • Qty: ${ord.qty} • Date: ${KS.esc(ord.date)}</div>
                    </div>
                    <div style="text-align:right;">
                      <div class="text-amber" style="font-weight:900;font-size:1.15rem;">${KS.formatINR(ord.amount)}</div>
                      <span class="badge ${ord.status === 'Delivered' ? 'badge-emerald' : ord.status === 'Shipped' ? 'badge-purple' : 'badge-amber'} mt-1">${KS.esc(ord.status)}</span>
                    </div>
                  </div>

                  <div class="progress-track mt-3">
                    <div class="progress-seg ${stepIdx >= 1 ? 'filled' : ''}"></div>
                    <div class="progress-seg ${stepIdx >= 2 ? 'filled' : ''}"></div>
                    <div class="progress-seg ${stepIdx >= 3 ? 'filled' : ''}"></div>
                  </div>
                  <div class="flex justify-between" style="font-size:0.74rem;color:var(--text-muted);">
                    <span>1. Pending (Escrow Locked)</span>
                    <span>2. Shipped</span>
                    <span>3. Delivered</span>
                  </div>

                  <div class="flex gap-2 flex-wrap mt-3">
                    <button type="button" class="btn btn-ghost btn-sm" data-track-order="${ord.id}">Track Order</button>
                    <button type="button" class="btn btn-crimson btn-sm" data-file-complaint="${ord.id}">File Complaint</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    } else if (activeTab === 'disputes') {
      panelHtml = `
        <div class="card">
          <div class="flex items-center justify-between flex-wrap gap-2 mb-4">
            <div>
              <h2 style="margin:0;">Track Disputes</h2>
              <p class="text-muted" style="margin:2px 0 0;font-size:0.84rem;">Live Ombudsman escrow rulings &amp; complaint resolutions.</p>
            </div>
            <span class="badge badge-amber">${myDisputes.length} Cases</span>
          </div>

          ${myDisputes.length === 0 ? `
            <div style="padding:32px;text-align:center;border:1px dashed var(--border-subtle);border-radius:14px;">
              <p class="text-muted" style="margin:0;">No active complaints filed. You can file a complaint from any order inside My Heritage Orders.</p>
            </div>
          ` : `
            <div class="flex-col gap-3">
              ${myDisputes.map((d) => `
                <div style="border:1px solid var(--border-subtle);border-radius:14px;padding:15px;background:rgba(16,13,31,0.85);">
                  <div class="flex items-center justify-between gap-2 mb-1">
                    <strong>${KS.esc(d.title)}</strong>
                    <span class="badge ${d.status === 'RESOLVED' ? 'badge-emerald' : 'badge-amber'}">${KS.esc(d.status)}</span>
                  </div>
                  <div style="font-size:0.78rem;color:var(--text-muted);margin-bottom:6px;">Respondent: ${KS.esc(d.respondent)} • ${KS.esc(d.date)}</div>
                  <p style="margin:0;font-size:0.86rem;color:var(--text-secondary);">${KS.esc(d.description)}</p>
                  ${d.status === 'RESOLVED' ? `
                    <div style="margin-top:10px;padding:10px;border-radius:10px;background:var(--emerald-soft);border:1px solid rgba(16,185,129,0.4);font-size:0.83rem;">
                      <strong class="text-emerald">Ombudsman Ruling: ${KS.esc(d.ruling)}</strong><br/>
                      <span>${KS.esc(d.resolutionNote)}</span>
                    </div>
                  ` : ''}
                </div>
              `).join('')}
            </div>
          `}
        </div>
      `;
    } else if (activeTab === 'profile') {
      panelHtml = KS.renderProfilePanel(state);
    }

    return { tabs, panelHtml };
  };

  function openProductDetailModal(prod) {
    KS.openModal(`
      <div class="modal-header">
        <div>
          <span class="badge badge-emerald">VERIFIED GEOGRAPHICAL INDICATION ORIGINAL</span>
          <h2 style="margin:8px 0 2px;font-size:1.35rem;">${KS.esc(prod.title)}</h2>
          <div style="font-size:0.82rem;color:var(--text-muted);">${KS.esc(prod.category)} • ${KS.esc(prod.hub)}</div>
        </div>
        <button class="btn btn-ghost btn-sm" id="pd-close">Close</button>
      </div>
      <div class="craft-img-wrap mb-3" style="max-height:240px;">
        <img src="${KS.craftImages[prod.imageKey] || KS.craftImages.banarasi}" alt="${KS.esc(prod.title)}" />
      </div>
      <div class="ws-kpi-grid-3 mb-3">
        <div class="kpi-tile" style="padding:12px;">
          <div class="kpi-label">PRICE</div>
          <div class="text-amber" style="font-weight:900;font-size:1.25rem;">${KS.formatINR(prod.price)}</div>
        </div>
        <div class="kpi-tile" style="padding:12px;">
          <div class="kpi-label">LOOM MASTER</div>
          <div style="font-weight:700;font-size:0.95rem;margin-top:4px;">${KS.esc(prod.artisanName)}</div>
        </div>
        <div class="kpi-tile" style="padding:12px;">
          <div class="kpi-label">STOCK AVAILABILITY</div>
          <div class="text-emerald" style="font-weight:700;font-size:0.95rem;margin-top:4px;">${prod.stock} Ready in Cluster</div>
        </div>
      </div>
      <div style="background:rgba(16,13,31,0.85);border:1px solid var(--border-subtle);border-radius:14px;padding:14px;margin-bottom:12px;">
        <div class="form-label text-purple mb-1">CRAFT DESCRIPTION &amp; WEAVE LOG</div>
        <p style="margin:0 0 8px;font-size:0.88rem;color:var(--text-secondary);">${KS.esc(prod.description)}</p>
        <div style="font-size:0.8rem;color:var(--amber-bright);">${KS.esc(prod.weaveLog)}</div>
      </div>
      <div style="font-size:0.82rem;color:var(--text-muted);margin-bottom:16px;">
        <strong>Sustainability Notes:</strong> ${KS.esc(prod.sustainability)}
      </div>
      <button type="button" class="btn btn-amber w-full" id="pd-add-bag">ADD TO CRAFT BAG</button>
    `);

    document.getElementById('pd-close').onclick = KS.closeModal;
    document.getElementById('pd-add-bag').onclick = () => {
      addToCart(prod.id);
      KS.closeModal();
    };
  }

  function addToCart(productId) {
    KS.store.update((s) => {
      const buyerId = s.currentUser ? s.currentUser.activeId : 'BUY-001';
      const existing = s.cart.find((c) => c.productId === productId && (!c.buyerId || c.buyerId === buyerId));
      if (existing) {
        existing.qty += 1;
      } else {
        s.cart.push({ productId, qty: 1, buyerId });
      }
    });
    KS.toast('Added GI-certified craft to your Craft Bag.', 'success');
  }

  function openCheckoutModal(state) {
    const user = state.currentUser;
    const bagItems = state.cart
      .filter((c) => !c.buyerId || c.buyerId === user.activeId)
      .map((c) => {
        const prod = state.products.find((p) => p.id === c.productId);
        return prod ? { ...c, prod } : null;
      }).filter(Boolean);
    const total = bagItems.reduce((acc, item) => acc + item.prod.price * item.qty, 0);

    let step = 'Address';
    const formData = {
      fullName: state.currentUser.name || 'Anjali Sharma',
      phone: '+91 98112 44019',
      addressLine: 'B-42, Defence Colony',
      city: 'New Delhi',
      state: 'Delhi',
      postalCode: '110024',
      paymentMethod: 'Secure Instant UPI (Fastest Dispatch Link)'
    };

    const paymentOptions = [
      'Secure Instant UPI (Fastest Dispatch Link)',
      'Net Banking from Nationalized Banks',
      'Credit Card (Premium Merchant Shielded)',
      'Standard Debit Card Network',
      'Cash on Delivery (Approved for certified micro weavers)'
    ];

    function renderStep() {
      const stepOrder = ['Address', 'Payment', 'Review', 'Processing', 'Done'];
      const currIdx = stepOrder.indexOf(step);

      const stepperHtml = `
        <div class="stepper-row mb-4">
          ${stepOrder.map((st, idx) => `
            <span class="step-chip ${idx < currIdx ? 'done' : idx === currIdx ? 'active' : ''}">${idx + 1}. ${st}</span>
          `).join('')}
        </div>
      `;

      let bodyHtml = '';
      if (step === 'Address') {
        bodyHtml = `
          <form id="co-addr-form" class="flex-col gap-3">
            <div class="cards-grid-2">
              <div class="form-group">
                <label class="form-label" for="co-name">RECIPIENT FULL NAME</label>
                <input id="co-name" class="input" required value="${KS.esc(formData.fullName)}" />
              </div>
              <div class="form-group">
                <label class="form-label" for="co-phone">PHONE NUMBER</label>
                <input id="co-phone" class="input" required value="${KS.esc(formData.phone)}" />
              </div>
            </div>
            <div class="form-group">
              <label class="form-label" for="co-line">ADDRESS LINE</label>
              <input id="co-line" class="input" required value="${KS.esc(formData.addressLine)}" />
            </div>
            <div class="cards-grid-3">
              <div class="form-group">
                <label class="form-label" for="co-city">CITY</label>
                <input id="co-city" class="input" required value="${KS.esc(formData.city)}" />
              </div>
              <div class="form-group">
                <label class="form-label" for="co-state">STATE</label>
                <input id="co-state" class="input" required value="${KS.esc(formData.state)}" />
              </div>
              <div class="form-group">
                <label class="form-label" for="co-pin">POSTAL CODE</label>
                <input id="co-pin" class="input" required pattern="[0-9]{6}" value="${KS.esc(formData.postalCode)}" />
              </div>
            </div>
            <button type="submit" class="btn btn-amber mt-2">Continue to Payment →</button>
          </form>
        `;
      } else if (step === 'Payment') {
        bodyHtml = `
          <form id="co-pay-form" class="flex-col gap-2">
            ${paymentOptions.map((opt) => `
              <label style="display:flex;align-items:center;gap:10px;padding:12px;border:1px solid var(--border-subtle);border-radius:12px;background:rgba(16,13,31,0.85);cursor:pointer;">
                <input type="radio" name="co_pay" value="${KS.esc(opt)}" ${formData.paymentMethod === opt ? 'checked' : ''} />
                <span style="font-size:0.9rem;font-weight:600;">${KS.esc(opt)}</span>
              </label>
            `).join('')}
            <div class="flex justify-between gap-2 mt-3">
              <button type="button" class="btn btn-ghost" id="co-back-addr">← Back</button>
              <button type="submit" class="btn btn-amber">Review Lock-In Order →</button>
            </div>
          </form>
        `;
      } else if (step === 'Review') {
        bodyHtml = `
          <div class="flex-col gap-3">
            <div style="border:1px solid var(--border-subtle);border-radius:14px;padding:14px;background:rgba(16,13,31,0.85);">
              <div class="form-label mb-2">PACKAGED ITEMS SUMMARY</div>
              ${bagItems.map((i) => `
                <div class="flex justify-between" style="font-size:0.86rem;padding:4px 0;">
                  <span>${KS.esc(i.prod.title)} × ${i.qty}</span>
                  <strong class="text-amber">${KS.formatINR(i.prod.price * i.qty)}</strong>
                </div>
              `).join('')}
              <div style="border-top:1px solid var(--border-subtle);margin-top:8px;padding-top:8px;" class="flex justify-between">
                <strong>Grand Escrow Allocation</strong>
                <strong class="text-amber" style="font-size:1.15rem;">${KS.formatINR(total)}</strong>
              </div>
            </div>

            <div class="cards-grid-2">
              <div style="border:1px solid var(--border-subtle);border-radius:12px;padding:12px;">
                <div class="form-label mb-1">DELIVERY ADDRESS</div>
                <div style="font-size:0.84rem;">${KS.esc(formData.fullName)} (${KS.esc(formData.phone)})<br/>${KS.esc(formData.addressLine)}, ${KS.esc(formData.city)}, ${KS.esc(formData.state)} - ${KS.esc(formData.postalCode)}</div>
              </div>
              <div style="border:1px solid var(--border-subtle);border-radius:12px;padding:12px;">
                <div class="form-label mb-1">PAYMENT METHOD</div>
                <div style="font-size:0.84rem;margin-bottom:6px;">${KS.esc(formData.paymentMethod)}</div>
                <button type="button" class="btn btn-ghost btn-sm" id="co-change-pay">Change Payment</button>
              </div>
            </div>

            <button type="button" class="btn btn-emerald w-full" id="co-place-order">PLACE LOCK-IN ORDER</button>
          </div>
        `;
      } else if (step === 'Processing') {
        bodyHtml = `
          <div style="padding:36px 16px;text-align:center;">
            <div class="flex justify-center mb-3"><div class="spinner"></div></div>
            <h3 style="margin:0 0 6px;color:var(--amber-bright);">ALLOCATING SAFE ESCROW SAFETIES...</h3>
            <p class="text-muted" style="margin:0;font-size:0.86rem;">Locking GI Certificate hashes &amp; reserving artisan loom fulfillment slots.</p>
          </div>
        `;
      } else if (step === 'Done') {
        bodyHtml = `
          <div style="padding:20px 10px;text-align:center;">
            <div class="flex justify-center mb-3">
              <div style="width:58px;height:58px;border-radius:999px;background:var(--emerald-soft);border:2px solid var(--emerald);display:flex;align-items:center;justify-content:center;color:var(--emerald);">
                ${KS.icons.check()}
              </div>
            </div>
            <h3 style="margin:0 0 12px;color:var(--emerald);">BOOKING CONFIRMATION ISSUED!</h3>
            <div style="max-width:400px;margin:0 auto 18px;text-align:left;border:1px solid var(--border-subtle);border-radius:14px;padding:14px;background:rgba(16,13,31,0.85);font-size:0.86rem;">
              <div class="flex justify-between py-1"><span>Merchant:</span><strong>KalaSetu Heritage Pool</strong></div>
              <div class="flex justify-between py-1"><span>Status:</span><strong class="text-emerald">Active Secures Verified</strong></div>
              <div class="flex justify-between py-1"><span>Reference:</span><strong class="font-mono text-amber">REF-KS-2026</strong></div>
            </div>
            <button type="button" class="btn btn-amber" id="co-view-orders">View My Orders Timeline →</button>
          </div>
        `;
      }

      KS.openModal(`
        <div class="modal-header">
          <div>
            <span class="badge badge-purple">KALASETU ESCROW CHECKOUT</span>
            <h2 style="margin:6px 0 0;font-size:1.3rem;">5-Step Sovereign Purchase Flow</h2>
          </div>
          ${step !== 'Processing' ? `<button class="btn btn-ghost btn-sm" id="co-close">Close</button>` : ''}
        </div>
        ${stepperHtml}
        ${bodyHtml}
      `, { preventBackdropClose: step === 'Processing' });

      const closeBtn = document.getElementById('co-close');
      if (closeBtn) closeBtn.onclick = KS.closeModal;

      if (step === 'Address') {
        document.getElementById('co-addr-form').onsubmit = (e) => {
          e.preventDefault();
          formData.fullName = document.getElementById('co-name').value.trim();
          formData.phone = document.getElementById('co-phone').value.trim();
          formData.addressLine = document.getElementById('co-line').value.trim();
          formData.city = document.getElementById('co-city').value.trim();
          formData.state = document.getElementById('co-state').value.trim();
          formData.postalCode = document.getElementById('co-pin').value.trim();
          step = 'Payment';
          renderStep();
        };
      } else if (step === 'Payment') {
        document.getElementById('co-back-addr').onclick = () => { step = 'Address'; renderStep(); };
        document.getElementById('co-pay-form').onsubmit = (e) => {
          e.preventDefault();
          const chosen = document.querySelector('input[name="co_pay"]:checked');
          if (chosen) formData.paymentMethod = chosen.value;
          step = 'Review';
          renderStep();
        };
      } else if (step === 'Review') {
        document.getElementById('co-change-pay').onclick = () => { step = 'Payment'; renderStep(); };
        document.getElementById('co-place-order').onclick = () => {
          step = 'Processing';
          renderStep();
          setTimeout(() => {
            KS.store.update((s) => {
              const fullAddress = `${formData.addressLine}, ${formData.city}, ${formData.state} - ${formData.postalCode}`;
              bagItems.forEach(({ prod, qty }) => {
                const pRef = s.products.find((x) => x.id === prod.id);
                if (pRef) pRef.stock = Math.max(0, pRef.stock - qty);
                s.orders.unshift({
                  id: 'ORD-' + Math.floor(100000 + Math.random() * 899999),
                  productId: prod.id,
                  productTitle: prod.title,
                  artisanId: prod.artisanId,
                  artisanName: prod.artisanName,
                  buyerId: state.currentUser.activeId,
                  buyerName: state.currentUser.name,
                  qty,
                  amount: prod.price * qty,
                  status: 'Pending',
                  paymentMethod: formData.paymentMethod,
                  address: fullAddress,
                  date: new Date().toISOString().slice(0, 10),
                  timeline: [
                    { step: 'Escrow Locked (REF-KS-2026)', time: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) }
                  ]
                });
              });
              s.cart = s.cart.filter((c) => c.buyerId && c.buyerId !== state.currentUser.activeId);
            });
            step = 'Done';
            renderStep();
            KS.toast('Escrow checkout complete! Orders synced with Artisan dashboard.', 'success');
          }, 950);
        };
      } else if (step === 'Done') {
        document.getElementById('co-view-orders').onclick = () => {
          KS.closeModal();
          KS.store.setActiveTab(2, 'orders');
        };
      }
    }

    renderStep();
  }

  KS.bindBuyerEvents = function (state) {
    KS.bindProfileEvents(state);
    const searchEl = document.getElementById('buyer-search');
    if (searchEl) {
      searchEl.oninput = () => {
        buyerSearch = searchEl.value;
        KS.store.update(() => {});
      };
    }
    const catEl = document.getElementById('buyer-cat-select');
    if (catEl) {
      catEl.onchange = () => {
        buyerCategory = catEl.value;
        KS.store.update(() => {});
      };
    }
    const stEl = document.getElementById('buyer-state-select');
    if (stEl) {
      stEl.onchange = () => {
        buyerState = stEl.value;
        KS.store.update(() => {});
      };
    }
    const giBtn = document.getElementById('buyer-gi-toggle');
    if (giBtn) {
      giBtn.onclick = () => {
        giOnly = !giOnly;
        KS.store.update(() => {});
      };
    }
    const bagShortcut = document.getElementById('buyer-open-bag-shortcut');
    if (bagShortcut) {
      bagShortcut.onclick = () => KS.store.setActiveTab(2, 'bag');
    }
    const bagBrowseBtn = document.getElementById('bag-browse-btn');
    if (bagBrowseBtn) {
      bagBrowseBtn.onclick = () => KS.store.setActiveTab(2, 'catalog');
    }

    document.querySelectorAll('[data-buyer-detail]').forEach((btn) => {
      btn.onclick = () => {
        const prod = state.products.find((p) => p.id === btn.getAttribute('data-buyer-detail'));
        if (prod) openProductDetailModal(prod);
      };
    });

    document.querySelectorAll('[data-buyer-add]').forEach((btn) => {
      btn.onclick = () => addToCart(btn.getAttribute('data-buyer-add'));
    });

    document.querySelectorAll('[data-bag-inc]').forEach((btn) => {
      btn.onclick = () => {
        const pid = btn.getAttribute('data-bag-inc');
        KS.store.update((s) => {
          const bid = s.currentUser ? s.currentUser.activeId : 'BUY-001';
          const c = s.cart.find((x) => x.productId === pid && (!x.buyerId || x.buyerId === bid));
          if (c) c.qty += 1;
        });
      };
    });

    document.querySelectorAll('[data-bag-dec]').forEach((btn) => {
      btn.onclick = () => {
        const pid = btn.getAttribute('data-bag-dec');
        KS.store.update((s) => {
          const bid = s.currentUser ? s.currentUser.activeId : 'BUY-001';
          const idx = s.cart.findIndex((x) => x.productId === pid && (!x.buyerId || x.buyerId === bid));
          if (idx >= 0) {
            if (s.cart[idx].qty > 1) s.cart[idx].qty -= 1;
            else s.cart.splice(idx, 1);
          }
        });
      };
    });

    document.querySelectorAll('[data-bag-rm]').forEach((btn) => {
      btn.onclick = () => {
        const pid = btn.getAttribute('data-bag-rm');
        KS.store.update((s) => {
          const bid = s.currentUser ? s.currentUser.activeId : 'BUY-001';
          s.cart = s.cart.filter((x) => !(x.productId === pid && (!x.buyerId || x.buyerId === bid)));
        });
        KS.toast('Item removed from Craft Bag.', 'info');
      };
    });

    const coBtn = document.getElementById('buyer-checkout-btn');
    if (coBtn) {
      coBtn.onclick = () => openCheckoutModal(state);
    }

    // Track Order Modal
    document.querySelectorAll('[data-track-order]').forEach((btn) => {
      btn.onclick = () => {
        const ord = state.orders.find((o) => o.id === btn.getAttribute('data-track-order'));
        if (!ord) return;
        KS.openModal(`
          <div class="modal-header">
            <div>
              <span class="badge badge-purple font-mono">#${KS.esc(ord.id)}</span>
              <h3 style="margin:6px 0 0;">Order Escrow Timeline</h3>
            </div>
            <button class="btn btn-ghost btn-sm" id="tr-close">Close</button>
          </div>
          <p style="font-size:0.86rem;color:var(--text-secondary);"><strong>${KS.esc(ord.productTitle)}</strong> • ${KS.formatINR(ord.amount)}</p>
          <p style="font-size:0.82rem;color:var(--text-muted);">Delivery: ${KS.esc(ord.address)}</p>
          <div class="flex-col gap-2 mt-3">
            ${ord.timeline.map((t) => `
              <div style="border-left:3px solid var(--emerald);padding:8px 12px;background:rgba(16,13,31,0.85);border-radius:0 10px 10px 0;">
                <div style="font-weight:700;font-size:0.88rem;">${KS.esc(t.step)}</div>
                <div style="font-size:0.75rem;color:var(--text-muted);">${KS.esc(t.time)}</div>
              </div>
            `).join('')}
          </div>
        `, { size: 'sm' });
        document.getElementById('tr-close').onclick = KS.closeModal;
      };
    });

    // File Complaint Modal -> submits to Ombudsman
    document.querySelectorAll('[data-file-complaint]').forEach((btn) => {
      btn.onclick = () => {
        const ord = state.orders.find((o) => o.id === btn.getAttribute('data-file-complaint'));
        if (!ord) return;
        KS.openModal(`
          <div class="modal-header">
            <h3 style="margin:0;">File Escrow Complaint (#${KS.esc(ord.id)})</h3>
            <button class="btn btn-ghost btn-sm" id="fc-close">Close</button>
          </div>
          <form id="fc-form" class="flex-col gap-3">
            <div class="form-group">
              <label class="form-label" for="fc-subject">COMPLAINT SUBJECT</label>
              <input id="fc-subject" class="input" required value="Quality / Delivery Audit for ${KS.esc(ord.productTitle)}" />
            </div>
            <div class="form-group">
              <label class="form-label" for="fc-desc">ISSUE DESCRIPTION</label>
              <textarea id="fc-desc" class="textarea" required placeholder="Describe weave discrepancy, dispatch delay, or GI tag mismatch..."></textarea>
            </div>
            <button type="submit" class="btn btn-crimson">Submit to Ombudsman Resolver</button>
          </form>
        `, { size: 'sm' });
        document.getElementById('fc-close').onclick = KS.closeModal;
        document.getElementById('fc-form').onsubmit = (e) => {
          e.preventDefault();
          const title = document.getElementById('fc-subject').value.trim();
          const description = document.getElementById('fc-desc').value.trim();
          KS.store.update((s) => {
            s.disputes.unshift({
              id: 'DSP-' + Math.floor(920 + Math.random() * 79),
              title,
              issueType: 'Buyer Escrow Dispute',
              petitioner: `${state.currentUser.name} (Buyer)`,
              respondent: ord.artisanName,
              status: 'PENDING',
              amountInEscrow: ord.amount,
              description,
              ruling: '',
              resolutionNote: '',
              date: new Date().toISOString().slice(0, 10)
            });
          });
          KS.closeModal();
          KS.toast('Complaint filed! Visible in Track Disputes & Ombudsman Portal.', 'warning');
        };
      };
    });
  };
})(window);

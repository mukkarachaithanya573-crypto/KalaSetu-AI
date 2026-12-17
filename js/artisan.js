(function (global) {
  const KS = (global.KalaSetu = global.KalaSetu || {});

  let aiScanResult = null;
  let prefillProduct = null;
  let materialFilterState = 'All';
  let materialSearch = '';
  let schemeFilterState = 'All';
  let wageResult = {
    rawCost: 3200,
    hours: 48,
    hourlyWage: 220,
    overhead: 850,
    multiplier: 1.5,
    handworkComp: 15840,
    wholesale: 19890,
    retail: 26852
  };

  KS.renderArtisanWorkspace = function (state, activeTab) {
    const user = state.currentUser;
    const myProducts = state.products.filter((p) => (p.artisanId && user.activeId && p.artisanId === user.activeId) || p.artisanName === user.name);
    const activeCatalogCount = myProducts.filter((p) => p.status === 'Approved').length;
    const myOrders = state.orders.filter((o) => (o.artisanId && user.activeId && o.artisanId === user.activeId) || o.artisanName === user.name);
    const myMatOrders = state.materialOrders.filter((mo) => (mo.artisanId && user.activeId && mo.artisanId === user.activeId) || mo.artisanName === user.name);
    const totalSales = myOrders.reduce((acc, o) => acc + o.amount, 0);
    const pendingSales = myOrders.filter((o) => o.status !== 'Delivered').reduce((acc, o) => acc + o.amount, 0);

    const tabs = [
      { key: 'overview', label: 'Overview Metrics' },
      { key: 'scanner', label: 'AI Image Scanner', badge: 'AI APPROVAL' },
      { key: 'register', label: 'Register GI Product' },
      { key: 'materials', label: 'Raw Material Hub' },
      { key: 'schemes', label: 'Government Schemes' },
      { key: 'calculator', label: 'Fair Wage Calculator' },
      { key: 'grievance', label: 'Grievance Portal' },
      { key: 'profile', label: 'My Profile' }
    ];

    let panelHtml = '';

    if (activeTab === 'overview') {
      panelHtml = `
        <div class="ws-kpi-grid-3 mb-4">
          <div class="kpi-tile">
            <div class="kpi-label">MY CATALOGED PRODUCTS</div>
            <div class="kpi-value mt-1">${myProducts.length > 0 ? myProducts.length : activeCatalogCount}</div>
            <div style="font-size:0.8rem;color:var(--emerald);margin-top:4px;">Verified GI Active (${activeCatalogCount} live)</div>
          </div>
          <div class="kpi-tile">
            <div class="kpi-label">INCOMING SALES ORDERS</div>
            <div class="kpi-value mt-1">${KS.formatINR(totalSales)}</div>
            <div style="font-size:0.8rem;color:var(--amber-bright);margin-top:4px;">${KS.formatINR(pendingSales)} Pending Settlements</div>
          </div>
          <div class="kpi-tile">
            <div class="kpi-label">GI COMPLIANCE SCORE</div>
            <div class="kpi-value mt-1">98%</div>
            <div style="font-size:0.8rem;color:#c084fc;margin-top:4px;">Excellent Traceability Index</div>
          </div>
        </div>

        <div class="card mb-4">
          <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
            <div>
              <h3 style="margin:0;">Recent Buyer Direct Orders</h3>
              <p class="text-muted" style="margin:2px 0 0;font-size:0.83rem;">Advancing order status syncs live with the Buyer's Heritage Orders timeline.</p>
            </div>
            <span class="badge badge-purple">${myOrders.length} Orders</span>
          </div>

          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Buyer</th>
                  <th>Details</th>
                  <th>Total Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                ${myOrders.map((ord) => `
                  <tr>
                    <td class="font-mono">#${KS.esc(ord.id)}</td>
                    <td>${KS.esc(ord.buyerName)}</td>
                    <td>
                      <div style="font-weight:600;">${KS.esc(ord.productTitle)}</div>
                      <div style="font-size:0.76rem;color:var(--text-muted);">Qty: ${ord.qty} • ${KS.esc(ord.date)}</div>
                    </td>
                    <td class="text-amber" style="font-weight:700;">${KS.formatINR(ord.amount)}</td>
                    <td>
                      <span class="badge ${ord.status === 'Delivered' ? 'badge-emerald' : ord.status === 'Shipped' ? 'badge-purple' : 'badge-amber'}">${KS.esc(ord.status)}</span>
                    </td>
                    <td>
                      ${ord.status === 'Pending'
                        ? `<button class="btn btn-primary btn-sm" data-art-advance="${ord.id}" data-next="Shipped">Mark Shipped →</button>`
                        : ord.status === 'Shipped'
                          ? `<button class="btn btn-emerald btn-sm" data-art-advance="${ord.id}" data-next="Delivered">Confirm Delivered</button>`
                          : `<span class="text-emerald" style="font-size:0.8rem;font-weight:700;">Escrow Settled ✓</span>`
                      }
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <h3 style="margin:0 0 12px;">My Craft Submissions &amp; GI Status</h3>
          <div class="cards-grid-2">
            ${myProducts.map((p) => `
              <div style="border:1px solid var(--border-subtle);border-radius:14px;padding:12px;background:rgba(16,13,31,0.75);display:flex;gap:12px;align-items:center;">
                <img src="${KS.craftImages[p.imageKey] || KS.craftImages.banarasi}" alt="${KS.esc(p.title)}" style="width:76px;height:56px;object-fit:cover;border-radius:10px;flex-shrink:0;" />
                <div style="min-width:0;flex:1;">
                  <div style="font-weight:700;font-size:0.88rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${KS.esc(p.title)}</div>
                  <div style="font-size:0.78rem;color:var(--text-muted);">${KS.formatINR(p.price)} • Stock: ${p.stock}</div>
                </div>
                <span class="badge ${p.status === 'Approved' ? 'badge-emerald' : p.status === 'Rejected' ? 'badge-crimson' : 'badge-amber'}">${KS.esc(p.status)}</span>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    } else if (activeTab === 'scanner') {
      panelHtml = `
        <div class="card">
          <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
            <div>
              <span class="badge badge-purple">AI APPROVAL</span>
              <h2 style="margin:8px 0 4px;">AI Product Recognition &amp; Checker</h2>
              <p class="text-muted" style="margin:0;font-size:0.86rem;">Upload a craft photograph to verify weave motif authenticity, GI tag eligibility, and fair-trade pricing band.</p>
            </div>
            <button type="button" class="btn btn-amber btn-sm" id="art-try-sample-scan">Try Sample Craft Photo</button>
          </div>

          <div class="dropzone" id="art-scan-dropzone">
            <input type="file" id="art-scan-file" accept=".jpg,.jpeg,.png,.webp,image/*" class="sr-only" />
            <div class="flex justify-center mb-2 text-purple">${KS.icons.upload()}</div>
            <div style="font-weight:700;font-size:0.98rem;">Drag &amp; drop craft photo here, or click to browse</div>
            <div class="text-muted" style="font-size:0.8rem;margin-top:4px;">JPG, PNG, WEBP — Max 10MB • Sovereign Vision GI Classifier v4.2</div>
          </div>

          <div id="art-scan-loader" style="display:none;padding:24px;text-align:center;">
            <div class="flex justify-center mb-2"><div class="spinner"></div></div>
            <div style="font-weight:700;color:var(--amber-bright);">Analyzing thread density, mineral dye signature &amp; GI motif taxonomy...</div>
          </div>

          ${aiScanResult ? `
            <div class="mt-4" style="border:1px solid rgba(16,185,129,0.45);background:rgba(16,185,129,0.08);border-radius:16px;padding:18px;">
              <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
                <span class="badge badge-emerald">AI RECOGNITION COMPLETE</span>
                <span class="badge badge-amber">GI ELIGIBILITY: ${aiScanResult.eligibilityScore}%</span>
              </div>
              <div class="cards-grid-2" style="align-items:center;">
                <div class="craft-img-wrap">
                  <img src="${aiScanResult.previewUrl}" alt="Scanned Craft Preview" />
                </div>
                <div class="flex-col gap-2">
                  <div><span class="form-label">DETECTED CRAFT TYPE</span><div style="font-weight:800;font-size:1.05rem;">${KS.esc(aiScanResult.craftTitle)}</div></div>
                  <div><span class="form-label">WEAVE / MATERIAL COMPOSITION</span><div style="font-size:0.86rem;color:var(--text-secondary);">${KS.esc(aiScanResult.composition)}</div></div>
                  <div><span class="form-label">SUGGESTED FAIR PRICE RANGE</span><div class="text-amber" style="font-weight:800;">${KS.esc(aiScanResult.priceRange)}</div></div>
                  <button type="button" class="btn btn-amber mt-2" id="art-autofill-register-btn">Auto-Fill into Register GI Product →</button>
                </div>
              </div>
            </div>
          ` : ''}
        </div>
      `;
    } else if (activeTab === 'register') {
      const pf = prefillProduct || {};
      panelHtml = `
        <div class="card">
          <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
            <div>
              <h2 style="margin:0;">Register GI Product</h2>
              <p class="text-muted" style="margin:2px 0 0;font-size:0.85rem;">Submitting adds your craft directly to the Govt GI Verifier's Pending Lab Audits queue.</p>
            </div>
            <span class="badge badge-purple">Synced with GI Lab</span>
          </div>

          <form id="art-register-form" class="flex-col gap-3">
            <div class="cards-grid-2">
              <div class="form-group">
                <label class="form-label" for="reg-title">CRAFT TITLE</label>
                <input id="reg-title" class="input" required value="${KS.esc(pf.title || '')}" placeholder="e.g., Banarasi Shikargah Tissue Saree" />
              </div>
              <div class="form-group">
                <label class="form-label" for="reg-cat">CATEGORY</label>
                <select id="reg-cat" class="select">
                  ${['Textiles', 'Pottery', 'Toys', 'Paintings', 'Miscellaneous'].map((c) => `
                    <option value="${c}" ${pf.category === c ? 'selected' : ''}>${c}</option>
                  `).join('')}
                </select>
              </div>
            </div>

            <div class="cards-grid-3">
              <div class="form-group">
                <label class="form-label" for="reg-state">ORIGIN STATE / HUB</label>
                <input id="reg-state" class="input" required value="${KS.esc(pf.hub || 'Varanasi, Uttar Pradesh')}" />
              </div>
              <div class="form-group">
                <label class="form-label" for="reg-price">FAIR PRICE (₹)</label>
                <input id="reg-price" class="input" type="number" min="100" required value="${pf.price || 16500}" />
              </div>
              <div class="form-group">
                <label class="form-label" for="reg-stock">STOCK QUANTITY</label>
                <input id="reg-stock" class="input" type="number" min="1" required value="5" />
              </div>
            </div>

            <div class="cards-grid-2">
              <div class="form-group">
                <label class="form-label" for="reg-time">MANUFACTURING TIME</label>
                <input id="reg-time" class="input" required value="${KS.esc(pf.mfgTime || '22 days')}" placeholder="e.g., 22 days" />
              </div>
              <div class="form-group">
                <label class="form-label" for="reg-img-preset">CRAFT VISUAL PRESET</label>
                <select id="reg-img-preset" class="select">
                  <option value="banarasi" ${pf.imageKey === 'banarasi' ? 'selected' : ''}>Banarasi Brocade Silk</option>
                  <option value="dharmavaram">Dharmavaram Temple Silk</option>
                  <option value="pochampally">Pochampally Double Ikat</option>
                  <option value="bluepottery">Jaipur Blue Pottery</option>
                  <option value="kalamkari">Srikalahasti Kalamkari</option>
                  <option value="kondapalli">Kondapalli Carved Toy</option>
                  <option value="madhubani">Madhubani Painting</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label" for="reg-desc">CRAFT DESCRIPTION &amp; WEAVE LOG</label>
              <textarea id="reg-desc" class="textarea" required placeholder="Specify warp/weft yarn grade, natural dye baths, loom ID, and motif lineage...">${KS.esc(pf.description || '')}</textarea>
            </div>

            <button type="submit" class="btn btn-amber">Submit to GI Lab Audit Queue →</button>
          </form>
        </div>
      `;
    } else if (activeTab === 'materials') {
      const statesList = ['All', ...new Set(state.materials.map((m) => m.depot))];
      const filteredMats = state.materials.filter((m) => {
        const matchState = materialFilterState === 'All' || m.depot === materialFilterState;
        const q = materialSearch.trim().toLowerCase();
        const matchQ = !q || m.name.toLowerCase().includes(q) || m.depot.toLowerCase().includes(q);
        return matchState && matchQ;
      });

      panelHtml = `
        <div class="card mb-4">
          <div class="flex items-center justify-between flex-wrap gap-3 mb-3">
            <div>
              <h2 style="margin:0;">Raw Material Hub</h2>
              <p class="text-muted" style="margin:2px 0 0;font-size:0.85rem;">Verified bulk materials from Supplier yarn &amp; dye pools. Orders route directly to Raw Material Suppliers.</p>
            </div>
            <div class="flex gap-2 flex-wrap">
              <input id="art-mat-search" class="input" style="width:210px;padding:8px 12px;" placeholder="Search material..." value="${KS.esc(materialSearch)}" />
              <select id="art-mat-state" class="select" style="width:150px;padding:8px 12px;">
                ${statesList.map((st) => `<option value="${KS.esc(st)}" ${materialFilterState === st ? 'selected' : ''}>${KS.esc(st)}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="cards-grid-3">
            ${filteredMats.map((m) => `
              <div class="card card-hover flex-col justify-between gap-3" style="padding:15px;">
                <div>
                  <div class="craft-img-wrap mb-3">
                    <img src="${KS.craftImages[m.imageKey] || KS.craftImages.rawSilk}" alt="${KS.esc(m.name)}" />
                    <div class="craft-img-overlay-top">
                      <span class="badge badge-emerald">${KS.esc(m.depot)} Depot</span>
                      <span class="badge badge-amber">${m.stock} ${KS.esc(m.unit)} avail</span>
                    </div>
                  </div>
                  <div style="font-size:0.75rem;color:var(--text-muted);">${KS.esc(m.supplierName)}</div>
                  <h4 style="margin:3px 0 6px;font-size:1rem;">${KS.esc(m.name)}</h4>
                  <p style="margin:0 0 8px;font-size:0.78rem;color:var(--text-secondary);">${KS.esc(m.purityNote)}</p>
                  <div class="text-amber" style="font-weight:800;font-size:1.1rem;">${KS.formatINR(m.pricePerUnit)} <span style="font-size:0.78rem;color:var(--text-muted);font-weight:500;">/ ${KS.esc(m.unit)}</span></div>
                </div>
                <div class="flex gap-2 items-center mt-1">
                  <input type="number" min="1" max="${Math.max(1, m.stock)}" value="5" id="mat-qty-${m.id}" class="input" style="width:76px;padding:8px;" aria-label="Order quantity" />
                  <button type="button" class="btn btn-primary w-full" data-order-material="${m.id}">Place Bulk Order</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="card">
          <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
            <h3 style="margin:0;">My Raw Material Orders (${myMatOrders.length})</h3>
            <span class="badge badge-purple">Live Supplier Sync</span>
          </div>
          ${myMatOrders.length === 0 ? `<p class="text-muted" style="margin:0;font-size:0.86rem;">No raw material orders placed yet.</p>` : `
            <div class="flex-col gap-2">
              ${myMatOrders.map((mo) => `
                <div style="border:1px solid var(--border-subtle);border-radius:12px;padding:12px;background:rgba(16,13,31,0.8);display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
                  <div>
                    <span class="font-mono badge badge-slate">#${KS.esc(mo.id)}</span>
                    <strong style="margin-left:6px;">${KS.esc(mo.materialName)}</strong>
                    <div style="font-size:0.78rem;color:var(--text-muted);margin-top:4px;">${mo.qty} ${KS.esc(mo.unit)} • ${KS.formatINR(mo.totalAmount)} • ${KS.esc(mo.date)}</div>
                  </div>
                  <span class="badge ${mo.status === 'Delivered' ? 'badge-emerald' : mo.status === 'Dispatched' ? 'badge-purple' : 'badge-amber'}">${KS.esc(mo.status)}</span>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      `;
    } else if (activeTab === 'schemes') {
      const filteredSchemes = state.schemes.filter((s) => schemeFilterState === 'All' || s.state === schemeFilterState);
      panelHtml = `
        <div class="card">
          <div class="flex items-center justify-between flex-wrap gap-2 mb-4">
            <div>
              <h2 style="margin:0;">National Government Schemes &amp; Subsidies Portal</h2>
              <p class="text-muted" style="margin:2px 0 0;font-size:0.85rem;">Direct credit guarantees, loom upgrades, and state ODOP capital grants.</p>
            </div>
            <div class="pill-row">
              ${['All', 'All States', 'Uttar Pradesh'].map((st) => `
                <button type="button" class="filter-pill ${schemeFilterState === st ? 'active' : ''}" data-scheme-filter="${st}">${st}</button>
              `).join('')}
            </div>
          </div>

          <div class="flex-col gap-3">
            ${filteredSchemes.map((sch) => {
              const appStatus = state.schemeApplications[sch.id];
              return `
                <div class="card" style="background:rgba(16,13,31,0.85);">
                  <div class="flex items-start justify-between flex-wrap gap-2 mb-2">
                    <div>
                      <span class="badge badge-purple">${KS.esc(sch.state)}</span>
                      <h3 style="margin:8px 0 4px;">${KS.esc(sch.name)}</h3>
                    </div>
                    ${appStatus ? `<span class="badge badge-emerald">Status: ${KS.esc(appStatus.status)}</span>` : ''}
                  </div>
                  <p style="margin:0 0 12px;font-size:0.88rem;color:var(--text-secondary);">${KS.esc(sch.description)}</p>
                  <div style="background:var(--amber-soft);border:1px solid rgba(245,158,11,0.4);border-radius:12px;padding:12px;margin-bottom:10px;">
                    <div class="form-label text-amber">Benefits Provided</div>
                    <div style="font-weight:700;color:#fff;">${KS.esc(sch.benefits)}</div>
                  </div>
                  <div style="font-size:0.83rem;color:var(--text-secondary);margin-bottom:12px;">
                    <strong>Strict Eligibility:</strong> ${KS.esc(sch.eligibility)}
                  </div>
                  <div class="flex items-center justify-between flex-wrap gap-2">
                    <a href="${KS.esc(sch.officialUrl)}" target="_blank" rel="noopener noreferrer" style="font-size:0.84rem;font-weight:700;">Official Website ↗</a>
                    <button type="button" class="btn ${appStatus ? 'btn-ghost' : 'btn-amber'} btn-sm" data-apply-scheme="${sch.id}">
                      ${appStatus ? 'View Submitted Application' : 'Apply Now →'}
                    </button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    } else if (activeTab === 'calculator') {
      panelHtml = `
        <div class="card">
          <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
            <div>
              <h2 style="margin:0;">Interactive Artisan Fair-Wage &amp; Costing Calculator</h2>
              <p class="text-muted" style="margin:2px 0 0;font-size:0.85rem;">Protect master craft labor value and compute transparent wholesale &amp; retail floor pricing.</p>
            </div>
            <span class="badge badge-emerald">National Standard Compliance</span>
          </div>

          <form id="art-wage-form" class="cards-grid-2 mb-4">
            <div class="form-group">
              <label class="form-label" for="fw-raw">BASE RAW COST (₹)</label>
              <input id="fw-raw" class="input" type="number" min="0" value="${wageResult.rawCost}" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="fw-hours">TOTAL HANDWORK HOURS</label>
              <input id="fw-hours" class="input" type="number" min="1" value="${wageResult.hours}" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="fw-wage">HOURLY DESIRED WAGE (₹)</label>
              <input id="fw-wage" class="input" type="number" min="50" value="${wageResult.hourlyWage}" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="fw-overhead">OVERHEAD &amp; ELECTRICITY (₹)</label>
              <input id="fw-overhead" class="input" type="number" min="0" value="${wageResult.overhead}" required />
            </div>
            <div class="form-group" style="grid-column:1 / -1;">
              <label class="form-label" for="fw-mult">WEAVE COMPLEXITY MULTIPLIER</label>
              <select id="fw-mult" class="select">
                <option value="1.0" ${wageResult.multiplier === 1.0 ? 'selected' : ''}>Standard Handicraft (1.0x)</option>
                <option value="1.25" ${wageResult.multiplier === 1.25 ? 'selected' : ''}>Detailed Regional Craft (1.25x)</option>
                <option value="1.5" ${wageResult.multiplier === 1.5 ? 'selected' : ''}>Master Heritage Weave (1.5x)</option>
                <option value="2.0" ${wageResult.multiplier === 2.0 ? 'selected' : ''}>Royal GI Heirloom (2.0x)</option>
              </select>
            </div>
            <div style="grid-column:1 / -1;">
              <button type="submit" class="btn btn-amber w-full">CALCULATE PRICING PARAMETERS</button>
            </div>
          </form>

          <div style="border:1px solid rgba(147,51,234,0.45);border-radius:16px;padding:18px;background:rgba(16,13,31,0.9);">
            <div class="flex items-center justify-between mb-3">
              <span class="form-label text-purple">AUDIT LOG OUTPUTS</span>
              <span class="badge badge-emerald">Fair Trade Floor Verified</span>
            </div>
            <div class="ws-kpi-grid-3">
              <div class="kpi-tile">
                <div class="kpi-label">HANDWORK COMPENSATION</div>
                <div class="kpi-value mt-1" style="font-size:1.45rem;">${KS.formatINR(wageResult.handworkComp)}</div>
                <div style="font-size:0.75rem;color:var(--text-muted);margin-top:4px;">${wageResult.hours}h × ₹${wageResult.hourlyWage} × ${wageResult.multiplier}x</div>
              </div>
              <div class="kpi-tile">
                <div class="kpi-label">SUGGESTED WHOLESALE (MIN ESCROW)</div>
                <div class="kpi-value mt-1 text-amber" style="font-size:1.45rem;">${KS.formatINR(wageResult.wholesale)}</div>
                <div style="font-size:0.75rem;color:var(--text-muted);margin-top:4px;">Raw + Compensation + Overhead</div>
              </div>
              <div class="kpi-tile">
                <div class="kpi-label">SUGGESTED DIRECT RETAIL PRICE</div>
                <div class="kpi-value mt-1 text-emerald" style="font-size:1.45rem;">${KS.formatINR(wageResult.retail)}</div>
                <div style="font-size:0.75rem;color:var(--text-muted);margin-top:4px;">Wholesale × 1.35 Direct Margin</div>
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (activeTab === 'grievance') {
      const myDisputes = state.disputes.filter((d) => d.petitioner.includes(user.name) || d.respondent === user.name);
      panelHtml = `
        <div class="cards-grid-2">
          <div class="card">
            <h3 style="margin:0 0 6px;">File Escrow / Quality Grievance</h3>
            <p class="text-muted" style="margin:0 0 14px;font-size:0.84rem;">Disputes are routed directly to Justice S. K. Roy (Ombudsman Resolver).</p>
            <form id="art-grievance-form" class="flex-col gap-3">
              <div class="form-group">
                <label class="form-label" for="grv-type">ISSUE TYPE</label>
                <select id="grv-type" class="select">
                  <option value="Raw Material Quality">Raw Material Quality</option>
                  <option value="Escrow Delay">Escrow Delay</option>
                  <option value="Fair Wage Breach">Fair Wage Breach</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="grv-title">CASE SUBJECT</label>
                <input id="grv-title" class="input" required placeholder="e.g., Silk yarn moisture / denier mismatch" />
              </div>
              <div class="form-group">
                <label class="form-label" for="grv-resp">RESPONDENT</label>
                <input id="grv-resp" class="input" required value="Babu Lal Materials" />
              </div>
              <div class="form-group">
                <label class="form-label" for="grv-desc">DESCRIPTION</label>
                <textarea id="grv-desc" class="textarea" required placeholder="Provide lot ID, order reference, and factual defect summary..."></textarea>
              </div>
              <button type="submit" class="btn btn-amber">Submit Grievance to Ombudsman →</button>
            </form>
          </div>

          <div class="card">
            <h3 style="margin:0 0 12px;">My Submitted Grievances (${myDisputes.length})</h3>
            <div class="flex-col gap-3">
              ${myDisputes.map((d) => `
                <div style="border:1px solid var(--border-subtle);border-radius:14px;padding:14px;background:rgba(16,13,31,0.8);">
                  <div class="flex items-center justify-between gap-2 mb-1">
                    <strong style="font-size:0.94rem;">${KS.esc(d.title)}</strong>
                    <span class="badge ${d.status === 'RESOLVED' ? 'badge-emerald' : 'badge-amber'}">${KS.esc(d.status)}</span>
                  </div>
                  <div style="font-size:0.78rem;color:var(--text-muted);margin-bottom:6px;">${KS.esc(d.issueType)} • vs ${KS.esc(d.respondent)} • ${KS.esc(d.date)}</div>
                  <p style="margin:0;font-size:0.84rem;color:var(--text-secondary);">${KS.esc(d.description)}</p>
                  ${d.status === 'RESOLVED' ? `
                    <div style="margin-top:10px;padding:10px;border-radius:10px;background:var(--emerald-soft);border:1px solid rgba(16,185,129,0.4);font-size:0.82rem;">
                      <strong class="text-emerald">Ruling: ${KS.esc(d.ruling)}</strong><br/>
                      <span>${KS.esc(d.resolutionNote)}</span>
                    </div>
                  ` : ''}
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;
    } else if (activeTab === 'profile') {
      panelHtml = KS.renderProfilePanel(state);
    }

    return { tabs, panelHtml };
  };

  KS.bindArtisanEvents = function (state) {
    KS.bindProfileEvents(state);
    // Advance Order Status
    document.querySelectorAll('[data-art-advance]').forEach((btn) => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-art-advance');
        const next = btn.getAttribute('data-next');
        KS.store.update((s) => {
          const ord = s.orders.find((o) => o.id === id);
          if (ord) {
            ord.status = next;
            ord.timeline.push({
              step: next === 'Shipped' ? 'Artisan Dispatched via GI Courier' : 'Delivered & Escrow Released',
              time: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
            });
          }
        });
        KS.toast(`Order #${id} updated to ${next}. Buyer timeline synced.`, 'success');
      };
    });

    // AI Scanner
    const dropzone = document.getElementById('art-scan-dropzone');
    const fileInput = document.getElementById('art-scan-file');
    const sampleBtn = document.getElementById('art-try-sample-scan');

    function runAiScan(previewUrl, sampleName) {
      const loader = document.getElementById('art-scan-loader');
      if (loader) loader.style.display = 'block';
      setTimeout(() => {
        aiScanResult = {
          previewUrl,
          craftTitle: sampleName || 'Banarasi Kadwa Katan Silk Brocade',
          category: 'Textiles',
          hub: 'Varanasi, Uttar Pradesh',
          composition: '99.4% Degummed Mulberry Silk + Pure Silver-Gilt Kalabattu Zari',
          eligibilityScore: 96,
          price: 19200,
          priceRange: '₹17,500 – ₹22,400',
          mfgTime: '26 days',
          imageKey: 'banarasi',
          description: 'AI Vision Verified Kadwa extra-weft floral Shikargah weave with zero cut floats on reverse selvedge.'
        };
        KS.store.update(() => {});
        KS.toast('AI Craft Recognition complete (96% GI Tag Eligibility).', 'success');
      }, 650);
    }

    if (dropzone && fileInput) {
      dropzone.onclick = () => fileInput.click();
      dropzone.ondragover = (e) => { e.preventDefault(); dropzone.classList.add('dragover'); };
      dropzone.ondragleave = () => dropzone.classList.remove('dragover');
      const uploadCraftScanToCloud = (file) => {
        if (!file || !KS.firebase || !KS.firebase.storage) return;
        const uid = (state.currentUser && (state.currentUser.uid || state.currentUser.activeId)) || 'guest';
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
        KS.firebase.storage
          .uploadFile(`kalasetu/craft-scans/${uid}/${Date.now()}-${safeName}`, file)
          .then((cloudUrl) => {
            if (aiScanResult) aiScanResult.cloudUrl = cloudUrl;
            if (KS.firebase.analytics) KS.firebase.analytics.log('upload_craft_scan', { uid });
          })
          .catch(() => {});
      };
      dropzone.ondrop = (e) => {
        e.preventDefault();
        dropzone.classList.remove('dragover');
        const file = e.dataTransfer.files[0];
        if (file) {
          const url = URL.createObjectURL(file);
          uploadCraftScanToCloud(file);
          runAiScan(url, file.name.replace(/\.[^.]+$/, ''));
        }
      };
      fileInput.onchange = () => {
        const file = fileInput.files[0];
        if (file) {
          const url = URL.createObjectURL(file);
          uploadCraftScanToCloud(file);
          runAiScan(url, file.name.replace(/\.[^.]+$/, ''));
        }
      };
    }

    if (sampleBtn) {
      sampleBtn.onclick = () => runAiScan(KS.craftImages.banarasi, 'Banarasi Shikargah Brocade Saree');
    }

    const autofillBtn = document.getElementById('art-autofill-register-btn');
    if (autofillBtn && aiScanResult) {
      autofillBtn.onclick = () => {
        prefillProduct = { ...aiScanResult, title: aiScanResult.craftTitle };
        KS.store.setActiveTab(1, 'register');
        KS.toast('AI scan specifications auto-filled into Register GI Product form.', 'info');
      };
    }

    // Register GI Product
    const regForm = document.getElementById('art-register-form');
    if (regForm) {
      regForm.onsubmit = (e) => {
        e.preventDefault();
        const user = state.currentUser;
        const title = document.getElementById('reg-title').value.trim();
        const category = document.getElementById('reg-cat').value;
        const hub = document.getElementById('reg-state').value.trim();
        const price = Number(document.getElementById('reg-price').value);
        const stock = Number(document.getElementById('reg-stock').value);
        const mfgTime = document.getElementById('reg-time').value.trim();
        const imageKey = document.getElementById('reg-img-preset').value;
        const desc = document.getElementById('reg-desc').value.trim();
        const codeNum = Math.floor(206 + Math.random() * 700);

        KS.store.update((s) => {
          s.products.unshift({
            id: 'PRD-' + codeNum,
            craftCode: 'CRAFT-' + codeNum,
            title,
            category,
            state: hub.split(',').pop().trim() || user.state,
            hub,
            price,
            stock,
            mfgTime,
            artisanName: user.name,
            artisanId: user.activeId || 'ART-001',
            rating: 4.9,
            giCertified: false,
            status: 'Pending Audit',
            imageKey,
            description: desc,
            weaveLog: `Submitted by ${user.name} (${hub}) • Mfg Time: ${mfgTime}`,
            sustainability: 'Verified artisan cluster submission awaiting Govt GI Seal.',
            labMetrics: 'Fiber & Pigment Traceability Logged • Awaiting Lab Audit'
          });
        });
        prefillProduct = null;
        KS.toast(`"${title}" submitted to Govt GI Verifier's Pending Lab Audits queue!`, 'success');
      };
    }

    // Raw Material Hub
    const matSearch = document.getElementById('art-mat-search');
    if (matSearch) {
      matSearch.oninput = () => {
        materialSearch = matSearch.value;
        KS.store.update(() => {});
      };
    }
    const matState = document.getElementById('art-mat-state');
    if (matState) {
      matState.onchange = () => {
        materialFilterState = matState.value;
        KS.store.update(() => {});
      };
    }
    document.querySelectorAll('[data-order-material]').forEach((btn) => {
      btn.onclick = () => {
        const matId = btn.getAttribute('data-order-material');
        const qtyEl = document.getElementById(`mat-qty-${matId}`);
        const qty = Math.max(1, Number(qtyEl ? qtyEl.value : 1));
        const mat = state.materials.find((m) => m.id === matId);
        if (!mat) return;
        const user = state.currentUser;
        KS.store.update((s) => {
          s.materialOrders.unshift({
            id: 'MORD-' + Math.floor(310 + Math.random() * 680),
            materialId: mat.id,
            materialName: mat.name,
            artisanId: user.activeId,
            artisanName: user.name,
            artisanLocation: user.location,
            supplierName: mat.supplierName,
            supplierId: mat.supplierId || 'SUP-001',
            qty,
            unit: mat.unit,
            totalAmount: qty * mat.pricePerUnit,
            status: 'Pending',
            date: new Date().toISOString().slice(0, 10)
          });
        });
        KS.toast(`Ordered ${qty} ${mat.unit} of ${mat.name} (${KS.formatINR(qty * mat.pricePerUnit)}). Sent to Supplier!`, 'success');
      };
    });

    // Schemes
    document.querySelectorAll('[data-scheme-filter]').forEach((btn) => {
      btn.onclick = () => {
        schemeFilterState = btn.getAttribute('data-scheme-filter');
        KS.store.update(() => {});
      };
    });

    document.querySelectorAll('[data-apply-scheme]').forEach((btn) => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-apply-scheme');
        const sch = state.schemes.find((x) => x.id === id);
        if (!sch) return;
        const existing = state.schemeApplications[id];
        if (existing) {
          KS.openModal(`
            <div class="modal-header">
              <h3 style="margin:0;">Scheme Application Receipt</h3>
              <button class="btn btn-ghost btn-sm" id="sch-close">Close</button>
            </div>
            <span class="badge badge-emerald mb-2">Status: ${KS.esc(existing.status)}</span>
            <p><strong>Scheme:</strong> ${KS.esc(sch.name)}</p>
            <p><strong>Artisan Pahchan ID:</strong> ${KS.esc(existing.pahchanId)}</p>
            <p><strong>Requested Grant / Purpose:</strong> ${KS.esc(existing.note)}</p>
            <p class="text-muted" style="font-size:0.82rem;">Submitted on ${KS.esc(existing.date)}</p>
          `, { size: 'sm' });
          document.getElementById('sch-close').onclick = KS.closeModal;
          return;
        }

        KS.openModal(`
          <div class="modal-header">
            <div>
              <span class="badge badge-amber">${KS.esc(sch.state)}</span>
              <h3 style="margin:6px 0 0;">Apply: ${KS.esc(sch.name)}</h3>
            </div>
            <button class="btn btn-ghost btn-sm" id="sch-close">Close</button>
          </div>
          <form id="sch-apply-form" class="flex-col gap-3">
            <div class="form-group">
              <label class="form-label" for="sch-pahchan">ARTISAN PAHCHAN / WEAVER ID</label>
              <input id="sch-pahchan" class="input" required value="UP-VNS-PAHCHAN-8821" />
            </div>
            <div class="form-group">
              <label class="form-label" for="sch-note">EQUIPMENT / SUBSIDY UTILIZATION PLAN</label>
              <textarea id="sch-note" class="textarea" required>Upgrade pit-loom jacquard harness &amp; procure Grade-A mulberry silk yarn lot.</textarea>
            </div>
            <button type="submit" class="btn btn-amber">Submit Government Application</button>
          </form>
        `, { size: 'sm' });
        document.getElementById('sch-close').onclick = KS.closeModal;
        document.getElementById('sch-apply-form').onsubmit = (e) => {
          e.preventDefault();
          const pahchanId = document.getElementById('sch-pahchan').value.trim();
          const note = document.getElementById('sch-note').value.trim();
          KS.store.update((s) => {
            s.schemeApplications[id] = {
              status: 'Submitted',
              pahchanId,
              note,
              date: new Date().toISOString().slice(0, 10)
            };
          });
          KS.closeModal();
          KS.toast(`Application submitted for ${sch.name}. Status: Submitted.`, 'success');
        };
      };
    });

    // Fair Wage Calculator
    const wageForm = document.getElementById('art-wage-form');
    if (wageForm) {
      wageForm.onsubmit = (e) => {
        e.preventDefault();
        const rawCost = Number(document.getElementById('fw-raw').value) || 0;
        const hours = Number(document.getElementById('fw-hours').value) || 0;
        const hourlyWage = Number(document.getElementById('fw-wage').value) || 0;
        const overhead = Number(document.getElementById('fw-overhead').value) || 0;
        const multiplier = Number(document.getElementById('fw-mult').value) || 1.0;

        const handworkComp = Math.round(hours * hourlyWage * multiplier);
        const wholesale = Math.round(rawCost + handworkComp + overhead);
        const retail = Math.round(wholesale * 1.35);

        wageResult = { rawCost, hours, hourlyWage, overhead, multiplier, handworkComp, wholesale, retail };
        KS.store.update(() => {});
        KS.toast(`Fair pricing computed: Suggested Retail ${KS.formatINR(retail)}.`, 'success');
      };
    }

    // Grievance Portal
    const grvForm = document.getElementById('art-grievance-form');
    if (grvForm) {
      grvForm.onsubmit = (e) => {
        e.preventDefault();
        const user = state.currentUser;
        const issueType = document.getElementById('grv-type').value;
        const title = document.getElementById('grv-title').value.trim();
        const respondent = document.getElementById('grv-resp').value.trim();
        const description = document.getElementById('grv-desc').value.trim();

        KS.store.update((s) => {
          s.disputes.unshift({
            id: 'DSP-' + Math.floor(910 + Math.random() * 89),
            title,
            issueType,
            petitioner: `${user.name} (Artisan)`,
            respondent,
            status: 'PENDING',
            amountInEscrow: 12000,
            description,
            ruling: '',
            resolutionNote: '',
            date: new Date().toISOString().slice(0, 10)
          });
        });
        KS.toast('Grievance filed! Routed to Justice S. K. Roy (Ombudsman).', 'warning');
      };
    }
  };
})(window);

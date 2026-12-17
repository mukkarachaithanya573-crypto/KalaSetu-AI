(function (global) {
  const KS = (global.KalaSetu = global.KalaSetu || {});

  KS.renderSupplierWorkspace = function (state, activeTab) {
    const user = state.currentUser;
    const myMaterials = state.materials.filter((m) => (m.supplierId && user.activeId && m.supplierId === user.activeId) || m.supplierName === user.name);
    const myMatOrders = state.materialOrders.filter((mo) => {
      const mat = state.materials.find((m) => m.id === mo.materialId);
      return (mo.supplierId && user.activeId && mo.supplierId === user.activeId)
        || mo.supplierName === user.name
        || (mat && ((mat.supplierId && user.activeId && mat.supplierId === user.activeId) || mat.supplierName === user.name));
    });
    const pendingReqs = myMatOrders.filter((o) => o.status !== 'Delivered').length;

    const tabs = [
      { key: 'inventory', label: 'Catalog Inventory', badge: String(myMaterials.length) },
      { key: 'requests', label: 'Artisan Order Requests', badge: pendingReqs > 0 ? String(pendingReqs) : '' },
      { key: 'ai-features', label: 'AI Features' },
      { key: 'profile', label: 'My Profile' }
    ];

    let panelHtml = '';

    if (activeTab === 'inventory') {
      panelHtml = `
        <div class="card mb-4">
          <h2 style="margin:0 0 4px;">LIST RAW MATERIAL LOT</h2>
          <p class="text-muted" style="margin:0 0 16px;font-size:0.84rem;">Materials listed here sync immediately into the Artisan Raw Material Hub.</p>
          <form id="sup-add-mat-form" class="cards-grid-2">
            <div class="form-group">
              <label class="form-label" for="sup-mat-name">MATERIAL NAME</label>
              <input id="sup-mat-name" class="input" required placeholder="e.g., Tussar Wild Silk Hank (Bhagalpur)" />
            </div>
            <div class="form-group">
              <label class="form-label" for="sup-mat-depot">STATE DEPOT LOCATION</label>
              <input id="sup-mat-depot" class="input" required value="Gujarat" />
            </div>
            <div class="form-group">
              <label class="form-label" for="sup-mat-price">PRICING (₹ / UNIT)</label>
              <input id="sup-mat-price" class="input" type="number" min="10" required value="980" />
            </div>
            <div class="cards-grid-2">
              <div class="form-group">
                <label class="form-label" for="sup-mat-stock">AVAILABLE STOCK LOT</label>
                <input id="sup-mat-stock" class="input" type="number" min="1" required value="300" />
              </div>
              <div class="form-group">
                <label class="form-label" for="sup-mat-unit">PACKAGING UNIT</label>
                <select id="sup-mat-unit" class="select">
                  <option value="kg">kg</option>
                  <option value="liters">liters</option>
                  <option value="bundles">bundles</option>
                  <option value="units">units</option>
                </select>
              </div>
            </div>
            <div style="grid-column:1 / -1;">
              <button type="submit" class="btn btn-amber">+ Add Material to Shared Pool Catalog</button>
            </div>
          </form>
        </div>

        <div class="card">
          <h3 style="margin:0 0 14px;">CURRENT STOCK INVENTORY</h3>
          <div class="cards-grid-3">
            ${myMaterials.map((m) => `
              <div class="card flex-col justify-between gap-3" style="background:rgba(16,13,31,0.85);padding:15px;">
                <div>
                  <div class="craft-img-wrap mb-3">
                    <img src="${KS.craftImages[m.imageKey] || KS.craftImages.rawSilk}" alt="${KS.esc(m.name)}" />
                    <div class="craft-img-overlay-top">
                      <span class="badge badge-emerald">${KS.esc(m.depot)}</span>
                      <span class="badge badge-amber">${m.stock} ${KS.esc(m.unit)}</span>
                    </div>
                  </div>
                  <h4 style="margin:0 0 4px;">${KS.esc(m.name)}</h4>
                  <div class="text-amber" style="font-weight:800;font-size:1.05rem;">${KS.formatINR(m.pricePerUnit)} / ${KS.esc(m.unit)}</div>
                  <div style="font-size:0.78rem;color:var(--text-muted);margin-top:4px;">${KS.esc(m.purityNote)}</div>
                </div>
                <div class="flex gap-2">
                  <button type="button" class="btn btn-ghost btn-sm w-full" data-sup-restock="${m.id}">+50 ${KS.esc(m.unit)}</button>
                  <button type="button" class="btn btn-primary btn-sm w-full" data-sup-edit="${m.id}">Edit Lot</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    } else if (activeTab === 'requests') {
      panelHtml = `
        <div class="card">
          <div class="flex items-center justify-between flex-wrap gap-2 mb-4">
            <div>
              <h2 style="margin:0;">Artisan Order Requests</h2>
              <p class="text-muted" style="margin:2px 0 0;font-size:0.84rem;">Bulk yarn, botanical dye, and timber requests placed by Artisans.</p>
            </div>
            <span class="badge badge-purple">${myMatOrders.length} Requests</span>
          </div>

          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Request ID</th>
                  <th>Artisan</th>
                  <th>Material Lot</th>
                  <th>Qty &amp; Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                ${myMatOrders.map((mo) => `
                  <tr>
                    <td class="font-mono">#${KS.esc(mo.id)}</td>
                    <td>
                      <div style="font-weight:700;">${KS.esc(mo.artisanName)}</div>
                      <div style="font-size:0.76rem;color:var(--text-muted);">${KS.esc(mo.artisanLocation)}</div>
                    </td>
                    <td>${KS.esc(mo.materialName)}</td>
                    <td>
                      <div>${mo.qty} ${KS.esc(mo.unit)}</div>
                      <div class="text-amber" style="font-weight:700;">${KS.formatINR(mo.totalAmount)}</div>
                    </td>
                    <td><span class="badge ${mo.status === 'Delivered' ? 'badge-emerald' : mo.status === 'Dispatched' ? 'badge-purple' : 'badge-amber'}">${KS.esc(mo.status)}</span></td>
                    <td>
                      ${mo.status === 'Pending'
                        ? `<button class="btn btn-primary btn-sm" data-mord-advance="${mo.id}" data-next="Dispatched">Approve &amp; Dispatch</button>`
                        : mo.status === 'Dispatched'
                          ? `<button class="btn btn-emerald btn-sm" data-mord-advance="${mo.id}" data-next="Delivered">Mark Delivered</button>`
                          : `<span class="text-emerald" style="font-weight:700;font-size:0.8rem;">Settled ✓</span>`
                      }
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else if (activeTab === 'ai-features') {
      panelHtml = `
        <div class="cards-grid-2">
          <div class="card">
            <span class="badge badge-purple mb-2">AI PRICE OPTIMIZATION</span>
            <h3 style="margin:4px 0 8px;">Regional Price Benchmarks &amp; Fair-Trade Guardrails</h3>
            <p class="text-muted" style="font-size:0.84rem;margin:0 0 16px;">Dynamic ceiling/floor enforcement protecting artisans from raw yarn speculation spikes.</p>

            <div class="flex-col gap-3">
              <div style="border:1px solid var(--border-subtle);border-radius:12px;padding:12px;background:rgba(16,13,31,0.85);">
                <div class="flex justify-between mb-1">
                  <strong>Mulberry Silk Yarn (Grade A)</strong>
                  <span class="badge badge-emerald">Within Fair Band</span>
                </div>
                <div style="font-size:0.82rem;color:var(--text-secondary);">Current Pool: <strong>₹1,650/kg</strong> • Sovereign Benchmark: ₹1,580 – ₹1,720/kg</div>
                <div class="trend-bar-track mt-2"><div class="trend-bar-fill" style="width:68%;"></div></div>
              </div>

              <div style="border:1px solid var(--border-subtle);border-radius:12px;padding:12px;background:rgba(16,13,31,0.85);">
                <div class="flex justify-between mb-1">
                  <strong>Natural Indigo Concentrate</strong>
                  <span class="badge badge-amber">Optimal Margin (11%)</span>
                </div>
                <div style="font-size:0.82rem;color:var(--text-secondary);">Current Pool: <strong>₹440/kg</strong> • Sovereign Benchmark: ₹410 – ₹485/kg</div>
                <div class="trend-bar-track mt-2"><div class="trend-bar-fill" style="width:54%;"></div></div>
              </div>
            </div>
          </div>

          <div class="card">
            <span class="badge badge-amber mb-2">MATERIAL TREND ANALYSIS</span>
            <h3 style="margin:4px 0 8px;">Seasonal Cluster Demand Forecast (Q1–Q2)</h3>
            <p class="text-muted" style="font-size:0.84rem;margin:0 0 16px;">Predicted cluster procurement surge ahead of spring wedding weaving cycles.</p>

            <div class="flex-col gap-3">
              <div>
                <div class="flex justify-between" style="font-size:0.84rem;margin-bottom:5px;">
                  <span>Varanasi Katan Silk Warp Demand</span>
                  <strong class="text-amber">+34% Surge</strong>
                </div>
                <div class="trend-bar-track"><div class="trend-bar-fill" style="width:86%;"></div></div>
              </div>
              <div>
                <div class="flex justify-between" style="font-size:0.84rem;margin-bottom:5px;">
                  <span>Srikalahasti Botanical Indigo &amp; Myrobalan</span>
                  <strong class="text-emerald">+22% Steady</strong>
                </div>
                <div class="trend-bar-track"><div class="trend-bar-fill" style="width:72%;"></div></div>
              </div>
              <div>
                <div class="flex justify-between" style="font-size:0.84rem;margin-bottom:5px;">
                  <span>Channapatna Seasoned Ivory Woodblocks</span>
                  <strong class="text-purple">+18% Balanced</strong>
                </div>
                <div class="trend-bar-track"><div class="trend-bar-fill" style="width:62%;"></div></div>
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (activeTab === 'profile') {
      panelHtml = KS.renderProfilePanel(state);
    }

    return { tabs, panelHtml };
  };

  KS.bindSupplierEvents = function (state) {
    KS.bindProfileEvents(state);
    const addForm = document.getElementById('sup-add-mat-form');
    if (addForm) {
      addForm.onsubmit = (e) => {
        e.preventDefault();
        const name = document.getElementById('sup-mat-name').value.trim();
        const depot = document.getElementById('sup-mat-depot').value.trim();
        const pricePerUnit = Number(document.getElementById('sup-mat-price').value);
        const stock = Number(document.getElementById('sup-mat-stock').value);
        const unit = document.getElementById('sup-mat-unit').value;

        KS.store.update((s) => {
          s.materials.unshift({
            id: 'MAT-' + Math.floor(10 + Math.random() * 89),
            name,
            depot,
            pricePerUnit,
            stock,
            unit,
            supplierId: state.currentUser.activeId,
            supplierName: state.currentUser.name,
            imageKey: name.toLowerCase().includes('indigo') || name.toLowerCase().includes('dye') ? 'rawIndigo' : name.toLowerCase().includes('wood') ? 'rawWood' : 'rawSilk',
            purityNote: 'GI Cluster Verified Raw Lot'
          });
        });
        KS.toast(`Added "${name}" to Shared Pool Catalog (live in Artisan Hub).`, 'success');
      };
    }

    document.querySelectorAll('[data-sup-restock]').forEach((btn) => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-sup-restock');
        KS.store.update((s) => {
          const m = s.materials.find((x) => x.id === id);
          if (m) m.stock += 50;
        });
        KS.toast('Restocked +50 units into shared pool.', 'success');
      };
    });

    document.querySelectorAll('[data-sup-edit]').forEach((btn) => {
      btn.onclick = () => {
        const mat = state.materials.find((x) => x.id === btn.getAttribute('data-sup-edit'));
        if (!mat) return;
        KS.openModal(`
          <div class="modal-header">
            <h3 style="margin:0;">Edit Lot: ${KS.esc(mat.name)}</h3>
            <button class="btn btn-ghost btn-sm" id="sm-close">Close</button>
          </div>
          <form id="sm-edit-form" class="flex-col gap-3">
            <div class="form-group">
              <label class="form-label" for="sm-price">PRICE (₹ / ${KS.esc(mat.unit)})</label>
              <input id="sm-price" class="input" type="number" min="1" value="${mat.pricePerUnit}" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="sm-stock">AVAILABLE STOCK (${KS.esc(mat.unit)})</label>
              <input id="sm-stock" class="input" type="number" min="0" value="${mat.stock}" required />
            </div>
            <button type="submit" class="btn btn-amber">Save Lot Changes</button>
          </form>
        `, { size: 'sm' });
        document.getElementById('sm-close').onclick = KS.closeModal;
        document.getElementById('sm-edit-form').onsubmit = (e) => {
          e.preventDefault();
          const p = Number(document.getElementById('sm-price').value);
          const st = Number(document.getElementById('sm-stock').value);
          KS.store.update((s) => {
            const target = s.materials.find((x) => x.id === mat.id);
            if (target) {
              target.pricePerUnit = p;
              target.stock = st;
            }
          });
          KS.closeModal();
          KS.toast(`Updated ${mat.name} pricing & stock.`, 'success');
        };
      };
    });

    document.querySelectorAll('[data-mord-advance]').forEach((btn) => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-mord-advance');
        const next = btn.getAttribute('data-next');
        KS.store.update((s) => {
          const ord = s.materialOrders.find((o) => o.id === id);
          if (ord) {
            ord.status = next;
            if (next === 'Dispatched') {
              const mat = s.materials.find((m) => m.id === ord.materialId);
              if (mat) mat.stock = Math.max(0, mat.stock - ord.qty);
            }
          }
        });
        KS.toast(`Material Order #${id} marked ${next}.`, 'success');
      };
    });
  };
})(window);

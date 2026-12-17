(function (global) {
  const KS = (global.KalaSetu = global.KalaSetu || {});

  const uploadedEvidence = {};
  let expandedHistoricalIdx = 0;

  KS.renderVerifierWorkspace = function (state, activeTab) {
    const pendingAudits = state.products.filter((p) => p.status === 'Pending Audit');
    const approvedProducts = state.products.filter((p) => p.status === 'Approved');

    const tabs = [
      { key: 'audits', label: 'Pending Lab Audits', badge: String(pendingAudits.length) },
      { key: 'telemetry', label: 'Real-Time Streams' },
      { key: 'archive', label: 'Historical GI Archive' },
      { key: 'profile', label: 'My Profile' }
    ];

    if (activeTab === 'profile') {
      return { tabs, panelHtml: KS.renderProfilePanel(state) };
    }

    let panelHtml = `
      <div class="ws-kpi-grid-4 mb-4">
        <div class="kpi-tile">
          <div class="kpi-label">TOTAL INSPECTED HUBS</div>
          <div class="kpi-value mt-1">${state.verifierStats.inspectedHubs}</div>
          <div style="font-size:0.76rem;color:var(--emerald);margin-top:4px;">98.4% Integrity Index</div>
        </div>
        <div class="kpi-tile">
          <div class="kpi-label">PENDING LAB AUDITS</div>
          <div class="kpi-value mt-1 text-amber">${pendingAudits.length}</div>
          <div style="font-size:0.76rem;color:var(--text-muted);margin-top:4px;">SLA compliance active</div>
        </div>
        <div class="kpi-tile">
          <div class="kpi-label">HERITAGE SEALS ISSUED</div>
          <div class="kpi-value mt-1 text-emerald">${state.verifierStats.sealsIssued}</div>
          <div style="font-size:0.76rem;color:var(--text-muted);margin-top:4px;">Geographical tag verified</div>
        </div>
        <div class="kpi-tile">
          <div class="kpi-label">PROCESS BREACHES FOUND</div>
          <div class="kpi-value mt-1 ${state.verifierStats.breachesFound > 0 ? 'text-crimson' : ''}">${state.verifierStats.breachesFound}</div>
          <div style="font-size:0.76rem;color:var(--text-muted);margin-top:4px;">${state.verifierStats.breachesFound === 0 ? 'All looms in spec bounds' : 'Breach alerts logged'}</div>
        </div>
      </div>
    `;

    if (activeTab === 'audits') {
      panelHtml += `
        <div class="card mb-4">
          <div class="flex items-center justify-between flex-wrap gap-2 mb-4">
            <div>
              <span class="badge badge-emerald">SANDBOX CONSOLE</span>
              <h2 style="margin:8px 0 2px;">GI VERIFICATIONS &amp; AUTHENTICITY LAB</h2>
              <p class="text-muted" style="margin:0;font-size:0.84rem;">Approving a submission immediately unlocks it inside the Buyer Crafts Catalog with a GI Certified seal.</p>
            </div>
            <span class="badge badge-amber">${pendingAudits.length} Pending Audits</span>
          </div>

          ${pendingAudits.length === 0 ? `
            <div style="padding:32px;text-align:center;border:1px dashed var(--border-subtle);border-radius:16px;">
              <h3 style="margin:0 0 6px;color:var(--emerald);">All Pending Lab Audits Cleared!</h3>
              <p class="text-muted" style="margin:0;font-size:0.85rem;">Register a new product in the Artisan Workspace to test a fresh GI Lab submission.</p>
            </div>
          ` : `
            <div class="flex-col gap-4">
              ${pendingAudits.map((p) => {
                const ev = uploadedEvidence[p.id];
                return `
                  <div style="border:1px solid rgba(147,51,234,0.4);border-radius:16px;padding:18px;background:rgba(16,13,31,0.88);">
                    <div class="flex items-start justify-between flex-wrap gap-2 mb-3">
                      <div class="flex items-center gap-3">
                        <img src="${KS.craftImages[p.imageKey] || KS.craftImages.banarasi}" alt="${KS.esc(p.title)}" style="width:92px;height:64px;object-fit:cover;border-radius:12px;" />
                        <div>
                          <div class="flex items-center gap-2 flex-wrap">
                            <span class="font-mono badge badge-purple">${KS.esc(p.craftCode || p.id)}</span>
                            <span class="badge badge-amber">${KS.esc(p.category)}</span>
                          </div>
                          <h3 style="margin:6px 0 2px;">${KS.esc(p.title)}</h3>
                          <div style="font-size:0.82rem;color:var(--text-secondary);">Artisan: <strong>${KS.esc(p.artisanName)}</strong> • Hub: ${KS.esc(p.hub)} • Price: <strong class="text-amber">${KS.formatINR(p.price)}</strong></div>
                        </div>
                      </div>
                      <span class="badge badge-amber">PENDING LAB AUDIT</span>
                    </div>

                    <div style="padding:12px;border-radius:12px;background:rgba(9,8,20,0.65);border:1px solid var(--border-subtle);margin-bottom:12px;font-size:0.84rem;">
                      <div><strong class="text-purple">Lab Telemetry Metrics:</strong> ${KS.esc(p.labMetrics || p.weaveLog)}</div>
                      <div style="margin-top:4px;color:var(--text-secondary);">${KS.esc(p.description)}</div>
                    </div>

                    <div class="dropzone mb-3" style="padding:16px;" data-lab-upload="${p.id}">
                      <div style="font-weight:700;font-size:0.85rem;color:${ev ? 'var(--emerald)' : '#fff'};">
                        ${ev ? `✓ Evidence Uploaded: ${KS.esc(ev)}` : '📄 LAB VERIFICATION TEST REPORT EVIDENCE — Click to simulate PDF Report Upload'}
                      </div>
                      <div style="font-size:0.74rem;color:var(--text-muted);margin-top:2px;">Spectroscopy, Fiber Denier &amp; Heavy-Metal Free PDF Assay</div>
                    </div>

                    <div class="flex gap-2 flex-wrap justify-end">
                      <button type="button" class="btn btn-crimson" data-lab-reject="${p.id}">Reject &amp; Flag Breach</button>
                      <button type="button" class="btn btn-emerald" data-lab-approve="${p.id}">Approve Heritage Certificate &amp; Seal ✓</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>

        <div class="card">
          <h3 style="margin:0 0 12px;">Recently Certified Marketplace Registry (${approvedProducts.length} Active)</h3>
          <div class="pill-row">
            ${approvedProducts.map((p) => `<span class="badge badge-emerald">${KS.esc(p.craftCode || p.id)} • ${KS.esc(p.title)}</span>`).join('')}
          </div>
        </div>
      `;
    } else if (activeTab === 'telemetry') {
      panelHtml += `
        <div class="card">
          <h2 style="margin:0 0 4px;">ACTIVE LOOM &amp; CRAFT PROCESS VERIFICATION LOOPS (REAL-TIME STREAMS)</h2>
          <p class="text-muted" style="margin:0 0 16px;font-size:0.84rem;">Continuous cooperative yarn &amp; kiln telemetry feeds across GI-protected hubs.</p>
          <div class="cards-grid-2">
            ${state.telemetryLoops.map((loop) => `
              <div style="border:1px solid rgba(16,185,129,0.4);border-radius:16px;padding:18px;background:rgba(16,13,31,0.88);">
                <div class="flex items-center justify-between gap-2 mb-2">
                  <span class="font-mono badge badge-slate">${KS.esc(loop.batch)}</span>
                  <span class="badge badge-emerald">● ${KS.esc(loop.status)}</span>
                </div>
                <h3 style="margin:6px 0;">${KS.esc(loop.hub)}</h3>
                <div class="text-amber" style="font-weight:800;font-size:1.05rem;">${KS.esc(loop.metric)}</div>
                <div style="font-size:0.8rem;color:var(--text-muted);margin-top:6px;">Telemetry Sensor: ${KS.esc(loop.moisture)} • Zero Anomaly Detected</div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    } else if (activeTab === 'archive') {
      panelHtml += `
        <div class="card">
          <h2 style="margin:0 0 4px;">MEDIEVAL GI PATTERNS &amp; HISTORICAL DOCUMENTATION ARCHIVE (REFERENCE PANEL)</h2>
          <p class="text-muted" style="margin:0 0 16px;font-size:0.84rem;">Primary historical scrolls used by Govt GI Inspectors to verify motif &amp; composition authenticity.</p>
          <div class="flex-col gap-3">
            ${state.historicalGiRecords.map((rec, idx) => {
              const isOpen = expandedHistoricalIdx === idx;
              return `
                <div style="border:1px solid var(--border-subtle);border-radius:14px;padding:14px;background:rgba(16,13,31,0.85);">
                  <button type="button" data-hist-toggle="${idx}" style="width:100%;background:none;border:none;display:flex;align-items:center;justify-content:space-between;gap:12px;text-align:left;padding:0;">
                    <div>
                      <span class="badge badge-amber">${KS.esc(rec.era)}</span>
                      <span style="font-weight:800;font-size:1rem;margin-left:8px;color:#fff;">${KS.esc(rec.title)}</span>
                    </div>
                    <span class="text-purple" style="font-weight:700;font-size:0.82rem;">${isOpen ? 'Hide ▲' : 'Expand ▼'}</span>
                  </button>
                  ${isOpen ? `
                    <div style="margin-top:12px;padding-top:10px;border-top:1px solid rgba(46,38,80,0.6);font-size:0.86rem;color:var(--text-secondary);">
                      <div style="font-size:0.78rem;color:var(--amber-bright);margin-bottom:4px;">Archival Source: ${KS.esc(rec.origin)}</div>
                      <p style="margin:0;">${KS.esc(rec.summary)}</p>
                    </div>
                  ` : ''}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    return { tabs, panelHtml };
  };

  KS.bindVerifierEvents = function (state) {
    KS.bindProfileEvents(state);
    document.querySelectorAll('[data-lab-upload]').forEach((dz) => {
      dz.onclick = () => {
        const pid = dz.getAttribute('data-lab-upload');
        uploadedEvidence[pid] = `GI-LAB-ASSAY-${pid}.pdf (Verified 2.4MB)`;
        KS.store.update(() => {});
        KS.toast(`Lab Test Report PDF attached for ${pid}.`, 'info');
      };
    });

    document.querySelectorAll('[data-lab-approve]').forEach((btn) => {
      btn.onclick = () => {
        const pid = btn.getAttribute('data-lab-approve');
        let approvedTitle = '';
        KS.store.update((s) => {
          const prod = s.products.find((p) => p.id === pid);
          if (prod) {
            prod.status = 'Approved';
            prod.giCertified = true;
            prod.verifiedBy = state.currentUser.name;
            approvedTitle = prod.title;
            s.verifierStats.sealsIssued += 1;
            s.verifierStats.inspectedHubs += 1;
            s.bulletins.unshift({
              id: 'BLT-' + Math.floor(200 + Math.random() * 799),
              title: 'New GI Heritage Seal Issued',
              audience: 'Buyer & Artisan',
              priority: 'High',
              message: `${prod.title} (${prod.craftCode || prod.id}) passed GI Lab verification and is now live in the Buyer Marketplace.`,
              time: 'Just now',
              read: false
            });
          }
        });
        KS.toast(`Heritage Certificate & GI Seal approved for "${approvedTitle}"! Live in Buyer Catalog.`, 'success');
      };
    });

    document.querySelectorAll('[data-lab-reject]').forEach((btn) => {
      btn.onclick = () => {
        const pid = btn.getAttribute('data-lab-reject');
        const prod = state.products.find((p) => p.id === pid);
        if (!prod) return;

        KS.openModal(`
          <div class="modal-header">
            <h3 style="margin:0;color:var(--crimson);">Reject &amp; Flag GI Process Breach</h3>
            <button class="btn btn-ghost btn-sm" id="rej-close">Close</button>
          </div>
          <form id="rej-form" class="flex-col gap-3">
            <div class="form-group">
              <label class="form-label" for="rej-reason">BREACH REASON (${KS.esc(prod.craftCode || prod.id)})</label>
              <textarea id="rej-reason" class="textarea" required>Synthetic warp filament ratio exceeded 5% tolerance threshold or glaze lead content flagged.</textarea>
            </div>
            <button type="submit" class="btn btn-crimson">Confirm Rejection &amp; Log Breach</button>
          </form>
        `, { size: 'sm' });

        document.getElementById('rej-close').onclick = KS.closeModal;
        document.getElementById('rej-form').onsubmit = (e) => {
          e.preventDefault();
          const reason = document.getElementById('rej-reason').value.trim();
          KS.store.update((s) => {
            const target = s.products.find((p) => p.id === pid);
            if (target) {
              target.status = 'Rejected';
              target.giCertified = false;
              target.labMetrics = 'BREACH FLAGGED: ' + reason;
              s.verifierStats.breachesFound += 1;
            }
          });
          KS.closeModal();
          KS.toast(`Process breach logged for ${prod.title}.`, 'error');
        };
      };
    });

    document.querySelectorAll('[data-hist-toggle]').forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.getAttribute('data-hist-toggle'));
        expandedHistoricalIdx = expandedHistoricalIdx === idx ? -1 : idx;
        KS.store.update(() => {});
      };
    });
  };
})(window);

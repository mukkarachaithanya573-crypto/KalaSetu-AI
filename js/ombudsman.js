(function (global) {
  const KS = (global.KalaSetu = global.KalaSetu || {});

  KS.renderOmbudsmanWorkspace = function (state, activeTab) {
    const user = state.currentUser;
    const myDocket = state.disputes.filter((d) => !d.ombudsmanName || d.ombudsmanName === user.name);
    const pendingCount = myDocket.filter((d) => d.status === 'PENDING').length;
    const resolvedCount = myDocket.filter((d) => d.status === 'RESOLVED').length;

    const tabs = [
      { key: 'disputes', label: 'Active Disputes Portal', badge: pendingCount > 0 ? String(pendingCount) : '' },
      { key: 'resolved', label: 'Resolved Rulings Ledger', badge: String(resolvedCount) },
      { key: 'profile', label: 'My Profile' }
    ];

    if (activeTab === 'profile') {
      return { tabs, panelHtml: KS.renderProfilePanel(state) };
    }

    const list = activeTab === 'resolved'
      ? myDocket.filter((d) => d.status === 'RESOLVED')
      : myDocket;

    const panelHtml = `
      <div class="ws-kpi-grid-3 mb-4">
        <div class="kpi-tile">
          <div class="kpi-label">PENDING ESCROW CASES</div>
          <div class="kpi-value mt-1 text-amber">${pendingCount}</div>
          <div style="font-size:0.78rem;color:var(--text-muted);margin-top:4px;">Awaiting Sovereign Ruling</div>
        </div>
        <div class="kpi-tile">
          <div class="kpi-label">RESOLVED DISPUTES</div>
          <div class="kpi-value mt-1 text-emerald">${resolvedCount}</div>
          <div style="font-size:0.78rem;color:var(--text-muted);margin-top:4px;">Synced to Petitioner Trackers</div>
        </div>
        <div class="kpi-tile">
          <div class="kpi-label">DISPUTE VETTING RATE</div>
          <div class="kpi-value mt-1">98.4%</div>
          <div style="font-size:0.78rem;color:#c084fc;margin-top:4px;">Smart Escrow Arbitration</div>
        </div>
      </div>

      <div class="card">
        <div class="flex items-center justify-between flex-wrap gap-2 mb-4">
          <div>
            <h2 style="margin:0;">${activeTab === 'resolved' ? 'Resolved Rulings Ledger' : 'Grievances pending in escrow court'}</h2>
            <p class="text-muted" style="margin:2px 0 0;font-size:0.84rem;">Adjudicate artisan &amp; buyer escrow disputes with binding smart-pool rulings.</p>
          </div>
          <span class="badge badge-amber">${KS.esc(user.name)} Court</span>
        </div>

        ${list.length === 0 ? `
          <div style="padding:32px;text-align:center;border:1px dashed var(--border-subtle);border-radius:14px;">
            <p class="text-muted" style="margin:0;">No cases in this docket view.</p>
          </div>
        ` : `
          <div class="flex-col gap-3">
            ${list.map((d) => `
              <div style="border:1px solid var(--border-subtle);border-radius:16px;padding:16px;background:rgba(16,13,31,0.85);">
                <div class="flex items-start justify-between flex-wrap gap-2 mb-2">
                  <div>
                    <span class="font-mono badge badge-slate">${KS.esc(d.id)}</span>
                    <span class="badge badge-purple">${KS.esc(d.issueType)}</span>
                    <h3 style="margin:8px 0 4px;">${KS.esc(d.title)}</h3>
                  </div>
                  <span class="badge ${d.status === 'RESOLVED' ? 'badge-emerald' : 'badge-amber'}">${KS.esc(d.status)}</span>
                </div>

                <div class="cards-grid-2 mb-2" style="font-size:0.82rem;color:var(--text-secondary);">
                  <div><strong>Petitioner:</strong> ${KS.esc(d.petitioner)}</div>
                  <div><strong>Respondent:</strong> ${KS.esc(d.respondent)}</div>
                </div>

                <p style="margin:0 0 12px;font-size:0.88rem;color:var(--text-secondary);background:rgba(9,8,20,0.6);padding:12px;border-radius:10px;border:1px solid rgba(46,38,80,0.5);">
                  "${KS.esc(d.description)}"
                </p>

                ${d.status === 'RESOLVED' ? `
                  <div style="padding:12px;border-radius:12px;background:var(--emerald-soft);border:1px solid rgba(16,185,129,0.4);font-size:0.84rem;">
                    <strong class="text-emerald">Official Ruling: ${KS.esc(d.ruling)}</strong>
                    <div style="margin-top:4px;">${KS.esc(d.resolutionNote)}</div>
                  </div>
                ` : `
                  <div class="flex items-center justify-between flex-wrap gap-2">
                    <span style="font-size:0.82rem;color:var(--amber-bright);font-weight:700;">Escrow Hold: ${KS.formatINR(d.amountInEscrow || 15000)}</span>
                    <button type="button" class="btn btn-amber btn-sm" data-resolve-dispute="${d.id}">Resolve Dispute</button>
                  </div>
                `}
              </div>
            `).join('')}
          </div>
        `}
      </div>
    `;

    return { tabs, panelHtml };
  };

  KS.bindOmbudsmanEvents = function (state) {
    KS.bindProfileEvents(state);
    document.querySelectorAll('[data-resolve-dispute]').forEach((btn) => {
      btn.onclick = () => {
        const d = state.disputes.find((x) => x.id === btn.getAttribute('data-resolve-dispute'));
        if (!d) return;

        KS.openModal(`
          <div class="modal-header">
            <div>
              <span class="badge badge-amber font-mono">${KS.esc(d.id)}</span>
              <h2 style="margin:6px 0 0;font-size:1.25rem;">Ombudsman Resolution: ${KS.esc(d.title)}</h2>
            </div>
            <button class="btn btn-ghost btn-sm" id="omb-close">Close</button>
          </div>
          <div style="padding:12px;border-radius:12px;background:rgba(16,13,31,0.85);border:1px solid var(--border-subtle);margin-bottom:14px;font-size:0.84rem;">
            <div><strong>Petitioner:</strong> ${KS.esc(d.petitioner)}</div>
            <div><strong>Respondent:</strong> ${KS.esc(d.respondent)}</div>
            <div style="margin-top:6px;color:var(--text-secondary);">${KS.esc(d.description)}</div>
          </div>

          <form id="omb-resolve-form" class="flex-col gap-3">
            <div class="form-group">
              <label class="form-label" for="omb-ruling">ESCROW RULING</label>
              <select id="omb-ruling" class="select">
                <option value="Full Refund to Petitioner">Full Refund to Petitioner</option>
                <option value="Partial Settlement">Partial Settlement</option>
                <option value="Release Funds to Respondent">Release Funds to Respondent</option>
                <option value="Replacement Lot Ordered">Replacement Lot Ordered</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="omb-note">OFFICIAL RULING NOTE</label>
              <textarea id="omb-note" class="textarea" required>Lab moisture inspection confirms batch variance. Respondent directed to dispatch replacement verified lot within 48 hours while escrow holds protection.</textarea>
            </div>
            <button type="submit" class="btn btn-emerald">Issue Binding Ruling &amp; Mark RESOLVED</button>
          </form>
        `, { size: 'sm' });

        document.getElementById('omb-close').onclick = KS.closeModal;
        document.getElementById('omb-resolve-form').onsubmit = (e) => {
          e.preventDefault();
          const ruling = document.getElementById('omb-ruling').value;
          const resolutionNote = document.getElementById('omb-note').value.trim();

          KS.store.update((s) => {
            const target = s.disputes.find((x) => x.id === d.id);
            if (target) {
              target.status = 'RESOLVED';
              target.ruling = ruling;
              target.resolutionNote = resolutionNote;
              target.ombudsmanName = state.currentUser.name;
            }
          });
          KS.closeModal();
          KS.toast(`Case ${d.id} marked RESOLVED (${ruling}). Petitioner tracker updated!`, 'success');
        };
      };
    });
  };
})(window);

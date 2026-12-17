(function (global) {
  const KS = (global.KalaSetu = global.KalaSetu || {});

  let filterRole = 'All';
  let filterState = 'All';

  KS.renderAdminWorkspace = function (state, activeTab) {
    const tabs = [
      { key: 'users', label: 'Manage User Roles', badge: String(state.users.length) },
      { key: 'bulletins', label: 'Broadcast Bulletins', badge: String(state.bulletins.length) },
      { key: 'profile', label: 'My Profile' }
    ];

    let panelHtml = '';

    if (activeTab === 'users') {
      const states = ['All', ...new Set(state.users.map((u) => u.state))];
      const filteredUsers = state.users.filter((u) => {
        const matchR = filterRole === 'All' || String(u.roleId) === filterRole;
        const matchS = filterState === 'All' || u.state === filterState;
        return matchR && matchS;
      });

      panelHtml = `
        <div class="card">
          <div class="flex items-center justify-between flex-wrap gap-3 mb-4">
            <div>
              <span class="badge badge-purple">ADMIN ACCOUNTS VERIFICATION</span>
              <h2 style="margin:8px 0 2px;">Guild Role Directory &amp; Access Controls</h2>
              <p class="text-muted" style="margin:0;font-size:0.84rem;">Verify, suspend, or audit sovereign guild participants across all 7 roles.</p>
            </div>
            <div class="flex gap-2 flex-wrap">
              <select id="adm-filter-role" class="select" style="width:190px;">
                <option value="All" ${filterRole === 'All' ? 'selected' : ''}>Filter by Role (All)</option>
                ${KS.ROLE_DEFS.map((r) => `<option value="${r.roleId}" ${filterRole === String(r.roleId) ? 'selected' : ''}>${KS.esc(r.shortRole)}</option>`).join('')}
              </select>
              <select id="adm-filter-state" class="select" style="width:190px;">
                ${states.map((st) => `<option value="${KS.esc(st)}" ${filterState === st ? 'selected' : ''}>${st === 'All' ? 'Filter by State (All)' : KS.esc(st)}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="cards-grid-2">
            ${filteredUsers.map((u) => {
              const rDef = KS.ROLE_DEFS.find((r) => r.roleId === u.roleId) || KS.ROLE_DEFS[0];
              const isVerified = u.status === 'Verified';
              return `
                <div style="border:1px solid var(--border-subtle);border-radius:16px;padding:16px;background:rgba(16,13,31,0.88);display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
                  <div>
                    <div class="flex items-center justify-between gap-2 mb-2">
                      <span class="font-mono badge badge-amber">Active ID: ${KS.esc(u.activeId)}</span>
                      <span class="badge ${isVerified ? 'badge-emerald' : 'badge-crimson'}">${KS.esc(u.status)}</span>
                    </div>
                    <h3 style="margin:4px 0 2px;font-size:1.06rem;">${KS.esc(u.name)}</h3>
                    <div style="font-size:0.82rem;color:#c084fc;font-weight:700;">${KS.esc(rDef.shortRole)}</div>
                    <div style="font-size:0.8rem;color:var(--text-muted);margin-top:4px;">${KS.esc(u.location)} • ${KS.esc(u.email)}</div>
                  </div>
                  <div class="flex gap-2">
                    <button type="button" class="btn ${isVerified ? 'btn-crimson' : 'btn-emerald'} btn-sm w-full" data-adm-toggle-status="${u.id}">
                      ${isVerified ? 'Suspend Account' : 'Verify & Activate'}
                    </button>
                    <button type="button" class="btn btn-ghost btn-sm w-full" data-adm-inspect="${u.id}">Inspect Activity</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    } else if (activeTab === 'bulletins') {
      panelHtml = `
        <div class="cards-grid-2">
          <div class="card">
            <h2 style="margin:0 0 4px;">Broadcast Bulletins</h2>
            <p class="text-muted" style="margin:0 0 16px;font-size:0.84rem;">Dispatched notifications immediately appear in the top navbar bell across all workspaces.</p>
            <form id="adm-bulletin-form" class="flex-col gap-3">
              <div class="form-group">
                <label class="form-label" for="blt-title">BULLETIN TITLE</label>
                <input id="blt-title" class="input" required placeholder="e.g., Sovereign GI Export Corridor Live" />
              </div>
              <div class="cards-grid-2">
                <div class="form-group">
                  <label class="form-label" for="blt-aud">TARGET AUDIENCE</label>
                  <select id="blt-aud" class="select">
                    <option value="All Roles">All Roles</option>
                    ${KS.ROLE_DEFS.map((r) => `<option value="${KS.esc(r.shortRole)}">${KS.esc(r.shortRole)}</option>`).join('')}
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label" for="blt-prio">PRIORITY LEVEL</label>
                  <select id="blt-prio" class="select">
                    <option value="Normal">Normal</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>
              </div>
              <div class="form-group">
                <label class="form-label" for="blt-msg">MESSAGE</label>
                <textarea id="blt-msg" class="textarea" required placeholder="Enter official guild dispatch notice..."></textarea>
              </div>
              <button type="submit" class="btn btn-amber">Dispatch Notification to All Sandboxes →</button>
            </form>
          </div>

          <div class="card">
            <h3 style="margin:0 0 14px;">Dispatched Bulletin Feed (${state.bulletins.length})</h3>
            <div class="flex-col gap-2">
              ${state.bulletins.map((b) => `
                <div style="border:1px solid var(--border-subtle);border-radius:12px;padding:12px;background:rgba(16,13,31,0.85);">
                  <div class="flex items-center justify-between gap-2 mb-1">
                    <strong style="font-size:0.9rem;">${KS.esc(b.title)}</strong>
                    <span class="badge ${b.priority === 'Urgent' ? 'badge-crimson' : b.priority === 'High' ? 'badge-amber' : 'badge-purple'}">${KS.esc(b.priority)}</span>
                  </div>
                  <p style="margin:4px 0;font-size:0.82rem;color:var(--text-secondary);">${KS.esc(b.message)}</p>
                  <div style="font-size:0.74rem;color:var(--text-muted);">Audience: ${KS.esc(b.audience)} • ${KS.esc(b.time)}</div>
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

  KS.bindAdminEvents = function (state) {
    KS.bindProfileEvents(state);
    const rSel = document.getElementById('adm-filter-role');
    if (rSel) rSel.onchange = () => { filterRole = rSel.value; KS.store.update(() => {}); };
    const sSel = document.getElementById('adm-filter-state');
    if (sSel) sSel.onchange = () => { filterState = sSel.value; KS.store.update(() => {}); };

    document.querySelectorAll('[data-adm-toggle-status]').forEach((btn) => {
      btn.onclick = () => {
        const uid = btn.getAttribute('data-adm-toggle-status');
        let msg = '';
        KS.store.update((s) => {
          const u = s.users.find((x) => x.id === uid);
          if (u) {
            u.status = u.status === 'Verified' ? 'Suspended' : 'Verified';
            msg = `${u.name} (${u.activeId}) marked ${u.status}.`;
          }
        });
        if (msg) KS.toast(msg, 'info');
      };
    });

    document.querySelectorAll('[data-adm-inspect]').forEach((btn) => {
      btn.onclick = () => {
        const u = state.users.find((x) => x.id === btn.getAttribute('data-adm-inspect'));
        if (!u) return;
        const rDef = KS.ROLE_DEFS.find((r) => r.roleId === u.roleId);
        KS.openModal(`
          <div class="modal-header">
            <div>
              <span class="font-mono badge badge-amber">${KS.esc(u.activeId)}</span>
              <h3 style="margin:6px 0 0;">Guild Telemetry: ${KS.esc(u.name)}</h3>
            </div>
            <button class="btn btn-ghost btn-sm" id="adm-insp-close">Close</button>
          </div>
          <div style="font-size:0.88rem;color:var(--text-secondary);display:flex;flex-direction:column;gap:8px;">
            <div><strong>Guild Role:</strong> ${KS.esc(rDef ? rDef.shortRole : '')}</div>
            <div><strong>Location:</strong> ${KS.esc(u.location)}</div>
            <div><strong>Status:</strong> <span class="${u.status === 'Verified' ? 'text-emerald' : 'text-crimson'}">${KS.esc(u.status)}</span></div>
            <div><strong>Verified Ledger Actions:</strong> ${u.activityCount || 12} transactions signed</div>
            <div><strong>Global Velocity Index:</strong> 99.1% SLA Compliance</div>
          </div>
        `, { size: 'sm' });
        document.getElementById('adm-insp-close').onclick = KS.closeModal;
      };
    });

    const bltForm = document.getElementById('adm-bulletin-form');
    if (bltForm) {
      bltForm.onsubmit = (e) => {
        e.preventDefault();
        const title = document.getElementById('blt-title').value.trim();
        const audience = document.getElementById('blt-aud').value;
        const priority = document.getElementById('blt-prio').value;
        const message = document.getElementById('blt-msg').value.trim();

        KS.store.addBulletin({ title, audience, priority, message });
        KS.toast(`Bulletin "${title}" dispatched to top notification bell!`, 'success');
      };
    }
  };
})(window);

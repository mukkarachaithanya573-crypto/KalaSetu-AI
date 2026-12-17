(function (global) {
  const KS = (global.KalaSetu = global.KalaSetu || {});

  function renderWorkspace(state) {
    const roleId = Number(state.activeRole || 1);
    const roleDef = KS.ROLE_DEFS.find((r) => r.roleId === roleId) || KS.ROLE_DEFS[0];
    const user = state.currentUser || roleDef;
    const activeTab = state.activeTabs[roleId];

    let view = { tabs: [], panelHtml: '' };
    if (roleId === 1) view = KS.renderArtisanWorkspace(state, activeTab);
    else if (roleId === 2) view = KS.renderBuyerWorkspace(state, activeTab);
    else if (roleId === 3) view = KS.renderSupplierWorkspace(state, activeTab);
    else if (roleId === 4) view = KS.renderTrainerWorkspace(state, activeTab);
    else if (roleId === 5) view = KS.renderOmbudsmanWorkspace(state, activeTab);
    else if (roleId === 6) view = KS.renderVerifierWorkspace(state, activeTab);
    else if (roleId === 7) view = KS.renderAdminWorkspace(state, activeTab);

    return `
      <main class="container" style="padding-top:22px;">
        ${KS.renderSandboxBanner(roleDef, user)}

        <div class="workspace-shell">
          <aside class="workspace-sidebar">
            <div class="card" style="padding:16px;">
              <div class="flex items-center gap-3 mb-3">
                <div class="brand-badge">${KS.icons.shield()}</div>
                <div style="min-width:0;">
                  <div style="font-weight:800;font-size:0.98rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${KS.esc(user.name)}</div>
                  <div style="font-size:0.74rem;color:var(--amber-bright);font-weight:700;">${KS.esc(roleDef.shortRole)}</div>
                </div>
              </div>
              <div style="font-size:0.78rem;color:var(--text-muted);padding-bottom:12px;border-bottom:1px solid var(--border-subtle);margin-bottom:12px;">
                <div>📍 ${KS.esc(user.location)}</div>
                <div class="font-mono mt-1">Guild ID: ${KS.esc(user.activeId || roleDef.activeId)}</div>
              </div>

              <nav class="workspace-nav" aria-label="Workspace Sections">
                ${view.tabs.map((t) => `
                  <button type="button" class="ws-nav-btn ${activeTab === t.key ? 'active' : ''}" data-ws-tab="${t.key}">
                    <span>${KS.esc(t.label)}</span>
                    ${t.badge ? `<span class="badge ${t.badge === 'AI APPROVAL' ? 'badge-purple' : 'badge-amber'}">${KS.esc(t.badge)}</span>` : ''}
                  </button>
                `).join('')}
              </nav>
            </div>
          </aside>

          <section aria-live="polite">
            ${view.panelHtml}
          </section>
        </div>
      </main>
    `;
  }

  function bindGlobalEvents(state) {
    const homeBtn = document.getElementById('nav-home-btn');
    if (homeBtn) {
      homeBtn.onclick = () => {
        if (!state.authenticated || state.screen === 'gatekeeper') return;
        if (state.screen === 'workspace') KS.store.exitSandbox();
        else global.scrollTo({ top: 0, behavior: 'smooth' });
      };
    }

    const myWsBtn = document.getElementById('nav-my-workspace-btn');
    if (myWsBtn) {
      myWsBtn.onclick = () => {
        if (!state.authenticated) return;
        const roleId = state.activeRole || state.landing.authRoleId || 1;
        KS.store.enterRoleSandbox(roleId, state.currentUser);
      };
    }

    const signoutBtn = document.getElementById('nav-signout-btn');
    if (signoutBtn) {
      signoutBtn.onclick = () => KS.store.lockGatekeeper();
    }

    const resetBtn = document.getElementById('nav-reset-demo-btn');
    if (resetBtn) {
      resetBtn.onclick = () => KS.store.resetDemo();
    }

    const notifBtn = document.getElementById('nav-notif-btn');
    if (notifBtn) {
      notifBtn.onclick = (e) => {
        e.stopPropagation();
        KS.toggleNotifDropdown();
      };
    }

    const markReadBtn = document.getElementById('notif-mark-read-btn');
    if (markReadBtn) {
      markReadBtn.onclick = (e) => {
        e.stopPropagation();
        KS.store.markAllBulletinsRead();
      };
    }

    const exitBtn = document.getElementById('nav-exit-sandbox-btn');
    if (exitBtn) exitBtn.onclick = () => KS.store.exitSandbox();

    const myProfileBtn = document.getElementById('ws-my-profile-btn');
    if (myProfileBtn) {
      myProfileBtn.onclick = () => KS.store.setActiveTab(state.activeRole, 'profile');
    }

    const backHubBtn = document.getElementById('ws-back-hub-btn');
    if (backHubBtn) backHubBtn.onclick = () => KS.store.exitSandbox();

    const langSelect = document.getElementById('nav-lang-select');
    if (langSelect && KS.i18n) {
      langSelect.onchange = () => {
        KS.i18n.setLang(langSelect.value);
        if (KS.voiceAssistant && KS.voiceAssistant.syncLang) {
          KS.voiceAssistant.syncLang(langSelect.value);
        }
      };
    }

    const voiceBtn = document.getElementById('nav-voice-btn');
    if (voiceBtn && KS.voiceAssistant) {
      voiceBtn.onclick = () => KS.voiceAssistant.toggle();
    }

    document.querySelectorAll('[data-ws-tab]').forEach((btn) => {
      btn.onclick = () => {
        const key = btn.getAttribute('data-ws-tab');
        KS.store.setActiveTab(state.activeRole, key);
      };
    });
  }

  function render() {
    const activeEl = document.activeElement;
    const focusId = activeEl && activeEl.id ? activeEl.id : null;
    const selStart = activeEl && typeof activeEl.selectionStart === 'number' ? activeEl.selectionStart : null;

    const state = KS.store.getState();
    const root = document.getElementById('app-root');
    if (!root) return;

    if (!state.authenticated || state.screen === 'gatekeeper') {
      root.innerHTML = `
        ${KS.renderNavbar({ ...state, screen: 'gatekeeper' })}
        ${KS.renderGatekeeper(state)}
        ${KS.renderFooter()}
      `;
    } else if (state.screen === 'landing') {
      root.innerHTML = `
        ${KS.renderNavbar(state)}
        ${KS.renderLanding(state)}
        ${KS.renderFooter()}
      `;
    } else {
      root.innerHTML = `
        ${KS.renderNavbar(state)}
        ${renderWorkspace(state)}
        ${KS.renderFooter()}
      `;
    }

    bindGlobalEvents(state);

    if (!state.authenticated || state.screen === 'gatekeeper') {
      KS.bindGatekeeperEvents(state);
    } else if (state.screen === 'landing') {
      KS.bindLandingEvents(state);
    } else if (state.screen === 'workspace') {
      const r = Number(state.activeRole);
      if (r === 1) KS.bindArtisanEvents(state);
      else if (r === 2) KS.bindBuyerEvents(state);
      else if (r === 3) KS.bindSupplierEvents(state);
      else if (r === 4) KS.bindTrainerEvents(state);
      else if (r === 5) KS.bindOmbudsmanEvents(state);
      else if (r === 6) KS.bindVerifierEvents(state);
      else if (r === 7) KS.bindAdminEvents(state);
    }

    if (KS.voiceAssistant) {
      KS.voiceAssistant.render(state);
    }

    if (state.authenticated && state.screen !== 'gatekeeper') {
      KS.renderFloatingAI(state);
    } else {
      const aiRoot = document.getElementById('ai-assistant-root');
      if (aiRoot) aiRoot.innerHTML = '';
    }

    if (KS.i18n) {
      KS.i18n.applyToDOM();
    }

    // Restore input focus for live search fields
    if (focusId) {
      const nextFocus = document.getElementById(focusId);
      if (nextFocus && typeof nextFocus.focus === 'function') {
        nextFocus.focus();
        if (selStart !== null && typeof nextFocus.setSelectionRange === 'function') {
          try { nextFocus.setSelectionRange(selStart, selStart); } catch (e) {}
        }
      }
    }
  }

  document.addEventListener('click', (e) => {
    const drop = document.getElementById('ks-notif-dropdown');
    const bell = document.getElementById('nav-notif-btn');
    if (drop && bell && !drop.contains(e.target) && !bell.contains(e.target)) {
      KS.closeNotifDropdown();
    }
  });

  document.addEventListener('DOMContentLoaded', () => {
    KS.store.subscribe(render);
    render();
  });
})(window);

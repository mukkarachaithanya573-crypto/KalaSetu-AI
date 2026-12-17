(function (global) {
  const KS = (global.KalaSetu = global.KalaSetu || {});

  KS.esc = function (str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  KS.formatINR = function (amount) {
    const n = Number(amount) || 0;
    return '₹' + n.toLocaleString('en-IN');
  };

  KS.toast = function (message, type = 'success') {
    const root = document.getElementById('toast-root');
    if (!root) return;

    const iconMap = {
      success: `<span class="text-emerald">${KS.icons.check()}</span>`,
      info: `<span class="text-purple">${KS.icons.info()}</span>`,
      warning: `<span class="text-amber">${KS.icons.alert()}</span>`,
      error: `<span class="text-crimson">${KS.icons.alert()}</span>`
    };

    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `
      <div style="margin-top:2px;flex-shrink:0;">${iconMap[type] || iconMap.info}</div>
      <div style="font-size:0.86rem;color:#f8fafc;line-height:1.45;">${KS.esc(message)}</div>
      <button class="toast-close" aria-label="Dismiss notification">&times;</button>
    `;

    const dismiss = () => {
      if (el.parentNode) el.parentNode.removeChild(el);
    };

    el.querySelector('.toast-close').addEventListener('click', dismiss);
    root.appendChild(el);
    if (KS.i18n && KS.i18n.getLang() !== 'en') {
      KS.i18n.applyToDOM();
    }

    setTimeout(dismiss, 4500);
  };

  KS.openModal = function (innerHtml, opts = {}) {
    const root = document.getElementById('modal-root');
    if (!root) return;
    const sizeClass = opts.size === 'sm' ? 'sm' : '';
    root.innerHTML = `
      <div class="modal-backdrop" id="ks-modal-backdrop">
        <div class="modal-panel ${sizeClass}" role="dialog" aria-modal="true">
          ${innerHtml}
        </div>
      </div>
    `;
    const backdrop = document.getElementById('ks-modal-backdrop');
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop && !opts.preventBackdropClose) {
        KS.closeModal();
      }
    });
    if (KS.i18n && KS.i18n.getLang() !== 'en') {
      KS.i18n.applyToDOM();
    }
  };

  KS.closeModal = function () {
    const root = document.getElementById('modal-root');
    if (root) root.innerHTML = '';
  };

  let notifOpen = false;
  KS.toggleNotifDropdown = function () {
    notifOpen = !notifOpen;
    const drop = document.getElementById('ks-notif-dropdown');
    if (drop) drop.style.display = notifOpen ? 'block' : 'none';
  };

  KS.closeNotifDropdown = function () {
    notifOpen = false;
    const drop = document.getElementById('ks-notif-dropdown');
    if (drop) drop.style.display = 'none';
  };

  KS.renderNavbar = function (state) {
    const unreadCount = state.bulletins.filter((b) => !b.read).length;
    const inWorkspace = state.screen === 'workspace';
    const isGatekeeper = state.screen === 'gatekeeper' || !state.authenticated;
    const activeUser = state.currentUser;
    return `
      <header class="navbar">
        <div class="container navbar-inner">
          <button class="nav-brand" id="nav-home-btn" title="KalaSetu AI Home">
            <span class="brand-badge">
              ${KS.icons.sparkle()}
            </span>
            <span class="nav-brand-text">
              <span class="nav-brand-title" data-no-i18n="true">KALASETU <span class="brand-ai-gradient">AI</span></span>
              <span class="nav-brand-sub">कला से तु • GI TRUST PROTOCOL</span>
            </span>
          </button>

          <div class="nav-actions">
            ${KS.i18n ? KS.i18n.renderLangSelector('nav-lang-select') : ''}

            <button type="button" class="btn btn-primary btn-sm" id="nav-voice-btn" title="Voice Bridge & Read Aloud Assistant">
              ${KS.icons && KS.icons.mic ? KS.icons.mic() : '🎤'}
              <span>Voice Bridge</span>
            </button>

            ${isGatekeeper ? `
              <span class="badge badge-purple">GATEKEEPER AUTH PORTAL</span>
            ` : `
              ${activeUser ? `
                <button class="btn btn-ghost btn-sm" id="nav-my-workspace-btn" title="Open your personal dashboard">
                  ${KS.icons && KS.icons.user ? KS.icons.user() : '👤'}
                  <span data-no-i18n="true">${KS.esc(activeUser.name)}</span>
                </button>
              ` : ''}

              <button class="btn btn-ghost btn-sm" id="nav-reset-demo-btn" title="Reset all sandboxes to default demo data">
                ${KS.icons.refresh()}
                <span>Reset Demo</span>
              </button>

              <div style="position:relative;">
                <button class="icon-btn" id="nav-notif-btn" aria-label="Notifications">
                  ${KS.icons.bell()}
                  ${unreadCount > 0 ? `<span class="unread-dot">${unreadCount}</span>` : ''}
                </button>
                <div class="notif-dropdown" id="ks-notif-dropdown" style="display:${notifOpen ? 'block' : 'none'};">
                  <div class="notif-header">
                    <strong style="font-size:0.88rem;">Platform Bulletins (${unreadCount} unread)</strong>
                    <button class="btn btn-ghost btn-sm" id="notif-mark-read-btn" style="padding:4px 9px;font-size:0.74rem;">Mark read</button>
                  </div>
                  <div class="notif-list">
                    ${state.bulletins.map((b) => `
                      <div class="notif-item ${b.read ? '' : 'unread'}">
                        <div class="flex items-center justify-between gap-2">
                          <span style="font-weight:700;font-size:0.84rem;color:#fff;">${KS.esc(b.title)}</span>
                          <span class="badge ${b.priority === 'Urgent' ? 'badge-crimson' : b.priority === 'High' ? 'badge-amber' : 'badge-purple'}">${KS.esc(b.priority)}</span>
                        </div>
                        <p style="margin:5px 0 4px;font-size:0.8rem;color:var(--text-secondary);">${KS.esc(b.message)}</p>
                        <div class="flex justify-between" style="font-size:0.72rem;color:var(--text-muted);">
                          <span>Target: ${KS.esc(b.audience)}</span>
                          <span>${KS.esc(b.time)}</span>
                        </div>
                      </div>
                    `).join('')}
                  </div>
                </div>
              </div>

              ${inWorkspace ? `
                <button class="btn btn-amber btn-sm" id="nav-exit-sandbox-btn">
                  <span>Back to Website</span>
                </button>
              ` : ''}

              <button class="btn btn-crimson btn-sm" id="nav-signout-btn" title="Sign out to KalaSetu Gatekeeper">
                <span>Lock Gate</span>
              </button>
            `}
          </div>
        </div>
      </header>
    `;
  };

  KS.renderFooter = function () {
    return `
      <footer class="site-footer">
        <div class="container">
          © 2026 KalaSetu AI Workspace. Government of India Geographical Indication Vetting Registry.
        </div>
      </footer>
    `;
  };

  KS.renderSandboxBanner = function (roleDef, user) {
    return `
      <div class="sandbox-banner">
        <div class="flex items-center gap-3 flex-wrap">
          <span class="badge badge-amber">PERSONAL DASHBOARD</span>
          <div>
            <div style="font-weight:800;font-size:0.98rem;color:#fff;">${KS.esc(user.name)} <span class="text-muted" style="font-weight:500;">• ${KS.esc(roleDef.shortRole)}</span></div>
            <div style="font-size:0.78rem;color:var(--text-secondary);">Depot / Vetting Town: <strong class="text-amber">${KS.esc(user.location)}</strong> • ID: <span class="font-mono text-purple">${KS.esc(user.activeId || roleDef.activeId)}</span></div>
          </div>
        </div>
        <div class="flex gap-2 flex-wrap">
          <button class="btn btn-amber btn-sm" id="ws-my-profile-btn">${KS.icons && KS.icons.user ? KS.icons.user() : '👤'} <span>My Profile</span></button>
          <button class="btn btn-ghost btn-sm" id="ws-back-hub-btn">← Back to Heritage Hub</button>
        </div>
      </div>
    `;
  };
})(window);

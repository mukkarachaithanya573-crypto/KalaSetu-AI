(function (global) {
  const KS = (global.KalaSetu = global.KalaSetu || {});
  const STORAGE_KEY = 'kalasetu_ai_state_v2';

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function createInitialState() {
    const seed = deepClone(KS.SEED_DATA);
    return {
      screen: 'gatekeeper', // 'gatekeeper' | 'landing' | 'workspace'
      authenticated: false,
      activeRole: null,
      currentUser: null,
      keepAuthenticated: true,
      activeTabs: {
        1: 'overview',
        2: 'catalog',
        3: 'inventory',
        4: 'new-course',
        5: 'disputes',
        6: 'audits',
        7: 'users'
      },
      landing: {
        selectedState: 'Andhra Pradesh',
        museumCategory: 'ALL',
        authMode: 'signin',
        authRoleId: 1
      },
      ...seed
    };
  }

  function loadState() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialState();
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.products) || !Array.isArray(parsed.users)) {
        return createInitialState();
      }
      if (!parsed.authenticated || !parsed.keepAuthenticated || parsed.screen === 'splash') {
        parsed.authenticated = false;
        parsed.screen = 'gatekeeper';
      }
      return parsed;
    } catch (e) {
      return createInitialState();
    }
  }

  let state = loadState();
  const listeners = [];
  let applyingRemote = false;

  function save(immediateCloud = false) {
    try {
      const toPersist = state.keepAuthenticated
        ? state
        : { ...state, authenticated: false, screen: 'gatekeeper' };
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(toPersist));
    } catch (e) {
      // Ignore quota errors gracefully
    }
    if (!applyingRemote && KS.firebase && KS.firebase.ready) {
      if (immediateCloud) {
        KS.firebase.pushSharedStateNow(state).catch(() => {});
      } else {
        KS.firebase.scheduleSharedSync(state);
      }
    }
  }

  function notify(immediateCloud = false) {
    save(immediateCloud);
    listeners.forEach((fn) => fn(state));
  }

  function applyRemoteSnapshot(remote) {
    if (!remote || typeof remote !== 'object') return;
    applyingRemote = true;
    try {
      const arrayKeys = [
        'users',
        'products',
        'orders',
        'materials',
        'materialOrders',
        'schemes',
        'disputes',
        'courses',
        'workshops',
        'certificates',
        'telemetryLoops',
        'historicalGiRecords',
        'bulletins'
      ];
      arrayKeys.forEach((key) => {
        if (Array.isArray(remote[key])) {
          state[key] = remote[key];
        } else if (remote[key] && typeof remote[key] === 'object') {
          state[key] = Object.values(remote[key]);
        }
      });
      if (remote.schemeApplications && typeof remote.schemeApplications === 'object') {
        state.schemeApplications = remote.schemeApplications;
      }
      if (remote.verifierStats && typeof remote.verifierStats === 'object') {
        state.verifierStats = remote.verifierStats;
      }
      if (state.currentUser) {
        const refreshed = state.users.find(
          (u) => (state.currentUser.uid && u.uid === state.currentUser.uid)
            || u.id === state.currentUser.id
            || u.activeId === state.currentUser.activeId
        );
        if (refreshed) {
          state.currentUser = { ...state.currentUser, ...refreshed };
        }
      }
      notify(false);
    } finally {
      applyingRemote = false;
    }
  }

  KS.store = {
    getState: () => state,
    subscribe: (fn) => {
      listeners.push(fn);
      return () => {
        const idx = listeners.indexOf(fn);
        if (idx >= 0) listeners.splice(idx, 1);
      };
    },
    update: (mutator, skipRender = false) => {
      mutator(state);
      if (skipRender) {
        save();
      } else {
        notify();
      }
    },
    attachFirebase: (fb) => {
      if (!fb) return;
      fb.startSharedSync(applyRemoteSnapshot).then(() => {
        listeners.forEach((fn) => fn(state));
      }).catch(() => {});

      fb.auth.onAuthChanged(async (fbUser) => {
        if (!fbUser) return;
        // Retry shared sync now that Firebase Auth token is active
        fb.startSharedSync(applyRemoteSnapshot).catch(() => {});
        if (state.keepAuthenticated && !state.authenticated) {
          const profile = await fb.auth.getUserProfile(fbUser.uid);
          if (profile && profile.status !== 'Suspended') {
            state.authenticated = true;
            state.activeRole = Number(profile.roleId || state.landing.authRoleId || 1);
            state.currentUser = { ...profile, uid: fbUser.uid };
            state.screen = 'landing';
            notify(false);
          }
        }
      });
    },
    resetDemo: () => {
      state = createInitialState();
      state.screen = 'gatekeeper';
      state.authenticated = false;
      notify(true);
      if (KS.firebase && KS.firebase.analytics) KS.firebase.analytics.log('reset_demo');
      if (KS.toast) KS.toast('Demo sandbox reset & synced. Please authenticate via KalaSetu Gatekeeper.', 'info');
    },
    authenticateGatekeeper: (roleId, customUser, keepAuth = true) => {
      const roleDef = KS.ROLE_DEFS.find((r) => r.roleId === Number(roleId)) || KS.ROLE_DEFS[0];
      let user = customUser;
      if (!user) {
        user = state.users.find((u) => u.roleId === roleDef.roleId) || {
          id: 'u-custom-' + roleDef.roleId,
          activeId: roleDef.activeId,
          roleId: roleDef.roleId,
          name: roleDef.persona,
          email: roleDef.email,
          location: roleDef.location,
          state: roleDef.state,
          status: 'Verified'
        };
      }
      if (user.status === 'Suspended') {
        if (KS.toast) KS.toast(`Account ${user.name} (${user.activeId}) is currently suspended by Super Admin.`, 'error');
        return false;
      }
      state.authenticated = true;
      state.keepAuthenticated = !!keepAuth;
      state.activeRole = roleDef.roleId;
      state.currentUser = user;
      state.landing.authRoleId = roleDef.roleId;
      state.screen = 'landing';
      notify(true);
      if (KS.toast) KS.toast(`Gatekeeper verified! Welcome to KalaSetu AI, ${user.name}.`, 'success');
      return true;
    },
    lockGatekeeper: () => {
      state.authenticated = false;
      state.screen = 'gatekeeper';
      state.activeRole = null;
      state.currentUser = null;
      notify(false);
      if (KS.firebase && KS.firebase.auth) {
        KS.firebase.auth.signOut().catch(() => {});
      }
      if (KS.toast) KS.toast('Signed out to KalaSetu Gatekeeper.', 'info');
    },
    enterLanding: () => {
      if (!state.authenticated) {
        state.screen = 'gatekeeper';
      } else {
        state.screen = 'landing';
      }
      notify();
    },
    enterRoleSandbox: (roleId, customUser) => {
      const lockedRole = state.authenticated && state.activeRole ? Number(state.activeRole) : Number(roleId);
      const effectiveRoleId = (lockedRole === 7) ? Number(roleId) : lockedRole;
      const roleDef = KS.ROLE_DEFS.find((r) => r.roleId === effectiveRoleId) || KS.ROLE_DEFS[0];
      let user = customUser || (state.authenticated && state.currentUser && effectiveRoleId === Number(state.activeRole) ? state.currentUser : null);
      if (!user) {
        user = state.users.find((u) => u.roleId === roleDef.roleId) || {
          id: 'u-custom-' + roleDef.roleId,
          activeId: roleDef.activeId,
          roleId: roleDef.roleId,
          name: roleDef.persona,
          email: roleDef.email,
          location: roleDef.location,
          state: roleDef.state,
          status: 'Verified'
        };
      }
      if (user.status === 'Suspended') {
        if (KS.toast) KS.toast(`Account ${user.name} (${user.activeId}) is currently suspended by Super Admin.`, 'error');
        return false;
      }
      state.authenticated = true;
      state.activeRole = roleDef.roleId;
      state.currentUser = user;
      state.screen = 'workspace';
      notify();
      if (KS.toast) KS.toast(`Opened ${roleDef.shortRole} dashboard for ${user.name}.`, 'success');
      return true;
    },
    exitSandbox: () => {
      state.screen = state.authenticated ? 'landing' : 'gatekeeper';
      notify();
      if (KS.toast) KS.toast('Returned to KalaSetu Central Hub.', 'info');
    },
    setActiveTab: (roleId, tabKey) => {
      state.activeTabs[roleId] = tabKey;
      notify();
    },
    addBulletin: ({ title, audience, priority, message }) => {
      state.bulletins.unshift({
        id: 'BLT-' + Math.floor(100 + Math.random() * 900),
        title,
        audience: audience || 'All Roles',
        priority: priority || 'Normal',
        message,
        time: 'Just now',
        read: false
      });
      notify();
    },
    markAllBulletinsRead: () => {
      state.bulletins.forEach((b) => { b.read = true; });
      notify();
    }
  };
})(window);

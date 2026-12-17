(function (global) {
  const KS = (global.KalaSetu = global.KalaSetu || {});

  let editingProfile = false;

  function getInitials(name) {
    return (name || 'KS')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join('');
  }

  KS.renderProfilePanel = function (state) {
    const user = state.currentUser || {};
    const roleDef = KS.ROLE_DEFS.find((r) => r.roleId === Number(user.roleId || state.activeRole || 1)) || KS.ROLE_DEFS[0];
    const spokenLangCode = user.spokenLanguage || (KS.i18n ? KS.i18n.getLang() : 'en');
    const langObj = (KS.LANGUAGES || []).find((l) => l.code === spokenLangCode) || { name: 'English', native: 'English' };

    if (editingProfile) {
      return `
        <div class="card">
          <div class="flex items-center justify-between flex-wrap gap-2 mb-4">
            <div class="flex items-center gap-3">
              <div class="profile-avatar-lg">${KS.esc(getInitials(user.name))}</div>
              <div>
                <span class="badge badge-amber">EDIT PERSONAL PROFILE</span>
                <h2 style="margin:6px 0 0;font-size:1.3rem;">Edit My Profile</h2>
              </div>
            </div>
            <button type="button" class="btn btn-ghost btn-sm" id="prof-cancel-btn">Cancel</button>
          </div>

          <form id="prof-edit-form" class="flex-col gap-3">
            <div class="cards-grid-2">
              <div class="form-group">
                <label class="form-label" for="prof-name">FULL NAME / GUILD NAME</label>
                <input id="prof-name" class="input" required value="${KS.esc(user.name || '')}" />
              </div>
              <div class="form-group">
                <label class="form-label" for="prof-email">EMAIL ADDRESS</label>
                <input id="prof-email" class="input" type="email" required value="${KS.esc(user.email || '')}" />
              </div>
            </div>

            <div class="cards-grid-2">
              <div class="form-group">
                <label class="form-label" for="prof-phone">PHONE / WHATSAPP NUMBER</label>
                <input id="prof-phone" class="input" value="${KS.esc(user.phone || '+91 98765 43210')}" placeholder="+91 98765 43210" />
              </div>
              <div class="form-group">
                <label class="form-label" for="prof-lang">SPOKEN / PREFERRED LANGUAGE</label>
                <select id="prof-lang" class="select" data-no-i18n-options="true">
                  ${(KS.LANGUAGES || []).map((l) => `
                    <option value="${l.code}" ${l.code === spokenLangCode ? 'selected' : ''}>${KS.esc(l.native)} (${KS.esc(l.name)})</option>
                  `).join('')}
                </select>
              </div>
            </div>

            <div class="cards-grid-2">
              <div class="form-group">
                <label class="form-label" for="prof-location">CITY &amp; DISTRICT</label>
                <input id="prof-location" class="input" required value="${KS.esc(user.location || '')}" />
              </div>
              <div class="form-group">
                <label class="form-label" for="prof-state">STATE / REGION</label>
                <input id="prof-state" class="input" required value="${KS.esc(user.state || '')}" />
              </div>
            </div>

            <div class="cards-grid-2">
              <div class="form-group">
                <label class="form-label" for="prof-specialty">CRAFT / ROLE SPECIALTY</label>
                <input id="prof-specialty" class="input" value="${KS.esc(user.specialty || roleDef.presetTitle)}" />
              </div>
              <div class="form-group">
                <label class="form-label" for="prof-registry">PAYOUT UPI / GI CREDENTIAL ID</label>
                <input id="prof-registry" class="input font-mono" value="${KS.esc(user.registryId || (user.activeId + '-GI-2026'))}" />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label" for="prof-bio">ABOUT / HERITAGE LINEAGE BIO</label>
              <textarea id="prof-bio" class="textarea" placeholder="Describe your craft lineage, loom cluster, or guild mandate...">${KS.esc(user.bio || `Verified ${roleDef.shortRole} active on KalaSetu Sovereign Craft Protocol.`)}</textarea>
            </div>

            <div class="flex gap-2 justify-end flex-wrap mt-2">
              <button type="button" class="btn btn-ghost" id="prof-cancel-btn-2">Cancel</button>
              <button type="submit" class="btn btn-amber">Save Profile Changes</button>
            </div>
          </form>
        </div>
      `;
    }

    return `
      <div class="card">
        <div class="flex items-center justify-between flex-wrap gap-3 mb-4">
          <div class="flex items-center gap-3">
            <div class="profile-avatar-lg">${KS.esc(getInitials(user.name))}</div>
            <div>
              <div class="flex items-center gap-2 flex-wrap">
                <span class="badge badge-purple">${KS.esc(roleDef.shortRole)}</span>
                <span class="badge badge-emerald">${KS.esc(user.status || 'Verified')}</span>
              </div>
              <h2 style="margin:6px 0 2px;font-size:1.4rem;">${KS.esc(user.name)}</h2>
              <div class="font-mono" style="font-size:0.78rem;color:var(--amber-bright);">Guild ID: ${KS.esc(user.activeId || roleDef.activeId)}</div>
            </div>
          </div>
          <button type="button" class="btn btn-amber" id="prof-edit-btn">
            ${KS.icons.edit()}
            <span>Edit Profile</span>
          </button>
        </div>

        <div class="cards-grid-2 mb-4">
          <div class="profile-info-tile">
            <div class="form-label">EMAIL ADDRESS</div>
            <div style="font-weight:600;margin-top:4px;">${KS.esc(user.email || '—')}</div>
          </div>
          <div class="profile-info-tile">
            <div class="form-label">PHONE / VOICE CONTACT</div>
            <div style="font-weight:600;margin-top:4px;">${KS.esc(user.phone || '+91 98765 43210')}</div>
          </div>
          <div class="profile-info-tile">
            <div class="form-label">LOCATION &amp; STATE</div>
            <div style="font-weight:600;margin-top:4px;">${KS.esc(user.location || '—')} (${KS.esc(user.state || 'India')})</div>
          </div>
          <div class="profile-info-tile">
            <div class="form-label">SPOKEN / PREFERRED LANGUAGE</div>
            <div style="font-weight:600;margin-top:4px;">${KS.esc(langObj.native)} (${KS.esc(langObj.name)})</div>
          </div>
          <div class="profile-info-tile">
            <div class="form-label">CRAFT / ROLE SPECIALTY</div>
            <div style="font-weight:600;margin-top:4px;">${KS.esc(user.specialty || roleDef.presetTitle)}</div>
          </div>
          <div class="profile-info-tile">
            <div class="form-label">PAYOUT UPI / GI CREDENTIAL ID</div>
            <div class="font-mono text-amber" style="font-weight:700;margin-top:4px;">${KS.esc(user.registryId || ((user.activeId || roleDef.activeId) + '-GI-2026'))}</div>
          </div>
        </div>

        <div class="profile-info-tile">
          <div class="form-label">HERITAGE LINEAGE &amp; BIO</div>
          <p style="margin:6px 0 0;font-size:0.9rem;color:var(--text-secondary);">
            ${KS.esc(user.bio || `Verified ${roleDef.shortRole} connected across the KalaSetu Sovereign Heritage Value Chain.`)}
          </p>
        </div>
      </div>
    `;
  };

  KS.bindProfileEvents = function (state) {
    const editBtn = document.getElementById('prof-edit-btn');
    if (editBtn) {
      editBtn.onclick = () => {
        editingProfile = true;
        KS.store.update(() => {});
      };
    }

    const cancel1 = document.getElementById('prof-cancel-btn');
    const cancel2 = document.getElementById('prof-cancel-btn-2');
    [cancel1, cancel2].forEach((btn) => {
      if (btn) {
        btn.onclick = () => {
          editingProfile = false;
          KS.store.update(() => {});
        };
      }
    });

    const form = document.getElementById('prof-edit-form');
    if (form) {
      form.onsubmit = (e) => {
        e.preventDefault();
        const prevName = state.currentUser ? state.currentUser.name : '';
        const newName = document.getElementById('prof-name').value.trim();
        const newEmail = document.getElementById('prof-email').value.trim();
        const newPhone = document.getElementById('prof-phone').value.trim();
        const newLang = document.getElementById('prof-lang').value;
        const newLocation = document.getElementById('prof-location').value.trim();
        const newState = document.getElementById('prof-state').value.trim();
        const newSpecialty = document.getElementById('prof-specialty').value.trim();
        const newRegistry = document.getElementById('prof-registry').value.trim();
        const newBio = document.getElementById('prof-bio').value.trim();

        editingProfile = false;

        KS.store.update((s) => {
          const patch = {
            name: newName,
            email: newEmail,
            phone: newPhone,
            spokenLanguage: newLang,
            location: newLocation,
            state: newState,
            specialty: newSpecialty,
            registryId: newRegistry,
            bio: newBio
          };
          Object.assign(s.currentUser, patch);
          const idx = s.users.findIndex((u) => u.id === s.currentUser.id || u.activeId === s.currentUser.activeId);
          if (idx >= 0) Object.assign(s.users[idx], patch);

          // Keep cross-member connections synced if user renamed themselves
          if (prevName && newName && prevName !== newName) {
            s.products.forEach((p) => { if (p.artisanName === prevName) p.artisanName = newName; });
            s.orders.forEach((o) => {
              if (o.artisanName === prevName) o.artisanName = newName;
              if (o.buyerName === prevName) o.buyerName = newName;
            });
            s.materials.forEach((m) => { if (m.supplierName === prevName) m.supplierName = newName; });
            s.materialOrders.forEach((mo) => {
              if (mo.artisanName === prevName) mo.artisanName = newName;
              if (mo.supplierName === prevName) mo.supplierName = newName;
            });
            s.certificates.forEach((c) => {
              if (c.artisanName === prevName) c.artisanName = newName;
              if (c.issuedBy === prevName) c.issuedBy = newName;
            });
          }
        });

        if (KS.firebase && KS.firebase.auth) {
          const cur = KS.store.getState().currentUser;
          const uid = (cur && cur.uid) || (KS.firebase.auth.getCurrentUser() && KS.firebase.auth.getCurrentUser().uid);
          if (uid && cur) {
            KS.firebase.auth.saveUserProfile(uid, cur).catch(() => {});
          }
        }

        if (KS.i18n && newLang) {
          KS.i18n.setLang(newLang);
        }
        if (KS.voiceAssistant && KS.voiceAssistant.syncLang && newLang) {
          KS.voiceAssistant.syncLang(newLang);
        }
        KS.toast('My Profile updated & synced across connected records.', 'success');
      };
    }
  };
})(window);

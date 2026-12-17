(function (global) {
  const KS = (global.KalaSetu = global.KalaSetu || {});

  let wizardStep = 1;
  const draft = {
    title: 'Katan Silk Zari Kadwa Mastery & GI Ledgering',
    category: 'Handloom Weaving',
    language: 'Hindi / English',
    level: 'Intermediate',
    duration: 18,
    description: 'Comprehensive masterclass guiding traditional weavers through high-density Katan warp preparation, Kadwa extra-weft gold zari motif insertion, and digital GI traceability verification logs.',
    prerequisites: 'Basic pit-loom throwing proficiency.',
    outcomes: [
      'Execute zero-float Kadwa motif weaving on jacquard looms',
      'Prepare GI lab purity & moisture telemetry sheets'
    ],
    modules: [
      { title: 'Module 1: Katan Warp & Naksha Setup', lessons: [{ title: 'Twisting 20/22 Denier Silk', duration: '45m', type: 'Video' }] }
    ],
    requireAssessment: true,
    giTagFocus: 'Banarasi Brocade (GI-UP-099)'
  };

  KS.renderTrainerWorkspace = function (state, activeTab) {
    const user = state.currentUser;
    const myCourses = state.courses.filter((c) => !c.trainerName || c.trainerName === user.name || c.trainerId === user.activeId);
    const myWorkshops = state.workshops.filter((w) => !w.trainerName || w.trainerName === user.name || w.trainerId === user.activeId);
    const myCertificates = state.certificates.filter((c) => !c.issuedBy || c.issuedBy === user.name || c.trainerId === user.activeId);

    const tabs = [
      { key: 'new-course', label: 'Register New Course' },
      { key: 'catalog', label: 'Syllabus Catalog', badge: String(myCourses.length) },
      { key: 'workshops', label: 'Conduct Workshops', badge: String(myWorkshops.length) },
      { key: 'certificates', label: 'Issue Certificates', badge: String(myCertificates.length) },
      { key: 'profile', label: 'My Profile' }
    ];

    let panelHtml = '';

    if (activeTab === 'new-course') {
      const stepsMeta = [
        { num: 1, label: '1. Basics' },
        { num: 2, label: '2. Curriculum' },
        { num: 3, label: '3. Assessment & GI' },
        { num: 4, label: '4. Review & Publish' }
      ];

      let stepBody = '';
      if (wizardStep === 1) {
        stepBody = `
          <form id="tr-step1-form" class="flex-col gap-3">
            <div class="form-group">
              <label class="form-label" for="tr-title">COURSE TITLE (10–120 CHARS)</label>
              <input id="tr-title" class="input" minlength="10" maxlength="120" required value="${KS.esc(draft.title)}" />
            </div>
            <div class="cards-grid-2">
              <div class="form-group">
                <label class="form-label" for="tr-cat">SKILL CATEGORY</label>
                <select id="tr-cat" class="select">
                  ${['Handloom Weaving', 'GI Verification & Compliance', 'Natural Dye Chemistry', 'Wood & Lacquer Craft', 'Ceramic Glaze Engineering'].map((c) => `
                    <option value="${c}" ${draft.category === c ? 'selected' : ''}>${c}</option>
                  `).join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="tr-lang">TEACHING LANGUAGE</label>
                <input id="tr-lang" class="input" required value="${KS.esc(draft.language)}" />
              </div>
            </div>
            <div class="cards-grid-2">
              <div class="form-group">
                <label class="form-label" for="tr-level">EXPERIENCE LEVEL</label>
                <select id="tr-level" class="select">
                  ${['Beginner', 'Intermediate', 'Master Guild'].map((lv) => `
                    <option value="${lv}" ${draft.level === lv ? 'selected' : ''}>${lv}</option>
                  `).join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="tr-dur">TOTAL DURATION (HOURS)</label>
                <input id="tr-dur" class="input" type="number" min="1" max="200" required value="${draft.duration}" />
              </div>
            </div>
            <div class="form-group">
              <label class="form-label" for="tr-desc">DETAILED DESCRIPTION (100–2000 CHARS)</label>
              <textarea id="tr-desc" class="textarea" minlength="100" maxlength="2000" required>${KS.esc(draft.description)}</textarea>
            </div>
            <div class="form-group">
              <label class="form-label" for="tr-pre">PREREQUISITES</label>
              <input id="tr-pre" class="input" value="${KS.esc(draft.prerequisites)}" />
            </div>

            <div>
              <div class="flex items-center justify-between mb-2">
                <span class="form-label">LEARNING OUTCOMES</span>
                <button type="button" class="btn btn-ghost btn-sm" id="tr-add-outcome">+ Add Learning Outcome Slot</button>
              </div>
              <div class="flex-col gap-2">
                ${draft.outcomes.map((out, idx) => `
                  <div class="flex gap-2">
                    <input class="input tr-outcome-input" data-idx="${idx}" value="${KS.esc(out)}" required />
                    ${draft.outcomes.length > 1 ? `<button type="button" class="btn btn-crimson btn-sm" data-rm-outcome="${idx}">×</button>` : ''}
                  </div>
                `).join('')}
              </div>
            </div>

            <button type="submit" class="btn btn-amber mt-2">Continue to Curriculum Configuration →</button>
          </form>
        `;
      } else if (wizardStep === 2) {
        stepBody = `
          <div class="flex-col gap-3">
            <div class="flex items-center justify-between flex-wrap gap-2">
              <h3 style="margin:0;">Modules &amp; Lessons</h3>
              <button type="button" class="btn btn-ghost btn-sm" id="tr-add-module">+ Add Module</button>
            </div>

            ${draft.modules.map((m, mIdx) => `
              <div style="border:1px solid var(--border-subtle);border-radius:14px;padding:14px;background:rgba(16,13,31,0.85);">
                <div class="flex items-center justify-between gap-2 mb-2">
                  <input class="input tr-mod-title" data-midx="${mIdx}" value="${KS.esc(m.title)}" style="font-weight:700;" />
                  <button type="button" class="btn btn-primary btn-sm" data-add-lesson="${mIdx}">+ Lesson</button>
                </div>
                <div class="flex-col gap-2">
                  ${m.lessons.map((l, lIdx) => `
                    <div class="flex flex-wrap gap-2 items-center">
                      <input class="input tr-les-title" data-midx="${mIdx}" data-lidx="${lIdx}" value="${KS.esc(l.title)}" style="flex:1;min-width:160px;" />
                      <input class="input tr-les-dur" data-midx="${mIdx}" data-lidx="${lIdx}" value="${KS.esc(l.duration)}" style="width:90px;" />
                      <select class="select tr-les-type" data-midx="${mIdx}" data-lidx="${lIdx}" style="width:110px;">
                        <option value="Video" ${l.type === 'Video' ? 'selected' : ''}>Video</option>
                        <option value="PDF" ${l.type === 'PDF' ? 'selected' : ''}>PDF</option>
                      </select>
                    </div>
                  `).join('')}
                </div>
              </div>
            `).join('')}

            <div class="flex justify-between gap-2 mt-2">
              <button type="button" class="btn btn-ghost" id="tr-back-1">← Back to Basics</button>
              <button type="button" class="btn btn-amber" id="tr-next-3">Continue to Assessment &amp; GI →</button>
            </div>
          </div>
        `;
      } else if (wizardStep === 3) {
        stepBody = `
          <form id="tr-step3-form" class="flex-col gap-3">
            <label style="display:flex;align-items:center;gap:10px;padding:14px;border:1px solid var(--border-subtle);border-radius:12px;background:rgba(16,13,31,0.85);cursor:pointer;">
              <input type="checkbox" id="tr-req-assess" ${draft.requireAssessment ? 'checked' : ''} />
              <div>
                <div style="font-weight:700;">Require Practical Loom / Craft Project &amp; GI Quiz</div>
                <div style="font-size:0.8rem;color:var(--text-muted);">Graduates earn an authenticated Heritage Craft Skill Certificate.</div>
              </div>
            </label>

            <div class="form-group">
              <label class="form-label" for="tr-gi-focus">GI CRAFT FOCUS TAG</label>
              <input id="tr-gi-focus" class="input" required value="${KS.esc(draft.giTagFocus)}" />
            </div>

            <div class="flex justify-between gap-2 mt-2">
              <button type="button" class="btn btn-ghost" id="tr-back-2">← Back to Curriculum</button>
              <button type="submit" class="btn btn-amber">Review &amp; Publish →</button>
            </div>
          </form>
        `;
      } else {
        stepBody = `
          <div class="flex-col gap-3">
            <div style="border:1px solid rgba(147,51,234,0.45);border-radius:16px;padding:18px;background:rgba(16,13,31,0.9);">
              <span class="badge badge-amber mb-2">COURSE PREVIEW SUMMARY</span>
              <h3 style="margin:6px 0 6px;">${KS.esc(draft.title)}</h3>
              <div style="font-size:0.82rem;color:var(--text-muted);margin-bottom:10px;">
                ${KS.esc(draft.category)} • ${KS.esc(draft.language)} • ${KS.esc(draft.level)} • ${draft.duration} Hours
              </div>
              <p style="font-size:0.88rem;color:var(--text-secondary);margin:0 0 10px;">${KS.esc(draft.description)}</p>
              <div style="font-size:0.82rem;"><strong>GI Craft Focus:</strong> <span class="text-amber">${KS.esc(draft.giTagFocus)}</span> • <strong>Assessment:</strong> ${draft.requireAssessment ? 'Required' : 'Optional'}</div>
              <div style="font-size:0.82rem;margin-top:6px;"><strong>Modules:</strong> ${draft.modules.length} • <strong>Learning Outcomes:</strong> ${draft.outcomes.length}</div>
            </div>
            <div class="flex justify-between gap-2">
              <button type="button" class="btn btn-ghost" id="tr-back-3">← Back</button>
              <button type="button" class="btn btn-emerald" id="tr-publish-course">Publish to Syllabus Catalog</button>
            </div>
          </div>
        `;
      }

      panelHtml = `
        <div class="card">
          <div class="mb-3">
            <span class="badge badge-purple">MULTI-STEP COURSE BUILDER WIZARD</span>
            <h2 style="margin:8px 0 4px;">Register New Heritage Craft Course</h2>
          </div>
          <div class="stepper-row mb-4">
            ${stepsMeta.map((s) => `
              <span class="step-chip ${s.num < wizardStep ? 'done' : s.num === wizardStep ? 'active' : ''}">${s.label}</span>
            `).join('')}
          </div>
          ${stepBody}
        </div>
      `;
    } else if (activeTab === 'catalog') {
      panelHtml = `
        <div class="card">
          <div class="flex items-center justify-between flex-wrap gap-2 mb-4">
            <div>
              <h2 style="margin:0;">Syllabus Catalog</h2>
              <p class="text-muted" style="margin:2px 0 0;font-size:0.84rem;">Published GI vetting &amp; craft digitization courses available to Indian artisans.</p>
            </div>
            <span class="badge badge-amber">${myCourses.length} Courses Published</span>
          </div>

          <div class="cards-grid-2">
            ${myCourses.map((c) => `
              <div style="border:1px solid var(--border-subtle);border-radius:16px;padding:16px;background:rgba(16,13,31,0.85);display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
                <div>
                  <div class="flex items-center justify-between gap-2 mb-2">
                    <span class="badge badge-purple">${KS.esc(c.category)}</span>
                    <span class="badge badge-emerald">${c.enrolled} Enrolled</span>
                  </div>
                  <h3 style="margin:0 0 6px;font-size:1.05rem;">${KS.esc(c.title)}</h3>
                  <div style="font-size:0.78rem;color:var(--amber-bright);margin-bottom:8px;">${KS.esc(c.language)} • ${KS.esc(c.level)} • ${c.duration} Hours</div>
                  <p style="margin:0;font-size:0.84rem;color:var(--text-secondary);">${KS.esc(c.description)}</p>
                </div>
                <button type="button" class="btn btn-ghost btn-sm" data-preview-course="${c.id}">Preview Syllabus →</button>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    } else if (activeTab === 'workshops') {
      panelHtml = `
        <div class="cards-grid-2">
          <div class="card">
            <h2 style="margin:0 0 4px;">BROADCAST MASTERCLASS WEBINAR</h2>
            <p class="text-muted" style="margin:0 0 16px;font-size:0.84rem;">Schedule live regional workshops with instant masterclass room links.</p>
            <form id="tr-workshop-form" class="flex-col gap-3">
              <div class="form-group">
                <label class="form-label" for="wk-title">WEBINAR TITLE</label>
                <input id="wk-title" class="input" required placeholder="e.g., Natural Indigo Vat Fermentation Workshop" />
              </div>
              <div class="cards-grid-2">
                <div class="form-group">
                  <label class="form-label" for="wk-date">SCHEDULED DATE</label>
                  <input id="wk-date" class="input" type="date" required value="2026-12-26" />
                </div>
                <div class="form-group">
                  <label class="form-label" for="wk-time">SCHEDULED TIME</label>
                  <input id="wk-time" class="input" required value="03:30 PM IST" />
                </div>
              </div>
              <button type="submit" class="btn btn-amber">Schedule &amp; Publish Masterclass Link</button>
            </form>
          </div>

          <div class="card">
            <h3 style="margin:0 0 14px;">SCHEDULED WEBINARS</h3>
            <div class="flex-col gap-3">
              ${myWorkshops.map((w) => `
                <div style="border:1px solid var(--border-subtle);border-radius:14px;padding:14px;background:rgba(16,13,31,0.85);">
                  <div class="flex items-center justify-between gap-2 mb-1">
                    <strong>${KS.esc(w.title)}</strong>
                    <span class="badge badge-emerald">${KS.esc(w.status)}</span>
                  </div>
                  <div style="font-size:0.8rem;color:var(--text-muted);margin-bottom:10px;">${KS.esc(w.date)} • ${KS.esc(w.time)}</div>
                  <div class="flex gap-2">
                    <button type="button" class="btn btn-primary btn-sm" data-join-wk="${KS.esc(w.link)}">Join Live Room</button>
                    <button type="button" class="btn btn-ghost btn-sm" data-copy-wk="${KS.esc(w.link)}">Copy Link</button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;
    } else if (activeTab === 'certificates') {
      const artisans = state.users.filter((u) => u.roleId === 1);
      panelHtml = `
        <div class="cards-grid-2">
          <div class="card">
            <h2 style="margin:0 0 4px;">Issue Verifiable Skill Certificate</h2>
            <p class="text-muted" style="margin:0 0 16px;font-size:0.84rem;">Mint a cryptographically traceable Heritage Craft Skill Certificate.</p>
            <form id="tr-cert-form" class="flex-col gap-3">
              <div class="form-group">
                <label class="form-label" for="cert-art">TRAINED ARTISAN</label>
                <select id="cert-art" class="select">
                  ${artisans.map((a) => `<option value="${KS.esc(a.name)}">${KS.esc(a.name)} (${KS.esc(a.location)})</option>`).join('')}
                  <option value="Gauri Devi">Gauri Devi (Madhubani, Bihar)</option>
                  <option value="Mohan Lal Gehlot">Mohan Lal Gehlot (Jaipur, Rajasthan)</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="cert-course">COMPLETED COURSE</label>
                <select id="cert-course" class="select">
                  ${myCourses.map((c) => `<option value="${KS.esc(c.title)}">${KS.esc(c.title)}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="cert-grade">ASSESSMENT GRADE</label>
                <input id="cert-grade" class="input" required value="Distinction (98%)" />
              </div>
              <button type="submit" class="btn btn-amber">Issue Heritage Craft Certificate →</button>
            </form>
          </div>

          <div class="card">
            <h3 style="margin:0 0 14px;">Issued Certificates (${myCertificates.length})</h3>
            <div class="flex-col gap-3">
              ${myCertificates.map((cert) => `
                <div style="border:1px solid rgba(245,158,11,0.4);border-radius:14px;padding:14px;background:rgba(16,13,31,0.85);">
                  <div class="flex items-center justify-between gap-2 mb-1">
                    <span class="font-mono badge badge-amber">${KS.esc(cert.id)}</span>
                    <span class="badge badge-emerald">${KS.esc(cert.grade)}</span>
                  </div>
                  <div style="font-weight:800;margin-top:6px;">${KS.esc(cert.artisanName)}</div>
                  <div style="font-size:0.82rem;color:var(--text-secondary);margin:3px 0 8px;">${KS.esc(cert.courseTitle)}</div>
                  <button type="button" class="btn btn-ghost btn-sm" data-view-cert="${cert.id}">Inspect Certificate</button>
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

  KS.bindTrainerEvents = function (state) {
    KS.bindProfileEvents(state);
    const addOutcome = document.getElementById('tr-add-outcome');
    if (addOutcome) {
      addOutcome.onclick = () => {
        draft.outcomes.push('Document GI cluster raw material lineage');
        KS.store.update(() => {});
      };
    }

    document.querySelectorAll('[data-rm-outcome]').forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.getAttribute('data-rm-outcome'));
        draft.outcomes.splice(idx, 1);
        KS.store.update(() => {});
      };
    });

    const s1 = document.getElementById('tr-step1-form');
    if (s1) {
      s1.onsubmit = (e) => {
        e.preventDefault();
        draft.title = document.getElementById('tr-title').value.trim();
        draft.category = document.getElementById('tr-cat').value;
        draft.language = document.getElementById('tr-lang').value.trim();
        draft.level = document.getElementById('tr-level').value;
        draft.duration = Number(document.getElementById('tr-dur').value);
        draft.description = document.getElementById('tr-desc').value.trim();
        draft.prerequisites = document.getElementById('tr-pre').value.trim();
        draft.outcomes = Array.from(document.querySelectorAll('.tr-outcome-input')).map((el) => el.value.trim()).filter(Boolean);
        wizardStep = 2;
        KS.store.update(() => {});
      };
    }

    function syncStep2Inputs() {
      document.querySelectorAll('.tr-mod-title').forEach((el) => {
        const m = Number(el.getAttribute('data-midx'));
        if (draft.modules[m]) draft.modules[m].title = el.value;
      });
      document.querySelectorAll('.tr-les-title').forEach((el) => {
        const m = Number(el.getAttribute('data-midx'));
        const l = Number(el.getAttribute('data-lidx'));
        if (draft.modules[m] && draft.modules[m].lessons[l]) draft.modules[m].lessons[l].title = el.value;
      });
      document.querySelectorAll('.tr-les-dur').forEach((el) => {
        const m = Number(el.getAttribute('data-midx'));
        const l = Number(el.getAttribute('data-lidx'));
        if (draft.modules[m] && draft.modules[m].lessons[l]) draft.modules[m].lessons[l].duration = el.value;
      });
      document.querySelectorAll('.tr-les-type').forEach((el) => {
        const m = Number(el.getAttribute('data-midx'));
        const l = Number(el.getAttribute('data-lidx'));
        if (draft.modules[m] && draft.modules[m].lessons[l]) draft.modules[m].lessons[l].type = el.value;
      });
    }

    const addMod = document.getElementById('tr-add-module');
    if (addMod) {
      addMod.onclick = () => {
        syncStep2Inputs();
        draft.modules.push({
          title: `Module ${draft.modules.length + 1}: GI Compliance & Finish`,
          lessons: [{ title: 'Quality Audit Walkthrough', duration: '30m', type: 'PDF' }]
        });
        KS.store.update(() => {});
      };
    }

    document.querySelectorAll('[data-add-lesson]').forEach((btn) => {
      btn.onclick = () => {
        syncStep2Inputs();
        const mIdx = Number(btn.getAttribute('data-add-lesson'));
        draft.modules[mIdx].lessons.push({ title: 'Practical Loom Demonstration', duration: '40m', type: 'Video' });
        KS.store.update(() => {});
      };
    });

    const back1 = document.getElementById('tr-back-1');
    if (back1) back1.onclick = () => { syncStep2Inputs(); wizardStep = 1; KS.store.update(() => {}); };
    const next3 = document.getElementById('tr-next-3');
    if (next3) next3.onclick = () => { syncStep2Inputs(); wizardStep = 3; KS.store.update(() => {}); };

    const back2 = document.getElementById('tr-back-2');
    if (back2) back2.onclick = () => { wizardStep = 2; KS.store.update(() => {}); };

    const s3 = document.getElementById('tr-step3-form');
    if (s3) {
      s3.onsubmit = (e) => {
        e.preventDefault();
        draft.requireAssessment = document.getElementById('tr-req-assess').checked;
        draft.giTagFocus = document.getElementById('tr-gi-focus').value.trim();
        wizardStep = 4;
        KS.store.update(() => {});
      };
    }

    const back3 = document.getElementById('tr-back-3');
    if (back3) back3.onclick = () => { wizardStep = 3; KS.store.update(() => {}); };

    const pubBtn = document.getElementById('tr-publish-course');
    if (pubBtn) {
      pubBtn.onclick = () => {
        KS.store.update((s) => {
          s.courses.unshift({
            id: 'CRS-' + Math.floor(105 + Math.random() * 890),
            trainerId: state.currentUser.activeId,
            trainerName: state.currentUser.name,
            ...JSON.parse(JSON.stringify(draft)),
            enrolled: 1
          });
        });
        wizardStep = 1;
        KS.store.setActiveTab(4, 'catalog');
        KS.toast(`Published "${draft.title}" to Syllabus Catalog!`, 'success');
      };
    }

    document.querySelectorAll('[data-preview-course]').forEach((btn) => {
      btn.onclick = () => {
        const c = state.courses.find((x) => x.id === btn.getAttribute('data-preview-course'));
        if (!c) return;
        KS.openModal(`
          <div class="modal-header">
            <div>
              <span class="badge badge-purple">${KS.esc(c.category)}</span>
              <h2 style="margin:6px 0 0;font-size:1.3rem;">${KS.esc(c.title)}</h2>
            </div>
            <button class="btn btn-ghost btn-sm" id="cp-close">Close</button>
          </div>
          <p style="font-size:0.88rem;color:var(--text-secondary);">${KS.esc(c.description)}</p>
          <div class="form-label mb-1">LEARNING OUTCOMES</div>
          <ul style="margin:0 0 14px;padding-left:20px;font-size:0.86rem;color:var(--text-secondary);">
            ${c.outcomes.map((o) => `<li>${KS.esc(o)}</li>`).join('')}
          </ul>
          <div class="form-label mb-2">CURRICULUM MODULES</div>
          <div class="flex-col gap-2">
            ${c.modules.map((m) => `
              <div style="border:1px solid var(--border-subtle);border-radius:12px;padding:12px;background:rgba(16,13,31,0.85);">
                <strong>${KS.esc(m.title)}</strong>
                <div style="font-size:0.8rem;color:var(--text-muted);margin-top:4px;">
                  ${m.lessons.map((l) => `• ${KS.esc(l.title)} (${KS.esc(l.duration)} — ${KS.esc(l.type)})`).join('<br/>')}
                </div>
              </div>
            `).join('')}
          </div>
        `);
        document.getElementById('cp-close').onclick = KS.closeModal;
      };
    });

    const wkForm = document.getElementById('tr-workshop-form');
    if (wkForm) {
      wkForm.onsubmit = (e) => {
        e.preventDefault();
        const title = document.getElementById('wk-title').value.trim();
        const date = document.getElementById('wk-date').value;
        const time = document.getElementById('wk-time').value.trim();
        const idNum = Math.floor(210 + Math.random() * 780);
        KS.store.update((s) => {
          s.workshops.unshift({
            id: 'WKS-' + idNum,
            trainerId: state.currentUser.activeId,
            trainerName: state.currentUser.name,
            title,
            date,
            time,
            status: 'Scheduled',
            link: `https://meet.kalasetu.in/masterclass-${idNum}`
          });
        });
        KS.toast(`Scheduled masterclass "${title}".`, 'success');
      };
    }

    document.querySelectorAll('[data-join-wk]').forEach((btn) => {
      btn.onclick = () => KS.toast(`Connecting to live masterclass room: ${btn.getAttribute('data-join-wk')}`, 'info');
    });

    document.querySelectorAll('[data-copy-wk]').forEach((btn) => {
      btn.onclick = () => {
        const link = btn.getAttribute('data-copy-wk');
        if (navigator.clipboard) navigator.clipboard.writeText(link).catch(() => {});
        KS.toast(`Copied webinar link: ${link}`, 'success');
      };
    });

    const certForm = document.getElementById('tr-cert-form');
    if (certForm) {
      certForm.onsubmit = (e) => {
        e.preventDefault();
        const artisanName = document.getElementById('cert-art').value;
        const courseTitle = document.getElementById('cert-course').value;
        const grade = document.getElementById('cert-grade').value.trim();
        const certId = 'KS-CERT-2026-' + Math.floor(100 + Math.random() * 899);
        KS.store.update((s) => {
          s.certificates.unshift({
            id: certId,
            artisanName,
            courseTitle,
            issuedBy: state.currentUser.name,
            date: new Date().toISOString().slice(0, 10),
            grade
          });
        });
        KS.toast(`Issued verifiable certificate ${certId} to ${artisanName}.`, 'success');
      };
    }

    document.querySelectorAll('[data-view-cert]').forEach((btn) => {
      btn.onclick = () => {
        const cert = state.certificates.find((x) => x.id === btn.getAttribute('data-view-cert'));
        if (!cert) return;
        KS.openModal(`
          <div class="modal-header">
            <span class="badge badge-amber">VERIFIABLE HERITAGE SKILL CERTIFICATE</span>
            <button class="btn btn-ghost btn-sm" id="vc-close">Close</button>
          </div>
          <div style="border:2px solid var(--amber);border-radius:18px;padding:24px;text-align:center;background:radial-gradient(circle at top, rgba(147,51,234,0.22), rgba(16,13,31,0.95));">
            <div class="flex justify-center mb-2 text-amber">${KS.icons.award()}</div>
            <div class="font-mono text-amber" style="font-size:0.85rem;font-weight:700;">${KS.esc(cert.id)}</div>
            <h2 style="margin:10px 0 4px;">${KS.esc(cert.artisanName)}</h2>
            <p class="text-secondary" style="margin:0 0 12px;font-size:0.9rem;">has successfully mastered the certified curriculum</p>
            <h3 class="text-purple" style="margin:0 0 14px;">${KS.esc(cert.courseTitle)}</h3>
            <div class="flex justify-center gap-3 flex-wrap">
              <span class="badge badge-emerald">${KS.esc(cert.grade)}</span>
              <span class="badge badge-purple">Issued by ${KS.esc(cert.issuedBy)}</span>
            </div>
            <div style="margin-top:14px;font-size:0.78rem;color:var(--text-muted);">Issued Date: ${KS.esc(cert.date)} • KalaSetu Sovereign Guild Registry</div>
          </div>
        `, { size: 'sm' });
        document.getElementById('vc-close').onclick = KS.closeModal;
      };
    });
  };
})(window);

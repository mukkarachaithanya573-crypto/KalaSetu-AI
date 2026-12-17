(function (global) {
  const KS = (global.KalaSetu = global.KalaSetu || {});

  let kpisAnimated = false;
  let passwordVisible = false;
  let scrollRigBound = false;

  KS.renderGatekeeper = function (state) {
    const authMode = state.landing.authMode || 'signin';
    const authRoleId = Number(state.landing.authRoleId || 1);
    const selectedRoleDef = KS.ROLE_DEFS.find((r) => r.roleId === authRoleId) || KS.ROLE_DEFS[0];

    return `
      <main class="container gatekeeper-entry-shell">
        <div class="gatekeeper-entry-header">
          <div class="flex items-center justify-center gap-2 flex-wrap mb-2">
            <span class="badge badge-purple">DECENTRALIZED SOVEREIGN CRAFT TRUST PROTOCOL</span>
            <span class="badge badge-amber">कला से तु</span>
          </div>
          <p class="text-muted" style="margin:0;font-size:0.88rem;">
            Authenticate through KalaSetu Gatekeeper to enter the 3D Heritage Hub, Guild Sandboxes &amp; Living History Archive.
          </p>
        </div>

        <section id="gatekeeper-auth" class="w-full">
          <div class="card gatekeeper-wrap">
            <div class="flex items-center gap-3 mb-3">
              <div class="brand-badge">${KS.icons.lock()}</div>
              <div>
                <h1 style="margin:0;font-size:1.35rem;letter-spacing:0.04em;">KALASETU GATEKEEPER</h1>
                <p style="margin:2px 0 0;font-size:0.85rem;color:var(--text-muted);">Secure decentralized authentication portal for all 7 guild roles.</p>
              </div>
            </div>

            <div class="tab-switch mb-4">
              <button type="button" class="tab-switch-btn ${authMode === 'signin' ? 'active' : ''}" data-auth-mode="signin">SIGN IN</button>
              <button type="button" class="tab-switch-btn ${authMode === 'signup' ? 'active' : ''}" data-auth-mode="signup">CREATE ACCOUNT</button>
            </div>

            <form id="gatekeeper-form" class="flex-col gap-3">
              <div class="form-group">
                <label class="form-label" for="gk-role-select">SELECT YOUR ACTIVE GUILD ROLE</label>
                <select id="gk-role-select" class="select">
                  ${KS.ROLE_DEFS.map((r) => `
                    <option value="${r.roleId}" ${r.roleId === authRoleId ? 'selected' : ''}>${KS.esc(r.roleLabel)}</option>
                  `).join('')}
                </select>
              </div>

              ${authMode === 'signup' ? `
                <div class="cards-grid-2">
                  <div class="form-group">
                    <label class="form-label" for="gk-name">FULL NAME / GUILD NAME</label>
                    <input id="gk-name" class="input" type="text" required placeholder="e.g., Meenakshi Weavers Guild" />
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="gk-location">CITY &amp; STATE</label>
                    <input id="gk-location" class="input" type="text" required placeholder="e.g., Varanasi, Uttar Pradesh" />
                  </div>
                </div>
              ` : ''}

              <div class="form-group">
                <label class="form-label" for="gk-email">EMAIL ADDRESS</label>
                <input id="gk-email" class="input" type="email" required value="${authMode === 'signin' ? KS.esc(selectedRoleDef.email) : ''}" placeholder="guild-member@kalasetu.in" />
              </div>

              <div class="form-group">
                <div class="flex items-center justify-between">
                  <label class="form-label" for="gk-password">SECURITY PASSWORD</label>
                  <button type="button" id="gk-forgot-btn" style="background:none;border:none;font-size:0.78rem;color:var(--amber-bright);padding:0;">Forgot Password?</button>
                </div>
                <div class="input-with-icon">
                  <input id="gk-password" class="input" type="${passwordVisible ? 'text' : 'password'}" required value="${authMode === 'signin' ? 'password123' : ''}" placeholder="Enter security passphrase" />
                  <button type="button" class="input-eye-btn" id="gk-eye-btn" aria-label="Toggle password visibility">
                    ${passwordVisible ? KS.icons.eyeOff() : KS.icons.eye()}
                  </button>
                </div>
              </div>

              <div class="flex items-center justify-between flex-wrap gap-2">
                <label class="flex items-center gap-2" style="font-size:0.84rem;color:var(--text-secondary);cursor:pointer;">
                  <input type="checkbox" id="gk-keep-auth" ${state.keepAuthenticated ? 'checked' : ''} />
                  <span>Keep me authenticated</span>
                </label>
                <span class="badge ${KS.firebase && KS.firebase.ready ? 'badge-emerald' : 'badge-amber'}">${KS.firebase && KS.firebase.ready ? 'Firebase Auth &amp; DB Live' : 'Demo Auth Mode'}</span>
              </div>

              <button type="submit" class="btn btn-white w-full mt-2" style="padding:13px 18px;font-size:0.95rem;">
                → UNLOCK &amp; ENTER KALASETU WEBSITE
              </button>
            </form>
          </div>
        </section>
      </main>
    `;
  };

  KS.renderLanding = function (state) {
    const selectedState = state.landing.selectedState || 'Andhra Pradesh';
    const region = KS.REGIONS[selectedState] || KS.REGIONS['Andhra Pradesh'];
    const museumCat = state.landing.museumCategory || 'ALL';
    const activeRoleId = Number(state.activeRole || state.landing.authRoleId || 1);
    const activeRoleDef = KS.ROLE_DEFS.find((r) => r.roleId === activeRoleId) || KS.ROLE_DEFS[0];

    const museumFiltered = KS.MUSEUM_CRAFTS.filter((c) => museumCat === 'ALL' || c.category === museumCat);
    const stateOptions = ['Andhra Pradesh', 'Telangana', 'Uttar Pradesh', 'Rajasthan', 'Bihar', 'Karnataka', 'Odisha'];
    const categories = ['ALL', 'TEXTILES', 'POTTERY', 'TOYS', 'PAINTINGS', 'MISCELLANEOUS'];
    const activeArtifact = KS.artifact3d ? KS.artifact3d.getActiveKey() : 'vase';
    const artifactMeta = KS.artifact3d ? KS.artifact3d.getMeta() : { label: 'Jaipur Blue Pottery Vase', tag: 'GI-RJ-144 • QUARTZ GLAZE' };

    return `
      <main class="container depth-stage-wrapper">
        <!-- Central Hub Depth Plane -->
        <div class="central-hub-depth" id="central-hub-depth">
          <!-- Floating Cursor-Reactive 3D Artifact Hero -->
          <section class="hero-3d-section" id="central-hub">
            <div class="hero-3d-grid">
              <div>
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="badge badge-purple">DECENTRALIZED SOVEREIGN CRAFT TRUST PROTOCOL</span>
                  <span class="badge badge-amber">कला से तु</span>
                </div>
                <h1 class="hero-headline">
                  INDIA'S FIRST AI-POWERED <span class="brand-ai-gradient">HERITAGE CRAFT</span> MARKETPLACE
                </h1>
                <p style="font-size:1.01rem;color:var(--text-secondary);max-width:580px;">
                  Connecting 7 Crore traditional craftsmen with digital catalogs, authentic GI-certified proof pipelines, raw material pricing safeguards, and direct escrow rewards.
                </p>
                <div class="flex gap-3 flex-wrap mt-4">
                  <button type="button" class="btn btn-white" id="open-my-dashboard-btn">🚀 Open My ${KS.esc(activeRoleDef.shortRole)} Dashboard →</button>
                  <a href="#connected-network" class="btn btn-primary">🔗 Connected Heritage Network</a>
                  <button type="button" class="btn btn-ghost" id="dive-to-archive-btn">Dive into Living History Archive ↓</button>
                </div>
              </div>

              <!-- 3D Cursor-Reactive Artifact Viewport -->
              <div class="artifact-stage" id="artifact-stage" aria-label="Interactive 3D Indian Heritage Artifact">
                <div class="artifact-ring-aura outer"></div>
                <div class="artifact-ring-aura"></div>

                <div class="artifact-hud-top">
                  <span class="badge badge-emerald" id="artifact-tag-badge">${KS.esc(artifactMeta.tag)}</span>
                  <span style="font-size:0.72rem;color:var(--text-muted);font-family:var(--font-mono);">Move cursor or drag to orbit</span>
                </div>

                <canvas id="hero-3d-canvas" class="artifact-canvas"></canvas>

                <div class="artifact-switcher">
                  <button type="button" class="filter-pill amber ${activeArtifact === 'vase' ? 'active' : ''}" data-artifact-key="vase">Jaipur Blue Pottery</button>
                  <button type="button" class="filter-pill amber ${activeArtifact === 'loom' ? 'active' : ''}" data-artifact-key="loom">Banarasi Gold-Zari</button>
                  <button type="button" class="filter-pill amber ${activeArtifact === 'figurine' ? 'active' : ''}" data-artifact-key="figurine">Kondapalli Figurine</button>
                </div>
              </div>
            </div>

            <!-- Live Animated Platform Metrics Strip -->
            <div class="kpi-4-strip">
              <div class="kpi-tile">
                <div class="kpi-value" data-kpi-target="7215" data-kpi-suffix="+">7,215+</div>
                <div class="kpi-label">GI-CERTIFIED ARTISANS</div>
              </div>
              <div class="kpi-tile">
                <div class="kpi-value" data-kpi-target="440" data-kpi-suffix="+">440+</div>
                <div class="kpi-label">PROTECTED CRAFTS</div>
              </div>
              <div class="kpi-tile">
                <div class="kpi-value" data-kpi-target="98.4" data-kpi-decimals="1" data-kpi-suffix="%">98.4%</div>
                <div class="kpi-label">DISPUTE VETTING RATE</div>
              </div>
              <div class="kpi-tile">
                <div class="kpi-value" data-kpi-target="1.2" data-kpi-decimals="1" data-kpi-suffix="M+">1.2M+</div>
                <div class="kpi-label">MONTHLY WEAVE TRADES</div>
              </div>
            </div>
          </section>

          <!-- C. Personal Portal & Connected Heritage Value Chain -->
        <section class="section-block" id="connected-network">
          <div class="flex items-end justify-between flex-wrap gap-2 mb-3">
            <div>
              <span class="badge badge-amber">CONNECTED SOVEREIGN NETWORK</span>
              <h2 style="margin:8px 0 4px;font-size:1.65rem;">YOUR PERSONAL PORTAL &amp; LIVE VALUE CHAIN</h2>
              <p class="text-muted" style="margin:0;">Scoped strictly to your authenticated identity while keeping every cross-member link live in real time.</p>
            </div>
          </div>

          <div class="card mb-4" style="border-color:rgba(245,158,11,0.45);">
            <div class="flex items-center justify-between flex-wrap gap-3">
              <div>
                <div class="flex items-center gap-2 flex-wrap mb-1">
                  <span class="badge badge-${activeRoleDef.accent}">${KS.esc(activeRoleDef.shortRole)}</span>
                  <span class="font-mono badge badge-slate">${KS.esc((state.currentUser && state.currentUser.activeId) || activeRoleDef.activeId)}</span>
                </div>
                <h3 style="margin:6px 0 2px;font-size:1.25rem;color:#fff;">${KS.esc((state.currentUser && state.currentUser.name) || activeRoleDef.persona)}</h3>
                <div style="font-size:0.86rem;color:var(--text-secondary);">📍 ${KS.esc((state.currentUser && state.currentUser.location) || activeRoleDef.location)} • ${KS.esc((state.currentUser && state.currentUser.email) || activeRoleDef.email)}</div>
              </div>
              <div class="flex gap-2 flex-wrap">
                <button type="button" class="btn btn-amber" id="open-personal-profile-btn">👤 My Profile &amp; Edit</button>
                <button type="button" class="btn btn-white" id="open-personal-ws-btn">Open My Dashboard →</button>
              </div>
            </div>
          </div>

          <div class="card">
            <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
              <div class="flex items-center gap-2">
                <span class="text-amber">${KS.icons && KS.icons.link ? KS.icons.link() : '🔗'}</span>
                <h3 style="margin:0;font-size:1.1rem;">Connected Heritage Value Chain</h3>
              </div>
              <span class="badge badge-emerald">All Guild Links Live Synced</span>
            </div>
            <div class="cards-grid-3">
              <div class="gi-node-card" style="flex-direction:column;align-items:flex-start;">
                <div class="badge badge-emerald">1. Raw Material Supply → Artisan</div>
                <div style="font-weight:700;font-size:0.92rem;margin-top:4px;">${state.materials.length} Verified Lots • ${state.materialOrders.length} Active Orders</div>
                <div style="font-size:0.78rem;color:var(--text-muted);">Supplier lots &amp; dispatches sync directly with Artisan looms.</div>
              </div>
              <div class="gi-node-card" style="flex-direction:column;align-items:flex-start;">
                <div class="badge badge-purple">2. Artisan → Govt GI Lab → Buyer</div>
                <div style="font-weight:700;font-size:0.92rem;margin-top:4px;">${state.products.filter((p) => p.status === 'Pending Audit').length} Lab Audits • ${state.products.filter((p) => p.status === 'Approved').length} Certified Crafts</div>
                <div style="font-size:0.78rem;color:var(--text-muted);">GI Verifier seals unlock crafts directly in Buyer Catalog &amp; Escrow.</div>
              </div>
              <div class="gi-node-card" style="flex-direction:column;align-items:flex-start;">
                <div class="badge badge-amber">3. Trainer • Ombudsman • Admin</div>
                <div style="font-weight:700;font-size:0.92rem;margin-top:4px;">${state.courses.length} Courses • ${state.disputes.length} Escrow Cases</div>
                <div style="font-size:0.78rem;color:var(--text-muted);">Skills, arbitration rulings &amp; global bulletins stay synced across members.</div>
              </div>
            </div>
          </div>
        </section>
        </div>

        <!-- Scroll-Driven Camera Depth Portal Corridor -->
        <div class="depth-portal-corridor" id="depth-portal-corridor">
          <div class="depth-tunnel-rings"></div>
          <div class="depth-tunnel-rings inner"></div>
          <div class="depth-hud-pill" id="depth-hud-readout">
            <span>CAM DEPTH: 0.0m</span>
            <span>•</span>
            <span>CENTRAL HUB → LIVING HISTORY ARCHIVE</span>
          </div>
          <h3 style="margin:12px 0 4px;font-size:1.15rem;position:relative;z-index:2;">Entering Sovereign Heritage Vault</h3>
          <p class="text-muted" style="margin:0;font-size:0.82rem;position:relative;z-index:2;">Scroll-driven Z-depth camera transition from live guild sandboxes into archival GI craft lineages.</p>
        </div>

        <!-- E. Living History Archive (Heritage Museum) -->
        <section class="section-block archive-depth-stage" id="living-history-archive">
          <div>
            <span class="badge badge-purple">LIVING HISTORY ARCHIVE</span>
            <h2 style="margin:8px 0 6px;font-size:1.75rem;">EXPLORE INDIA'S LIVING HERITAGE</h2>
            <p class="text-muted" style="margin:0;">Interactive sovereign registry mapping regional GI craft clusters, historical mythos, and multi-stage artisanal lineages.</p>
          </div>

          <div class="museum-grid">
            <!-- Left: Interactive India SVG Craft Map -->
            <div class="india-map-box">
              <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
                <div>
                  <div style="font-size:0.72rem;color:var(--amber-bright);font-weight:700;letter-spacing:0.06em;">INTERACTIVE INDIA CRAFT MAP</div>
                  <div style="font-weight:800;font-size:1rem;">Active Registry: <span class="text-amber">${KS.esc(region.name)}</span></div>
                </div>
                <div class="flex items-center gap-3" style="font-size:0.75rem;color:var(--text-secondary);">
                  <span class="flex items-center gap-1"><span style="width:9px;height:9px;border-radius:99px;background:var(--amber);display:inline-block;"></span> Certified Source</span>
                  <span class="flex items-center gap-1"><span style="width:9px;height:9px;border-radius:99px;background:var(--purple-bright);display:inline-block;"></span> Active Loom</span>
                </div>
              </div>

              <svg class="india-svg" viewBox="0 0 460 460" xmlns="http://www.w3.org/2000/svg" aria-label="Interactive India Heritage Craft Map">
                <!-- Stylized India base silhouette -->
                <path d="M168,26 L216,32 L238,62 L288,88 L345,126 L388,124 L416,154 L394,186 L345,180 L328,205 L302,248 L254,302 L222,366 L194,432 L166,408 L142,338 L112,262 L74,218 L66,178 L108,144 L132,96 Z"
                  fill="rgba(21,18,38,0.85)" stroke="#3c3168" stroke-width="2" />

                <!-- Rajasthan -->
                <polygon class="state-poly ${selectedState === 'Rajasthan' ? 'active' : ''}" data-map-state="Rajasthan"
                  points="86,158 148,122 176,162 154,208 92,202" />
                <text x="128" y="172" fill="#f8fafc" font-size="10" font-weight="700" text-anchor="middle" pointer-events="none">RJ</text>

                <!-- Uttar Pradesh -->
                <polygon class="state-poly ${selectedState === 'Uttar Pradesh' ? 'active' : ''}" data-map-state="Uttar Pradesh"
                  points="178,120 258,124 274,174 202,182 174,158" />
                <text x="224" y="156" fill="#f8fafc" font-size="10" font-weight="700" text-anchor="middle" pointer-events="none">UP</text>

                <!-- Bihar -->
                <polygon class="state-poly ${selectedState === 'Bihar' ? 'active' : ''}" data-map-state="Bihar"
                  points="272,148 326,148 324,188 270,186" />
                <text x="298" y="172" fill="#f8fafc" font-size="10" font-weight="700" text-anchor="middle" pointer-events="none">BR</text>

                <!-- Odisha -->
                <polygon class="state-poly ${selectedState === 'Odisha' ? 'active' : ''}" data-map-state="Odisha"
                  points="258,218 312,216 296,268 248,262" />
                <text x="278" y="246" fill="#f8fafc" font-size="10" font-weight="700" text-anchor="middle" pointer-events="none">OD</text>

                <!-- Telangana -->
                <polygon class="state-poly ${selectedState === 'Telangana' ? 'active' : ''}" data-map-state="Telangana"
                  points="182,256 238,256 234,302 184,296" />
                <text x="210" y="282" fill="#f8fafc" font-size="10" font-weight="700" text-anchor="middle" pointer-events="none">TS</text>

                <!-- Andhra Pradesh -->
                <polygon class="state-poly ${selectedState === 'Andhra Pradesh' ? 'active' : ''}" data-map-state="Andhra Pradesh"
                  points="186,304 252,272 246,342 192,366" />
                <text x="218" y="324" fill="#f8fafc" font-size="10" font-weight="700" text-anchor="middle" pointer-events="none">AP</text>

                <!-- Karnataka -->
                <polygon class="state-poly ${selectedState === 'Karnataka' ? 'active' : ''}" data-map-state="Karnataka"
                  points="142,292 184,296 186,368 152,374 134,332" />
                <text x="162" y="336" fill="#f8fafc" font-size="10" font-weight="700" text-anchor="middle" pointer-events="none">KA</text>

                <!-- Glowing Guild Nodes -->
                <circle cx="242" cy="158" r="5" fill="#fbbf24" pointer-events="none"/>
                <circle cx="122" cy="176" r="5" fill="#fbbf24" pointer-events="none"/>
                <circle cx="222" cy="332" r="5" fill="#9333ea" pointer-events="none"/>
                <circle cx="212" cy="280" r="4.5" fill="#9333ea" pointer-events="none"/>
              </svg>

              <div class="pill-row mt-3">
                ${stateOptions.map((st) => `
                  <button type="button" class="filter-pill amber ${selectedState === st ? 'active' : ''}" data-map-state="${KS.esc(st)}">${KS.esc(st)}</button>
                `).join('')}
              </div>
            </div>

            <!-- Right: Dynamic Region Showcase Card -->
            <div class="card flex-col justify-between gap-4">
              <div>
                <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
                  <span class="badge badge-emerald">🇮🇳 ${KS.esc(region.name)}</span>
                  <span class="badge badge-purple">${KS.esc(region.hub)}</span>
                </div>
                <h3 style="margin:0 0 10px;font-size:1.4rem;">${KS.esc(region.name)} Living Craft Registry</h3>
                <p style="color:var(--text-secondary);font-size:0.95rem;margin:0 0 18px;">${KS.esc(region.summary)}</p>

                <div style="background:rgba(16,13,31,0.85);border:1px solid var(--border-subtle);border-radius:14px;padding:15px;">
                  <div class="flex items-center justify-between gap-2 flex-wrap">
                    <div>
                      <div style="font-size:0.72rem;font-weight:700;color:var(--amber-bright);letter-spacing:0.06em;">FIELD ARCHIVE DOCUMENTARY</div>
                      <div style="font-weight:700;font-size:0.92rem;margin-top:2px;">Vedic Heritage Documentary (22-Minute field video available)</div>
                    </div>
                    <button type="button" class="btn btn-primary btn-sm" id="open-doc-modal-btn">
                      ${KS.icons.play()}
                      <span>Watch Preview</span>
                    </button>
                  </div>
                </div>
              </div>

              <div class="flex items-center justify-between flex-wrap gap-3" style="padding-top:14px;border-top:1px solid var(--border-subtle);">
                <div style="font-size:0.82rem;color:var(--text-muted);">GI-verified clusters synced live with Buyer Marketplace</div>
                <button type="button" class="btn btn-amber" id="view-live-catalog-btn">View Live Crafts Catalog →</button>
              </div>
            </div>
          </div>

          <!-- Traditional Craft Archive -->
          <div class="mt-4" style="padding-top:24px;">
            <div class="flex items-center justify-between flex-wrap gap-3 mb-3">
              <h3 style="margin:0;font-size:1.3rem;">Traditional Craft Archive</h3>
              <div class="pill-row">
                ${categories.map((cat) => `
                  <button type="button" class="filter-pill ${museumCat === cat ? 'active' : ''}" data-museum-cat="${cat}">${cat}</button>
                `).join('')}
              </div>
            </div>

            <div class="cards-grid-3">
              ${museumFiltered.map((craft) => `
                <article class="card card-hover flex-col justify-between gap-3">
                  <div>
                    <div class="craft-img-wrap mb-3">
                      <img src="${KS.craftImages[craft.imageKey]}" alt="${KS.esc(craft.title)}" loading="lazy" />
                      <div class="craft-img-overlay-top">
                        <span class="badge badge-amber">${KS.esc(craft.state)}</span>
                        <span class="badge badge-purple">${KS.esc(craft.duration)}</span>
                      </div>
                    </div>
                    <div style="font-size:0.75rem;color:var(--amber-bright);font-weight:700;margin-bottom:4px;">${KS.esc(craft.hub)} • ${KS.esc(craft.giCode)}</div>
                    <h4 style="margin:0 0 6px;font-size:1.08rem;color:#fff;">${KS.esc(craft.title)}</h4>
                    <p style="margin:0;font-size:0.85rem;color:var(--text-secondary);">${KS.esc(craft.excerpt)}</p>
                  </div>
                  <button type="button" class="btn btn-ghost w-full mt-2" data-inspect-craft="${craft.id}">Inspect Specs →</button>
                </article>
              `).join('')}
            </div>
          </div>
        </section>
      </main>
    `;
  };

  KS.openCraftSpecsModal = function (craftId) {
    const craft = KS.MUSEUM_CRAFTS.find((c) => c.id === craftId);
    if (!craft) return;

    KS.openModal(`
      <div class="modal-header">
        <div>
          <span class="badge badge-emerald">GI-REGISTRY: APPLICABLE (${KS.esc(craft.giCode)})</span>
          <h2 style="margin:8px 0 2px;font-size:1.45rem;">${KS.esc(craft.title)}</h2>
          <div style="font-size:0.82rem;color:var(--text-muted);">HISTORICAL ORIGIN: <strong class="text-amber">${KS.esc(craft.hub)}, ${KS.esc(craft.state)}</strong> • Standard Assembly Period: <strong>${KS.esc(craft.duration)}</strong></div>
        </div>
        <button class="btn btn-ghost btn-sm" id="modal-close-btn">Close Details</button>
      </div>

      <div class="craft-img-wrap mb-4" style="max-height:260px;">
        <img src="${KS.craftImages[craft.imageKey]}" alt="${KS.esc(craft.title)}" />
      </div>

      <div class="flex-col gap-3">
        <div>
          <h4 style="margin:0 0 4px;color:var(--amber-bright);">History &amp; Mythos</h4>
          <p style="margin:0;font-size:0.9rem;color:var(--text-secondary);">${KS.esc(craft.history)}</p>
        </div>
        <div>
          <h4 style="margin:0 0 4px;color:var(--amber-bright);">Cultural Significance</h4>
          <p style="margin:0;font-size:0.9rem;color:var(--text-secondary);">${KS.esc(craft.significance)}</p>
        </div>
        <div>
          <h4 style="margin:0 0 6px;color:var(--amber-bright);">Multi-Stage Manufacturing &amp; Dyeing Process</h4>
          <ol style="margin:0;padding-left:20px;color:var(--text-secondary);font-size:0.88rem;display:flex;flex-direction:column;gap:6px;">
            ${craft.process.map((step) => `<li>${KS.esc(step)}</li>`).join('')}
          </ol>
        </div>
        <div class="cards-grid-2">
          <div>
            <div class="form-label mb-2">TOOLS UTILIZED</div>
            <div class="pill-row">
              ${craft.tools.map((t) => `<span class="badge badge-purple">${KS.esc(t)}</span>`).join('')}
            </div>
          </div>
          <div>
            <div class="form-label mb-2">BASE RAW MATERIALS</div>
            <div class="pill-row">
              ${craft.materials.map((m) => `<span class="badge badge-amber">${KS.esc(m)}</span>`).join('')}
            </div>
          </div>
        </div>

        <blockquote style="margin:6px 0 0;padding:14px 16px;border-left:4px solid var(--amber);background:rgba(245,158,11,0.08);border-radius:0 12px 12px 0;">
          <p style="margin:0 0 6px;font-style:italic;color:#fff;">${KS.esc(craft.quote)}</p>
          <footer style="font-size:0.8rem;color:var(--amber-bright);font-weight:700;">— ${KS.esc(craft.artisanSource)}</footer>
        </blockquote>

        <div class="flex justify-between flex-wrap gap-2 mt-2" style="padding-top:12px;border-top:1px solid var(--border-subtle);">
          <button type="button" class="btn btn-amber" id="download-gi-doc-btn" data-craft-id="${craft.id}">Register GI Registry Document</button>
          <button type="button" class="btn btn-ghost" id="modal-close-btn-2">Close Details</button>
        </div>
      </div>
    `);

    document.getElementById('modal-close-btn').onclick = KS.closeModal;
    document.getElementById('modal-close-btn-2').onclick = KS.closeModal;
    document.getElementById('download-gi-doc-btn').onclick = () => {
      const docText = [
        'GOVERNMENT OF INDIA — KALASETU AI GI REGISTRY SUMMARY',
        '======================================================',
        `Craft Title: ${craft.title}`,
        `GI Code: ${craft.giCode}`,
        `Origin Hub: ${craft.hub}, ${craft.state}`,
        `Standard Assembly Period: ${craft.duration}`,
        `Tools Utilized: ${craft.tools.join(', ')}`,
        `Base Raw Materials: ${craft.materials.join(', ')}`,
        '',
        'Manufacturing Stages:',
        ...craft.process.map((s, i) => `  ${i + 1}. ${s}`),
        '',
        `Artisan Verification Quote: ${craft.quote} — ${craft.artisanSource}`
      ].join('\n');

      try {
        const blob = new Blob([docText], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${craft.giCode}-${craft.id}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } catch (e) {}

      KS.toast(`GI Registry Document (${craft.giCode}) generated & downloaded.`, 'success');
    };
  };

  KS.openDocumentaryModal = function (stateName) {
    const region = KS.REGIONS[stateName] || KS.REGIONS['Andhra Pradesh'];
    KS.openModal(`
      <div class="modal-header">
        <div>
          <span class="badge badge-purple">22-MINUTE FIELD DOCUMENTARY</span>
          <h2 style="margin:8px 0 0;font-size:1.3rem;">${KS.esc(region.documentaryTitle)}</h2>
        </div>
        <button class="btn btn-ghost btn-sm" id="doc-close-btn">Close</button>
      </div>
      <div style="border-radius:16px;overflow:hidden;border:1px solid var(--border-subtle);background:#090814;padding:24px;text-align:center;">
        <div class="flex justify-center mb-3">
          <div class="brand-badge lg">${KS.icons.play()}</div>
        </div>
        <h3 style="margin:0 0 6px;">${KS.esc(region.name)} Archival Field Reel</h3>
        <p class="text-muted" style="font-size:0.86rem;margin:0 0 18px;">Cluster Hub: ${KS.esc(region.hub)} • 4K Sovereign Oral History Archive</p>
        <div style="max-width:460px;margin:0 auto;text-align:left;background:var(--bg-card);border:1px solid var(--border-subtle);border-radius:12px;padding:14px;">
          <div class="form-label mb-2">DOCUMENTARY CHAPTERS</div>
          ${region.documentaryChapters.map((ch) => `<div style="padding:6px 0;font-size:0.84rem;border-bottom:1px solid rgba(46,38,80,0.5);">${KS.esc(ch)}</div>`).join('')}
        </div>
      </div>
    `);
    document.getElementById('doc-close-btn').onclick = KS.closeModal;
  };

  function updateScrollDepthCamera() {
    const hubEl = document.getElementById('central-hub-depth');
    const portalEl = document.getElementById('depth-portal-corridor');
    const archiveEl = document.getElementById('living-history-archive');
    const hudEl = document.getElementById('depth-hud-readout');
    if (!hubEl || !portalEl || !archiveEl) return;

    const vh = global.innerHeight || 800;
    const scrollY = global.scrollY || 0;

    // 1. Feed hero scroll depth (0..1 across first viewport) to 3D artifact camera
    const heroProgress = Math.max(0, Math.min(1, scrollY / (vh * 0.85)));
    if (KS.artifact3d) KS.artifact3d.setScrollDepth(heroProgress);

    // 2. Portal transition progress as corridor crosses the viewport center
    const pRect = portalEl.getBoundingClientRect();
    const rawPortal = (vh * 0.9 - pRect.top) / (vh * 0.8);
    const t = Math.max(0, Math.min(1, rawPortal));
    const eased = t * t * (3 - 2 * t);

    // Central hub recedes gracefully in Z-space once portal enters view
    const hubZ = -(eased * 96);
    const hubY = -(eased * 18);
    const hubScale = 1 - eased * 0.04;
    const hubRx = -(eased * 2.2);
    const hubOpacity = 1 - eased * 0.18;
    const hubBlur = eased * 1.4;
    hubEl.style.setProperty('--hub-z', `${hubZ.toFixed(1)}px`);
    hubEl.style.setProperty('--hub-y', `${hubY.toFixed(1)}px`);
    hubEl.style.setProperty('--hub-scale', hubScale.toFixed(4));
    hubEl.style.setProperty('--hub-rx', `${hubRx.toFixed(2)}deg`);
    hubEl.style.setProperty('--hub-opacity', hubOpacity.toFixed(3));
    hubEl.style.setProperty('--hub-blur', `${hubBlur.toFixed(2)}px`);

    portalEl.style.setProperty('--portal-progress', eased.toFixed(3));

    // Archive emerges forward out of Z-depth into crisp focus
    const inv = 1 - eased;
    const archZ = -(inv * 190);
    const archY = inv * 26;
    const archScale = 0.91 + eased * 0.09;
    const archRx = inv * 4.2;
    const archOpacity = 0.4 + eased * 0.6;

    archiveEl.style.setProperty('--archive-z', `${archZ.toFixed(1)}px`);
    archiveEl.style.setProperty('--archive-y', `${archY.toFixed(1)}px`);
    archiveEl.style.setProperty('--archive-scale', archScale.toFixed(4));
    archiveEl.style.setProperty('--archive-rx', `${archRx.toFixed(2)}deg`);
    archiveEl.style.setProperty('--archive-opacity', archOpacity.toFixed(3));

    if (hudEl) {
      const meters = (eased * 12.0).toFixed(1);
      const zone = eased < 0.3 ? 'CENTRAL HUB' : eased < 0.78 ? 'Z-DEPTH TRANSIT' : 'LIVING HISTORY ARCHIVE';
      const label = KS.i18n ? KS.i18n.t(zone) : zone;
      hudEl.innerHTML = `<span data-no-i18n="true">CAM DEPTH: ${meters}m</span><span>•</span><span>${KS.esc(label)}</span>`;
    }
  }

  KS.bindGatekeeperEvents = function (state) {
    // Gatekeeper tabs
    document.querySelectorAll('[data-auth-mode]').forEach((btn) => {
      btn.onclick = () => {
        const mode = btn.getAttribute('data-auth-mode');
        KS.store.update((s) => { s.landing.authMode = mode; });
      };
    });

    const roleSelect = document.getElementById('gk-role-select');
    if (roleSelect) {
      roleSelect.onchange = () => {
        const val = Number(roleSelect.value);
        KS.store.update((s) => { s.landing.authRoleId = val; });
      };
    }

    const eyeBtn = document.getElementById('gk-eye-btn');
    if (eyeBtn) {
      eyeBtn.onclick = () => {
        passwordVisible = !passwordVisible;
        const pwInput = document.getElementById('gk-password');
        if (pwInput) pwInput.type = passwordVisible ? 'text' : 'password';
        eyeBtn.innerHTML = passwordVisible ? KS.icons.eyeOff() : KS.icons.eye();
      };
    }

    const forgotBtn = document.getElementById('gk-forgot-btn');
    if (forgotBtn) {
      forgotBtn.onclick = () => {
        KS.openModal(`
          <div class="modal-header">
            <h3 style="margin:0;">Reset Decentralized Security Key</h3>
            <button class="btn btn-ghost btn-sm" id="fp-close">Close</button>
          </div>
          <p class="text-secondary" style="font-size:0.88rem;">Enter your registered Guild email address to receive a one-time sandbox recovery passkey.</p>
          <form id="fp-form" class="flex-col gap-3">
            <input id="fp-email" class="input" type="email" required placeholder="rameez@kalasetu.in" />
            <button type="submit" class="btn btn-amber">Send Recovery Passkey</button>
          </form>
        `, { size: 'sm' });
        document.getElementById('fp-close').onclick = KS.closeModal;
        document.getElementById('fp-form').onsubmit = async (e) => {
          e.preventDefault();
          const em = document.getElementById('fp-email').value.trim();
          if (KS.firebase && KS.firebase.auth) {
            try {
              await KS.firebase.auth.sendPasswordReset(em);
              KS.closeModal();
              KS.toast(`Firebase password reset email sent to ${em}.`, 'success');
              return;
            } catch (err) {
              const code = err && err.code ? err.code : '';
              if (code === 'auth/invalid-email') {
                KS.toast('Please enter a valid email address.', 'error');
                return;
              }
            }
          }
          KS.closeModal();
          KS.toast(`Recovery OTP dispatched to ${em} (Demo Passkey: password123).`, 'info');
        };
      };
    }

    const gkForm = document.getElementById('gatekeeper-form');
    if (gkForm) {
      gkForm.onsubmit = async (e) => {
        e.preventDefault();
        const submitBtn = gkForm.querySelector('button[type="submit"]');
        const roleId = Number(document.getElementById('gk-role-select').value);
        const email = document.getElementById('gk-email').value.trim();
        const password = document.getElementById('gk-password').value;
        const keep = document.getElementById('gk-keep-auth').checked;
        const mode = state.landing.authMode;
        const roleDef = KS.ROLE_DEFS.find((r) => r.roleId === roleId);

        if (submitBtn) submitBtn.disabled = true;
        try {
          if (mode === 'signup') {
            const name = document.getElementById('gk-name').value.trim();
            const location = document.getElementById('gk-location').value.trim();
            const prefixMap = { 1: 'ART', 2: 'BUY', 3: 'SUP', 4: 'EXP', 5: 'RES', 6: 'VER', 7: 'ADM' };
            const newUser = {
              id: 'u-' + Date.now(),
              activeId: `${prefixMap[roleId] || 'USR'}-${Math.floor(100 + Math.random() * 899)}`,
              roleId,
              name,
              email,
              location,
              state: location.split(',').pop().trim() || roleDef.state,
              status: 'Verified',
              activityCount: 1
            };

            if (KS.firebase && KS.firebase.auth) {
              try {
                const { profile } = await KS.firebase.auth.signUp({ email, password, profile: newUser, keepAuth: keep });
                Object.assign(newUser, profile);
              } catch (err) {
                const code = err && err.code ? err.code : '';
                if (code === 'auth/email-already-in-use') {
                  KS.toast('This email is already registered in Firebase. Please Sign In instead.', 'error');
                  return;
                }
                if (code === 'auth/weak-password') {
                  KS.toast('Password must be at least 6 characters for Firebase Auth.', 'error');
                  return;
                }
                if (code === 'auth/invalid-email') {
                  KS.toast('Please enter a valid email address.', 'error');
                  return;
                }
                if (code === 'auth/operation-not-allowed') {
                  KS.toast('Enable Email/Password in Firebase Console Auth; created local guild profile.', 'warning');
                }
              }
            }

            KS.store.update((s) => { s.users.push(newUser); }, true);
            if (KS.store.authenticateGatekeeper(roleId, newUser, keep)) {
              global.scrollTo({ top: 0, behavior: 'auto' });
            }
          } else {
            const matchedUser = state.users.find((u) => u.email.toLowerCase() === email.toLowerCase() && Number(u.roleId) === roleId)
              || state.users.find((u) => u.email.toLowerCase() === email.toLowerCase())
              || state.users.find((u) => Number(u.roleId) === roleId);

            const seedMatch = (KS.SEED_DATA && KS.SEED_DATA.users || []).find(
              (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
            );

            let authenticatedUser = matchedUser;
            if (KS.firebase && KS.firebase.auth) {
              try {
                const { cred, profile } = await KS.firebase.auth.signIn({ email, password, keepAuth: keep });
                if (profile) {
                  authenticatedUser = { ...(matchedUser || {}), ...profile, uid: cred.user.uid };
                } else if (authenticatedUser) {
                  authenticatedUser = { ...authenticatedUser, uid: cred.user.uid };
                  await KS.firebase.auth.saveUserProfile(cred.user.uid, authenticatedUser);
                }
              } catch (err) {
                const code = err && err.code ? err.code : '';
                if ((code === 'auth/user-not-found' || code === 'auth/invalid-credential') && seedMatch) {
                  try {
                    const { cred, profile } = await KS.firebase.auth.signUp({
                      email,
                      password,
                      profile: { ...(matchedUser || seedMatch), roleId },
                      keepAuth: keep
                    });
                    authenticatedUser = { ...(matchedUser || seedMatch), ...profile, uid: cred.user.uid };
                  } catch (seedErr) {
                    // Fallback to demo seed credentials if Email/Password Auth is not enabled yet
                  }
                } else if (code === 'auth/wrong-password' || code === 'auth/invalid-credential' || code === 'auth/too-many-requests') {
                  KS.toast('Invalid email or password for Firebase Authentication.', 'error');
                  return;
                } else if (code === 'auth/invalid-email') {
                  KS.toast('Please enter a valid email address.', 'error');
                  return;
                }
              }
            }

            if (KS.store.authenticateGatekeeper(roleId, authenticatedUser, keep)) {
              global.scrollTo({ top: 0, behavior: 'auto' });
            }
          }
        } finally {
          if (submitBtn) submitBtn.disabled = false;
        }
      };
    }
  };

  KS.bindLandingEvents = function (state) {
    // Open authenticated user's dashboard directly from hero CTA
    const myDashBtn = document.getElementById('open-my-dashboard-btn');
    if (myDashBtn) {
      myDashBtn.onclick = () => {
        const roleId = Number(state.activeRole || state.landing.authRoleId || 1);
        KS.store.enterRoleSandbox(roleId, state.currentUser);
      };
    }

    // Mount interactive 3D artifact canvas
    const canvas = document.getElementById('hero-3d-canvas');
    if (canvas && KS.artifact3d) {
      KS.artifact3d.mount(canvas);
    }

    // Artifact switcher buttons (live 3D swap without re-rendering whole page)
    document.querySelectorAll('[data-artifact-key]').forEach((btn) => {
      btn.onclick = () => {
        const key = btn.getAttribute('data-artifact-key');
        if (KS.artifact3d) {
          KS.artifact3d.setActiveKey(key);
          const meta = KS.artifact3d.getMeta();
          const badge = document.getElementById('artifact-tag-badge');
          if (badge && meta) {
            badge.textContent = meta.tag;
            if (KS.i18n && KS.i18n.getLang() !== 'en') KS.i18n.applyToDOM();
          }
        }
        document.querySelectorAll('[data-artifact-key]').forEach((b) => {
          b.classList.toggle('active', b.getAttribute('data-artifact-key') === key);
        });
      };
    });

    // Smooth camera dive button to Living History Archive
    const diveBtn = document.getElementById('dive-to-archive-btn');
    if (diveBtn) {
      diveBtn.onclick = () => {
        const target = document.getElementById('living-history-archive');
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
    }

    // Bind scroll-driven camera depth rig once
    if (!scrollRigBound) {
      scrollRigBound = true;
      let ticking = false;
      const onScroll = () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(() => {
            updateScrollDepthCamera();
            ticking = false;
          });
        }
      };
      global.addEventListener('scroll', onScroll, { passive: true });
      global.addEventListener('resize', onScroll, { passive: true });
    }
    requestAnimationFrame(updateScrollDepthCamera);

    // KPI Smooth Count-up (once per landing view)
    if (!kpisAnimated) {
      kpisAnimated = true;
      document.querySelectorAll('[data-kpi-target]').forEach((el) => {
        const target = parseFloat(el.getAttribute('data-kpi-target'));
        const decimals = parseInt(el.getAttribute('data-kpi-decimals') || '0', 10);
        const suffix = el.getAttribute('data-kpi-suffix') || '';
        const duration = 700;
        const start = performance.now();
        function tick(now) {
          const p = Math.min(1, (now - start) / duration);
          const val = target * (1 - Math.pow(1 - p, 3));
          el.textContent = (decimals > 0 ? val.toFixed(decimals) : Math.round(val).toLocaleString('en-IN')) + suffix;
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
    }

    const openPersonalWs = document.getElementById('open-personal-ws-btn');
    if (openPersonalWs) {
      openPersonalWs.onclick = () => {
        const roleId = Number(state.activeRole || state.landing.authRoleId || 1);
        KS.store.enterRoleSandbox(roleId, state.currentUser);
      };
    }

    const openPersonalProfile = document.getElementById('open-personal-profile-btn');
    if (openPersonalProfile) {
      openPersonalProfile.onclick = () => {
        const roleId = Number(state.activeRole || state.landing.authRoleId || 1);
        KS.store.setActiveTab(roleId, 'profile');
        KS.store.enterRoleSandbox(roleId, state.currentUser);
      };
    }

    // Map State clicks
    document.querySelectorAll('[data-map-state]').forEach((el) => {
      el.onclick = () => {
        const st = el.getAttribute('data-map-state');
        KS.store.update((s) => { s.landing.selectedState = st; });
      };
    });

    // Documentary modal
    const docBtn = document.getElementById('open-doc-modal-btn');
    if (docBtn) {
      docBtn.onclick = () => KS.openDocumentaryModal(state.landing.selectedState);
    }

    // View Live Crafts Catalog -> jump into Buyer catalog if Buyer/Admin, else show certified showcase modal
    const liveCatBtn = document.getElementById('view-live-catalog-btn');
    if (liveCatBtn) {
      liveCatBtn.onclick = () => {
        const roleId = Number(state.activeRole || 1);
        if (roleId === 2 || roleId === 7) {
          KS.store.update((s) => { s.activeTabs[2] = 'catalog'; }, true);
          KS.store.enterRoleSandbox(2);
        } else {
          const approved = state.products.filter((p) => p.status === 'Approved');
          KS.openModal(`
            <div class="modal-header">
              <div>
                <span class="badge badge-emerald">CERTIFIED GI CATALOG SNAPSHOT</span>
                <h2 style="margin:6px 0 0;font-size:1.3rem;">Live GI-Verified Crafts (${approved.length})</h2>
              </div>
              <button class="btn btn-ghost btn-sm" id="cat-snap-close">Close</button>
            </div>
            <div class="cards-grid-2">
              ${approved.map((p) => `
                <div style="border:1px solid var(--border-subtle);border-radius:14px;padding:12px;background:rgba(16,13,31,0.85);">
                  <div style="font-size:0.72rem;color:var(--amber-bright);font-weight:700;">${KS.esc(p.hub)} • ${KS.esc(p.craftCode || p.id)}</div>
                  <div style="font-weight:800;margin:4px 0;">${KS.esc(p.title)}</div>
                  <div style="font-size:0.82rem;color:var(--text-secondary);">Artisan: ${KS.esc(p.artisanName)} • <strong class="text-amber">${KS.formatINR(p.price)}</strong></div>
                </div>
              `).join('')}
            </div>
          `);
          document.getElementById('cat-snap-close').onclick = KS.closeModal;
        }
      };
    }

    // Museum Category filter
    document.querySelectorAll('[data-museum-cat]').forEach((btn) => {
      btn.onclick = () => {
        const cat = btn.getAttribute('data-museum-cat');
        KS.store.update((s) => { s.landing.museumCategory = cat; });
      };
    });

    // Inspect Specs modal
    document.querySelectorAll('[data-inspect-craft]').forEach((btn) => {
      btn.onclick = () => KS.openCraftSpecsModal(btn.getAttribute('data-inspect-craft'));
    });
  };
})(window);

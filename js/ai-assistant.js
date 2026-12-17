(function (global) {
  const KS = (global.KalaSetu = global.KalaSetu || {});

  let chatOpen = false;
  let autoVoiceReply = true;
  let aiListening = false;
  let aiRecognition = null;
  const roleMessages = {};

  function getRoleConfig(roleId) {
    const configs = {
      1: {
        title: 'Artisan Business Coach AI',
        status: 'Online • Isolated Artisan Sandbox Context',
        welcome: 'Namaste! I am your Artisan Business Coach AI. I can assist you with:\n• Product Pricing & Fair Wage Optimization\n• Business Growth & Direct Marketing\n• Government Schemes & Weaver Subsidies\n• Yarn & Loom Inventory Management',
        chips: ['How do I calculate a fair wage?', 'How should I price a Dharmavaram saree?', 'Which subsidy fits Varanasi weavers?']
      },
      2: {
        title: 'Heritage Collector AI Concierge',
        status: 'Online • Buyer Escrow Sandbox Context',
        welcome: 'Welcome to KalaSetu Collector AI! Ask me about verifying GI seals, comparing Kadwa Banarasi vs Dharmavaram silk, or tracking escrow protection.',
        chips: ['How does KalaSetu Escrow protect me?', 'Verify Banarasi saree GI markers']
      },
      3: {
        title: 'Yarn Pool & Margin AI Advisor',
        status: 'Online • Raw Material Supplier Context',
        welcome: 'Supplier AI online. I monitor mulberry silk regional price bands, indigo moisture compliance, and Q1 weaving cluster demand forecasts.',
        chips: ['Optimize silk yarn fair-trade price', 'Check Varanasi cluster demand']
      },
      4: {
        title: 'Guild Curriculum Architect AI',
        status: 'Online • Master Trainer Context',
        welcome: 'Trainer AI ready. Ask me to structure GI compliance modules, design practical loom assessments, or draft masterclass agendas.',
        chips: ['Outline a GI audit syllabus', 'Suggest workshop topics for weavers']
      },
      5: {
        title: 'Smart Ombudsman Precedent AI',
        status: 'Online • Escrow Arbitration Context',
        welcome: 'Judicial Arbitration AI active. Ask me about escrow split precedents, moisture-defect remedies, or replacement-lot SLAs.',
        chips: ['Recommend ruling for yarn moisture defect', 'Explain escrow release SLA']
      },
      6: {
        title: 'GI Lab Spectroscopy & Audit AI',
        status: 'Online • Govt GI Verifier Context',
        welcome: 'Govt Lab AI ready. Inspect quartz-frit ratios for Jaipur Blue Pottery, silver-gilt zari percentages, or A.D. 1762 Banarasi archive benchmarks.',
        chips: ['Check Jaipur Blue Pottery spec bounds', 'Verify Banarasi fiber purity threshold']
      },
      7: {
        title: 'Sovereign Network Sentinel AI',
        status: 'Online • Super Operator Context',
        welcome: 'Super Operator AI active. Ask for global trading velocity summaries, deadlock diagnostics, or bulletin broadcast templates.',
        chips: ['Summarize active GI audit velocity', 'Draft high-priority SLA bulletin']
      }
    };
    return configs[roleId] || configs[1];
  }

  function generateReply(roleId, question, state) {
    const q = question.toLowerCase();
    if (q.includes('fair wage')) {
      return 'Use the Fair Wage Calculator tab: multiply Total Handwork Hours × Hourly Desired Wage × Weave Complexity Multiplier (1.5x for Master Heritage Weave, 2.0x for Royal GI Heirloom), then add Base Raw Cost and Overhead to establish your Minimum Escrow Wholesale floor. Multiply by 1.35 for Direct Retail.';
    }
    if (q.includes('dharmavaram')) {
      return 'A 14–20 day Dharmavaram korvai temple silk saree typically requires ~₹4,800 in pure mulberry silk & silver-gilt zari plus ~96 handwork hours at 1.5x complexity. Fair Wholesale floor lands near ₹26,400 and Direct GI Retail at ₹35,600.';
    }
    if (q.includes('subsidy') || q.includes('scheme') || q.includes('varanasi')) {
      return 'For Varanasi weavers, two schemes stack well: (1) Uttar Pradesh ODOP Margin Money Scheme (25% capital subsidy up to ₹6.25 Lakhs), and (2) NHDP (80% loom upgrade subsidy up to ₹1,20,000 + 10% hank yarn subsidy). Apply directly in the Government Schemes tab!';
    }
    if (q.includes('escrow')) {
      return 'KalaSetu Escrow locks 100% of buyer funds under REF-KS-2026 upon checkout. Funds release automatically to the artisan only after delivery confirmation, or follow Justice S. K. Roy’s binding ruling if a dispute is filed.';
    }
    if (q.includes('pottery') || q.includes('quartz')) {
      return 'Jaipur Blue Pottery passes GI Lab specs when clay content is 0%, Quartz Frit Ratio is ≥80% (CRAFT-102 is at 84%), Cobalt Oxide pigment signature matches, and lead-free glaze checks pass.';
    }
    if (q.includes('moisture') || q.includes('indigo') || q.includes('ruling')) {
      return 'For Raw Material Quality moisture defects (e.g., clotted Indigo dye lots), standard precedent recommends "Replacement Lot Ordered" within 48 hours or "Full Refund to Petitioner" if weaving deadlines are breached.';
    }
    const pendingCount = state.products.filter((p) => p.status === 'Pending Audit').length;
    return `Live Sandbox Telemetry (${getRoleConfig(roleId).title}): There are currently ${state.products.filter((p) => p.status === 'Approved').length} GI-certified products live, ${pendingCount} pending lab audits, ${state.orders.length} escrow orders, and ${state.disputes.filter((d) => d.status === 'PENDING').length} pending dispute(s). How would you like to proceed?`;
  }

  function getUserLang(state) {
    const s = state || (KS.store ? KS.store.getState() : {});
    const prof = s.currentUser && s.currentUser.spokenLanguage;
    if (prof && (KS.LANGUAGES || []).some((l) => l.code === prof)) return prof;
    return KS.i18n ? KS.i18n.getLang() : 'en';
  }

  function speakText(text, langCode) {
    const targetLang = langCode || getUserLang();
    if (KS.voiceAssistant && KS.voiceAssistant.speak) {
      KS.voiceAssistant.speak(text, targetLang);
      return;
    }
    if (!('speechSynthesis' in global)) {
      KS.toast('Web Speech synthesis is not supported in this browser.', 'warning');
      return;
    }
    try {
      global.speechSynthesis.cancel();
      const langDef = KS.i18n ? KS.i18n.getLangDef(targetLang) : { speechCode: 'en-IN', code: 'en' };
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = langDef.speechCode || 'en-IN';
      utter.rate = 0.98;
      global.speechSynthesis.speak(utter);
    } catch (e) {
      KS.toast('Unable to start audio playback.', 'warning');
    }
  }

  KS.renderFloatingAI = function (state) {
    const root = document.getElementById('ai-assistant-root');
    if (!root) return;

    if (state.screen !== 'workspace' || !state.activeRole) {
      root.innerHTML = '';
      chatOpen = false;
      return;
    }

    const roleId = state.activeRole;
    const cfg = getRoleConfig(roleId);
    if (!roleMessages[roleId]) {
      roleMessages[roleId] = [{ role: 'bot', text: cfg.welcome }];
    }
    const msgs = roleMessages[roleId];

    root.innerHTML = `
      ${chatOpen ? `
        <section class="ai-chat-panel" aria-label="${KS.esc(cfg.title)}">
          <div class="ai-chat-header">
            <div class="flex items-center gap-2">
              <span class="brand-badge" style="width:34px;height:34px;border-radius:10px;">${KS.icons.sparkle()}</span>
              <div>
                <div style="font-weight:800;font-size:0.9rem;color:#fff;">${KS.esc(cfg.title)}</div>
                <div style="font-size:0.7rem;color:var(--emerald);font-weight:600;">${KS.esc(cfg.status)}</div>
              </div>
            </div>
            <div class="flex items-center gap-1">
              <button type="button" class="btn ${autoVoiceReply ? 'btn-amber' : 'btn-ghost'} btn-sm" id="ai-voice-toggle" title="Toggle automatic voice replies" style="padding:4px 8px;font-size:0.72rem;">
                ${KS.icons.volume()}
              </button>
              <button type="button" class="btn btn-ghost btn-sm" id="ai-close-btn" style="padding:4px 9px;">×</button>
            </div>
          </div>

          <div class="ai-chat-messages" id="ai-msg-scroll" data-no-i18n="true">
            ${msgs.map((m, idx) => `
              <div class="ai-bubble ${m.role}">
                <div style="white-space:pre-line;">${KS.esc(m.text)}</div>
                ${m.role === 'bot' ? `
                  <button type="button" class="btn btn-ghost btn-sm mt-2" data-ai-speak="${idx}" style="padding:3px 9px;font-size:0.72rem;">
                    ${KS.icons.volume()}
                    <span>Read Aloud</span>
                  </button>
                ` : ''}
              </div>
            `).join('')}

            <div class="pill-row mt-1">
              ${cfg.chips.map((ch) => `
                <button type="button" class="filter-pill" style="font-size:0.72rem;padding:5px 10px;" data-ai-chip="${KS.esc(ch)}">${KS.esc(ch)}</button>
              `).join('')}
            </div>
          </div>

          <form class="ai-chat-footer flex gap-2" id="ai-chat-form">
            <button type="button" class="btn ${aiListening ? 'btn-crimson' : 'btn-ghost'} btn-sm" id="ai-mic-btn" title="Speak to AI Assistant" aria-label="Speak to AI Assistant">${KS.icons.mic()}</button>
            <input id="ai-chat-input" class="input" style="padding:9px 12px;font-size:0.84rem;" placeholder="Ask or speak to your guild AI..." required />
            <button type="submit" class="btn btn-amber btn-sm" aria-label="Send message">${KS.icons.send()}</button>
          </form>
        </section>
      ` : ''}

      <button type="button" class="ai-fab" id="ai-fab-btn" title="Launch ${KS.esc(cfg.title)}" aria-label="Open AI Assistant">
        ${KS.icons.sparkle()}
      </button>
    `;

    const fab = document.getElementById('ai-fab-btn');
    if (fab) {
      fab.onclick = () => {
        chatOpen = !chatOpen;
        KS.renderFloatingAI(KS.store.getState());
      };
    }

    const voiceToggle = document.getElementById('ai-voice-toggle');
    if (voiceToggle) {
      voiceToggle.onclick = () => {
        autoVoiceReply = !autoVoiceReply;
        if (!autoVoiceReply && KS.voiceAssistant && KS.voiceAssistant.stop) {
          KS.voiceAssistant.stop();
        }
        KS.renderFloatingAI(KS.store.getState());
      };
    }

    const closeBtn = document.getElementById('ai-close-btn');
    if (closeBtn) {
      closeBtn.onclick = () => {
        chatOpen = false;
        KS.renderFloatingAI(KS.store.getState());
      };
    }

    const scrollBox = document.getElementById('ai-msg-scroll');
    if (scrollBox) scrollBox.scrollTop = scrollBox.scrollHeight;

    document.querySelectorAll('[data-ai-speak]').forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.getAttribute('data-ai-speak'));
        if (msgs[idx]) speakText(msgs[idx].text, msgs[idx].lang || getUserLang(state));
      };
    });

    async function sendUserPrompt(text, fromLangOverride, forceSpeak) {
      const clean = (text || '').trim();
      if (!clean) return;
      const curState = KS.store.getState();
      const targetLang = getUserLang(curState);
      const srcLang = fromLangOverride || targetLang;

      let enQuestion = clean;
      if (srcLang !== 'en' && KS.i18n && KS.i18n.translateText) {
        enQuestion = await KS.i18n.translateText(clean, 'en', srcLang);
      }

      let displayUser = clean;
      if (srcLang !== targetLang && KS.i18n && KS.i18n.translateText) {
        displayUser = await KS.i18n.translateText(clean, targetLang, srcLang);
      }

      const replyEn = generateReply(roleId, enQuestion, curState);
      let replyLocalized = replyEn;
      if (targetLang !== 'en' && KS.i18n && KS.i18n.translateText) {
        replyLocalized = await KS.i18n.translateText(replyEn, targetLang, 'en');
      }

      msgs.push({ role: 'user', text: displayUser, lang: targetLang });
      msgs.push({ role: 'bot', text: replyLocalized, lang: targetLang });
      KS.renderFloatingAI(KS.store.getState());

      if (autoVoiceReply || forceSpeak) {
        speakText(replyLocalized, targetLang);
      }
    }

    const micBtn = document.getElementById('ai-mic-btn');
    if (micBtn) {
      micBtn.onclick = () => {
        const SpeechRec = global.SpeechRecognition || global.webkitSpeechRecognition;
        if (!SpeechRec) {
          KS.toast('Microphone speech recognition is not supported in this browser; please type below.', 'warning');
          return;
        }
        if (aiRecognition && aiListening) {
          try { aiRecognition.stop(); } catch (e) {}
          aiListening = false;
          KS.renderFloatingAI(KS.store.getState());
          return;
        }
        const userLang = getUserLang(KS.store.getState());
        const langDef = KS.i18n ? KS.i18n.getLangDef(userLang) : { speechCode: 'en-IN', name: 'English', native: 'English' };
        try {
          if (KS.voiceAssistant && KS.voiceAssistant.stop) KS.voiceAssistant.stop();
          aiRecognition = new SpeechRec();
          aiRecognition.lang = langDef.speechCode || userLang;
          aiRecognition.interimResults = false;
          aiRecognition.maxAlternatives = 1;
          aiListening = true;
          KS.renderFloatingAI(KS.store.getState());
          KS.toast(`Listening in ${langDef.native}...`, 'info');
          aiRecognition.onresult = (ev) => {
            const spoken = ev.results && ev.results[0] && ev.results[0][0] ? ev.results[0][0].transcript : '';
            aiListening = false;
            sendUserPrompt(spoken, userLang, true);
          };
          aiRecognition.onerror = () => {
            aiListening = false;
            KS.renderFloatingAI(KS.store.getState());
            KS.toast('Could not capture voice audio. Check mic permissions or type below.', 'warning');
          };
          aiRecognition.onend = () => {
            if (aiListening) {
              aiListening = false;
              KS.renderFloatingAI(KS.store.getState());
            }
          };
          aiRecognition.start();
        } catch (e) {
          aiListening = false;
          KS.renderFloatingAI(KS.store.getState());
          KS.toast('Microphone initialization failed.', 'warning');
        }
      };
    }

    document.querySelectorAll('[data-ai-chip]').forEach((btn) => {
      btn.onclick = () => sendUserPrompt(btn.getAttribute('data-ai-chip'), 'en', false);
    });

    const form = document.getElementById('ai-chat-form');
    if (form) {
      form.onsubmit = (e) => {
        e.preventDefault();
        const inp = document.getElementById('ai-chat-input');
        sendUserPrompt(inp.value, getUserLang(KS.store.getState()), false);
      };
    }
  };
})(window);

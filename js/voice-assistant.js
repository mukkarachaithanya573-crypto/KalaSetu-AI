(function (global) {
  const KS = (global.KalaSetu = global.KalaSetu || {});

  let panelOpen = false;
  let activeVoiceTab = 'bridge'; // 'bridge' | 'guide'
  let speakerALang = 'hi';
  let speakerBLang = 'en';
  let guideLang = null;
  let langInitialized = false;
  let activeMicSide = null; // 'A' | 'B' | 'cmd' | null
  let recognition = null;
  let activeAudio = null;
  let ttsSessionId = 0;

  let bridgeHistory = [
    {
      side: 'A',
      fromLang: 'hi',
      toLang: 'en',
      original: 'नमस्ते, इस बनारसी साड़ी का उचित मूल्य और जीआई प्रमाणपत्र दिखाएं।',
      translated: 'Namaste, please show the fair price and GI certificate for this Banarasi saree.'
    }
  ];

  // Store guide messages in canonical English + localized display text so switching languages updates cleanly
  let guideHistory = [
    {
      role: 'assistant',
      enText: 'Hello! Speak or type a question and I will display and reply through voice in the language you understand.',
      displayLang: 'en',
      displayText: 'Hello! Speak or type a question and I will display and reply through voice in the language you understand.'
    }
  ];

  function getLang(code) {
    return (KS.LANGUAGES || []).find((l) => l.code === code) || {
      code: 'en',
      speechCode: 'en-IN',
      name: 'English',
      native: 'English',
      rtl: false
    };
  }

  function resolveUserLang(state) {
    if (guideLang) return guideLang;
    const s = state || (KS.store ? KS.store.getState() : {});
    const profileLang = s.currentUser && s.currentUser.spokenLanguage;
    if (profileLang && (KS.LANGUAGES || []).some((l) => l.code === profileLang)) {
      return profileLang;
    }
    return KS.i18n ? KS.i18n.getLang() : 'en';
  }

  function syncInitialLang(state) {
    if (langInitialized) return;
    langInitialized = true;
    const preferred = resolveUserLang(state);
    guideLang = preferred;
    if (preferred && preferred !== speakerBLang) {
      speakerALang = preferred;
    }
  }

  function stopSpeaking() {
    ttsSessionId += 1;
    if (activeAudio) {
      try {
        activeAudio.pause();
        activeAudio.src = '';
      } catch (e) {}
      activeAudio = null;
    }
    if ('speechSynthesis' in global) {
      try {
        global.speechSynthesis.cancel();
      } catch (e) {}
    }
  }

  function splitTtsChunks(text, maxLen = 170) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (!clean) return [];
    const chunks = [];
    let remaining = clean;
    while (remaining.length > maxLen) {
      const slice = remaining.slice(0, maxLen);
      let cut = Math.max(
        slice.lastIndexOf('. '),
        slice.lastIndexOf('। '),
        slice.lastIndexOf('? '),
        slice.lastIndexOf('! '),
        slice.lastIndexOf(', ')
      );
      if (cut < Math.floor(maxLen * 0.4)) {
        cut = slice.lastIndexOf(' ');
      }
      if (cut <= 0) cut = maxLen;
      else cut += 1;
      chunks.push(remaining.slice(0, cut).trim());
      remaining = remaining.slice(cut).trim();
    }
    if (remaining) chunks.push(remaining);
    return chunks;
  }

  function getVoicesAsync() {
    if (!('speechSynthesis' in global)) return Promise.resolve([]);
    const existing = global.speechSynthesis.getVoices ? global.speechSynthesis.getVoices() : [];
    if (existing && existing.length > 0) return Promise.resolve(existing);

    return new Promise((resolve) => {
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        const list = global.speechSynthesis.getVoices ? global.speechSynthesis.getVoices() : [];
        resolve(list || []);
      };
      try {
        global.speechSynthesis.onvoiceschanged = done;
      } catch (e) {}
      setTimeout(done, 250);
    });
  }

  function findVoiceForLang(voices, langCode) {
    if (!voices || !voices.length) return null;
    const def = getLang(langCode);
    const speechTarget = (def.speechCode || langCode || 'en').toLowerCase();
    const shortTarget = (langCode || 'en').toLowerCase().split('-')[0];
    return (
      voices.find((v) => v.lang && v.lang.toLowerCase() === speechTarget) ||
      voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(shortTarget + '-')) ||
      voices.find((v) => v.lang && v.lang.toLowerCase() === shortTarget) ||
      null
    );
  }

  function playBrowserSpeech(chunks, langCode, voice, sessionId, onErrorFallback) {
    if (!('speechSynthesis' in global) || !chunks.length) {
      if (onErrorFallback) onErrorFallback();
      return;
    }
    try {
      global.speechSynthesis.cancel();
      if (global.speechSynthesis.paused) {
        global.speechSynthesis.resume();
      }
      const def = getLang(langCode);
      let idx = 0;
      const speakNext = () => {
        if (sessionId !== ttsSessionId || idx >= chunks.length) return;
        const utter = new SpeechSynthesisUtterance(chunks[idx]);
        utter.lang = (voice && voice.lang) || def.speechCode || langCode;
        utter.rate = 0.96;
        if (voice) utter.voice = voice;
        utter.onend = () => {
          idx += 1;
          speakNext();
        };
        utter.onerror = () => {
          if (sessionId === ttsSessionId && onErrorFallback) {
            onErrorFallback();
          }
        };
        global.speechSynthesis.speak(utter);
      };
      speakNext();
    } catch (e) {
      if (onErrorFallback) onErrorFallback();
    }
  }

  function playRemoteTtsAudio(chunks, langCode, sessionId, onFallback) {
    if (!chunks.length || typeof Audio === 'undefined') {
      if (onFallback) onFallback();
      return;
    }
    const tl = (langCode || 'en').toLowerCase().split('-')[0];
    let idx = 0;

    const playNext = () => {
      if (sessionId !== ttsSessionId || idx >= chunks.length) return;
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(tl)}&q=${encodeURIComponent(chunks[idx])}`;
      const audio = new Audio();
      audio.referrerPolicy = 'no-referrer';
      audio.src = url;
      activeAudio = audio;

      audio.onended = () => {
        if (sessionId !== ttsSessionId) return;
        idx += 1;
        if (idx < chunks.length) playNext();
        else activeAudio = null;
      };
      audio.onerror = () => {
        activeAudio = null;
        if (sessionId === ttsSessionId && onFallback) {
          onFallback();
        }
      };
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          activeAudio = null;
          if (sessionId === ttsSessionId && onFallback) {
            onFallback();
          }
        });
      }
    };
    playNext();
  }

  /**
   * Speaks text in the target language using an installed browser voice if available,
   * or cloud TTS audio when OS regional voice packs are missing (common on Linux/desktop).
   */
  async function speakInLang(text, langCode) {
    const chunks = splitTtsChunks(text);
    if (!chunks.length) return;

    stopSpeaking();
    const sessionId = ttsSessionId;
    const targetLang = langCode || 'en';
    const voices = await getVoicesAsync();
    if (sessionId !== ttsSessionId) return;

    const matchedVoice = findVoiceForLang(voices, targetLang);
    const fallbackVoice = matchedVoice || voices[0] || null;

    if (matchedVoice) {
      playBrowserSpeech(chunks, targetLang, matchedVoice, sessionId, () => {
        playRemoteTtsAudio(chunks, targetLang, sessionId, () => {
          KS.toast('Voice playback unavailable in this browser.', 'warning');
        });
      });
    } else {
      playRemoteTtsAudio(chunks, targetLang, sessionId, () => {
        if ('speechSynthesis' in global) {
          playBrowserSpeech(chunks, targetLang, fallbackVoice, sessionId, () => {
            KS.toast('Voice playback unavailable in this browser.', 'warning');
          });
        } else {
          KS.toast('Voice playback unavailable in this browser.', 'warning');
        }
      });
    }
  }

  async function translateSafe(text, targetLang, sourceLang = 'auto') {
    const clean = (text || '').trim();
    if (!clean) return '';
    if (targetLang === sourceLang) return clean;
    if (KS.i18n && KS.i18n.translateText) {
      return KS.i18n.translateText(clean, targetLang, sourceLang);
    }
    return clean;
  }

  async function processBridgeUtterance(rawText, side) {
    const clean = (rawText || '').trim();
    if (!clean) return;
    const fromLang = side === 'A' ? speakerALang : speakerBLang;
    const toLang = side === 'A' ? speakerBLang : speakerALang;

    const translated = await translateSafe(clean, toLang, fromLang);

    bridgeHistory.push({
      side,
      fromLang,
      toLang,
      original: clean,
      translated
    });
    KS.voiceAssistant.render(KS.store.getState());
    speakInLang(translated, toLang);
  }

  function startSpeechCapture(side) {
    const SpeechRec = global.SpeechRecognition || global.webkitSpeechRecognition;
    if (!SpeechRec) {
      KS.toast('Microphone speech recognition is not supported in this browser; use the text box or quick buttons below.', 'warning');
      return;
    }

    if (recognition && activeMicSide) {
      try { recognition.stop(); } catch (e) {}
      activeMicSide = null;
      KS.voiceAssistant.render(KS.store.getState());
      return;
    }

    const langCode = side === 'A'
      ? speakerALang
      : side === 'B'
        ? speakerBLang
        : resolveUserLang(KS.store.getState());
    const langDef = getLang(langCode);

    try {
      stopSpeaking();
      recognition = new SpeechRec();
      recognition.lang = langDef.speechCode || langCode;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      activeMicSide = side;
      KS.voiceAssistant.render(KS.store.getState());
      KS.toast(`Listening in ${langDef.native} (${langDef.name})... Speak now`, 'info');

      recognition.onresult = (event) => {
        const transcript = event.results && event.results[0] && event.results[0][0]
          ? event.results[0][0].transcript
          : '';
        activeMicSide = null;
        if (side === 'cmd') {
          handleVoiceCommand(transcript, langCode);
        } else {
          processBridgeUtterance(transcript, side);
        }
      };
      recognition.onerror = () => {
        activeMicSide = null;
        KS.voiceAssistant.render(KS.store.getState());
        KS.toast('Could not capture voice audio. Check mic permissions or type below.', 'warning');
      };
      recognition.onend = () => {
        if (activeMicSide) {
          activeMicSide = null;
          KS.voiceAssistant.render(KS.store.getState());
        }
      };
      recognition.start();
    } catch (e) {
      activeMicSide = null;
      KS.voiceAssistant.render(KS.store.getState());
      KS.toast('Microphone initialization failed.', 'warning');
    }
  }

  function buildVoiceCommandReplyEn(enCmd, transcript, state) {
    const q = (enCmd || '').toLowerCase();

    if (q.includes('profile') || q.includes('account') || q.includes('edit')) {
      if (state.authenticated && state.activeRole) {
        KS.store.setActiveTab(state.activeRole, 'profile');
        KS.store.enterRoleSandbox(state.activeRole, state.currentUser);
        return 'Opening your My Profile page where you can view or edit your details.';
      }
      return 'Please sign in via KalaSetu Gatekeeper first to open your profile.';
    }

    if (q.includes('order') || q.includes('balance') || q.includes('status') || q.includes('escrow')) {
      if (state.authenticated && state.currentUser) {
        const userName = state.currentUser.name;
        const myOrders = (state.orders || []).filter((o) => o.buyerName === userName || o.artisanName === userName);
        const ordersToShow = myOrders.length ? myOrders : (state.orders || []);
        const totalEscrow = ordersToShow.reduce((sum, o) => sum + Number(o.amount || 0), 0);
        const pendingCount = ordersToShow.filter((o) => o.status !== 'Delivered').length;
        return `You have ${ordersToShow.length} active or recent orders (${pendingCount} pending delivery), totaling ₹${totalEscrow.toLocaleString('en-IN')} in escrow.`;
      }
      return 'Please sign in to check your personal active orders and escrow balance.';
    }

    if (q.includes('dashboard') || q.includes('workspace')) {
      if (state.authenticated && state.activeRole) {
        KS.store.enterRoleSandbox(state.activeRole, state.currentUser);
        return 'Opening your personal dashboard now.';
      }
      return 'Please sign in via KalaSetu Gatekeeper first to open your workspace dashboard.';
    }

    if (q.includes('archive') || q.includes('history') || q.includes('map')) {
      if (state.screen === 'workspace') KS.store.exitSandbox();
      setTimeout(() => {
        const el = document.getElementById('living-history-archive');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 120);
      return 'Scrolling to the Living History Archive.';
    }

    const matchedProduct = (state.products || []).find((p) => {
      const words = p.title.toLowerCase().split(/\s+/).filter((w) => w.length > 4);
      return words.some((w) => q.includes(w));
    });
    if (matchedProduct) {
      return `${matchedProduct.title} from ${matchedProduct.hub} costs ₹${Number(matchedProduct.price).toLocaleString('en-IN')}, takes ${matchedProduct.mfgTime} to craft, and has ${matchedProduct.stock} in stock.`;
    }

    const matchedMuseum = (KS.MUSEUM_CRAFTS || []).find((c) => {
      const words = c.title.toLowerCase().split(/\s+/).filter((w) => w.length > 4);
      return words.some((w) => q.includes(w));
    });
    if (matchedMuseum) {
      return `${matchedMuseum.title} (${matchedMuseum.giCode}) comes from ${matchedMuseum.hub}, ${matchedMuseum.state}. ${matchedMuseum.excerpt}`;
    }

    return `You asked: "${transcript}". KalaSetu connects ${state.products ? state.products.length : 0} heritage crafts directly with GI verifiers, suppliers, and buyers.`;
  }

  async function handleVoiceCommand(transcript, sourceLangOverride) {
    const cleanInput = (transcript || '').trim();
    if (!cleanInput) return;

    const state = KS.store.getState();
    const targetLang = resolveUserLang(state);
    const inputLang = sourceLangOverride || targetLang;

    let enCmd = cleanInput;
    if (inputLang !== 'en') {
      enCmd = await translateSafe(cleanInput, 'en', inputLang);
    }

    const userDisplayText = inputLang === targetLang
      ? cleanInput
      : await translateSafe(cleanInput, targetLang, inputLang);

    const responseEn = buildVoiceCommandReplyEn(enCmd, userDisplayText, state);
    const replyLocalized = targetLang === 'en'
      ? responseEn
      : await translateSafe(responseEn, targetLang, 'en');

    guideHistory.push({
      role: 'user',
      enText: enCmd,
      displayLang: targetLang,
      displayText: userDisplayText
    });
    guideHistory.push({
      role: 'assistant',
      enText: responseEn,
      displayLang: targetLang,
      displayText: replyLocalized
    });

    panelOpen = true;
    activeVoiceTab = 'guide';
    KS.voiceAssistant.render(KS.store.getState());
    KS.toast(replyLocalized, 'info');
    speakInLang(replyLocalized, targetLang);
  }

  async function relocalizeGuideHistory(newLang) {
    for (const item of guideHistory) {
      if (item.displayLang === newLang) continue;
      const sourceText = item.enText || item.displayText;
      const sourceLang = item.enText ? 'en' : item.displayLang;
      item.displayText = newLang === sourceLang
        ? sourceText
        : await translateSafe(sourceText, newLang, sourceLang);
      item.displayLang = newLang;
    }
    if (panelOpen && activeVoiceTab === 'guide') {
      KS.voiceAssistant.render(KS.store.getState());
    }
  }

  async function readCurrentScreenAloud() {
    const state = KS.store.getState();
    const targetLang = resolveUserLang(state);
    const main = document.querySelector('#app-root main');
    let text = '';
    if (main) {
      const headings = Array.from(main.querySelectorAll('h1, h2, h3, .kpi-label, .kpi-value'))
        .slice(0, 8)
        .map((el) => el.textContent.trim())
        .filter(Boolean);
      text = headings.join('. ');
    }
    if (!text) text = 'Welcome to KalaSetu AI Heritage Craft Marketplace.';
    const localized = targetLang === 'en'
      ? text
      : await translateSafe(text, targetLang, 'auto');

    guideHistory.push({
      role: 'assistant',
      enText: text,
      displayLang: targetLang,
      displayText: localized
    });
    KS.voiceAssistant.render(KS.store.getState());
    speakInLang(localized, targetLang);
    KS.toast(localized.slice(0, 120), 'info');
  }

  function renderLangOptions(selectedCode) {
    return (KS.LANGUAGES || []).map((l) => `
      <option value="${l.code}" ${l.code === selectedCode ? 'selected' : ''}>${KS.esc(l.native)} (${KS.esc(l.name)})</option>
    `).join('');
  }

  KS.voiceAssistant = {
    toggle: () => {
      panelOpen = !panelOpen;
      KS.voiceAssistant.render(KS.store.getState());
    },
    speak: speakInLang,
    stop: stopSpeaking,
    syncLang: (code) => {
      if (!code) return;
      speakerALang = code;
      guideLang = code;
      relocalizeGuideHistory(code);
      if (panelOpen) KS.voiceAssistant.render(KS.store.getState());
    },
    render: (state) => {
      const root = document.getElementById('voice-assistant-root');
      if (!root) return;

      syncInitialLang(state);
      const langA = getLang(speakerALang);
      const langB = getLang(speakerBLang);
      const targetLang = resolveUserLang(state);
      const targetLangDef = getLang(targetLang);

      // Keep initial welcome message localized if user's preferred language changed before opening
      if (guideHistory.length === 1 && guideHistory[0].displayLang !== targetLang) {
        relocalizeGuideHistory(targetLang);
      }

      root.innerHTML = `
        ${panelOpen ? `
          <section class="voice-panel" aria-label="Voice Bridge & Accessibility Assistant">
            <div class="voice-panel-header">
              <div class="flex items-center gap-2">
                <span class="brand-badge" style="width:34px;height:34px;border-radius:10px;">${KS.icons.mic()}</span>
                <div>
                  <div style="font-weight:800;font-size:0.92rem;color:#fff;">Voice Bridge &amp; Audio Guide</div>
                  <div style="font-size:0.7rem;color:var(--amber-bright);font-weight:600;">Speech-to-Speech • Illiteracy &amp; Global Support</div>
                </div>
              </div>
              <button type="button" class="btn btn-ghost btn-sm" id="vb-close-btn" style="padding:4px 9px;">×</button>
            </div>

            <div class="tab-switch" style="margin:10px 12px 0;">
              <button type="button" class="tab-switch-btn ${activeVoiceTab === 'bridge' ? 'active' : ''}" data-vb-tab="bridge">2-Way Voice Translator</button>
              <button type="button" class="tab-switch-btn ${activeVoiceTab === 'guide' ? 'active' : ''}" data-vb-tab="guide">Audio Guide (Read Aloud)</button>
            </div>

            ${activeVoiceTab === 'bridge' ? `
              <div class="voice-panel-body">
                <div class="voice-lang-bar">
                  <div class="form-group" style="flex:1;">
                    <label class="form-label" style="font-size:0.65rem;">PERSON A SPEAKS</label>
                    <select id="vb-lang-a" class="select" style="padding:7px 10px;font-size:0.8rem;" data-no-i18n-options="true">
                      ${renderLangOptions(speakerALang)}
                    </select>
                  </div>
                  <button type="button" class="btn btn-ghost btn-sm" id="vb-swap-btn" title="Swap languages" style="margin-top:18px;padding:8px;">
                    ${KS.icons.swap()}
                  </button>
                  <div class="form-group" style="flex:1;">
                    <label class="form-label" style="font-size:0.65rem;">PERSON B SPEAKS</label>
                    <select id="vb-lang-b" class="select" style="padding:7px 10px;font-size:0.8rem;" data-no-i18n-options="true">
                      ${renderLangOptions(speakerBLang)}
                    </select>
                  </div>
                </div>

                <div class="cards-grid-2" style="gap:8px;">
                  <button type="button" class="btn ${activeMicSide === 'A' ? 'btn-crimson' : 'btn-amber'} btn-sm" id="vb-mic-a">
                    ${KS.icons.mic()}
                    <span>${activeMicSide === 'A' ? 'Listening A...' : `Speak (${langA.native})`}</span>
                  </button>
                  <button type="button" class="btn ${activeMicSide === 'B' ? 'btn-crimson' : 'btn-primary'} btn-sm" id="vb-mic-b">
                    ${KS.icons.mic()}
                    <span>${activeMicSide === 'B' ? 'Listening B...' : `Speak (${langB.native})`}</span>
                  </button>
                </div>

                <div class="voice-history" id="vb-history" data-no-i18n="true">
                  ${bridgeHistory.map((item, idx) => {
                    const f = getLang(item.fromLang);
                    const t = getLang(item.toLang);
                    return `
                      <div class="voice-msg ${item.side === 'A' ? 'side-a' : 'side-b'}">
                        <div class="flex items-center justify-between gap-2 mb-1" style="font-size:0.7rem;color:var(--text-muted);">
                          <span>Person ${item.side} (${KS.esc(f.native)} → ${KS.esc(t.native)})</span>
                          <button type="button" class="btn btn-ghost btn-sm" data-vb-play="${idx}" style="padding:2px 7px;font-size:0.68rem;">
                            ${KS.icons.volume()} Play
                          </button>
                        </div>
                        <div dir="${f.rtl ? 'rtl' : 'ltr'}" style="font-size:0.78rem;color:var(--text-muted);">${KS.esc(item.original)}</div>
                        <div dir="${t.rtl ? 'rtl' : 'ltr'}" style="font-size:0.88rem;font-weight:700;color:#fff;margin-top:3px;">${KS.esc(item.translated)}</div>
                      </div>
                    `;
                  }).join('')}
                </div>

                <form id="vb-text-form" class="flex gap-2">
                  <select id="vb-type-side" class="select" style="width:94px;padding:7px 8px;font-size:0.78rem;" data-no-i18n-options="true">
                    <option value="A">A → B</option>
                    <option value="B">B → A</option>
                  </select>
                  <input id="vb-text-input" class="input" style="padding:8px 10px;font-size:0.82rem;" placeholder="Or type message to translate & speak..." required />
                  <button type="submit" class="btn btn-amber btn-sm">${KS.icons.send()}</button>
                </form>
              </div>
            ` : `
              <div class="voice-panel-body">
                <div class="form-group">
                  <label class="form-label" for="vb-guide-lang" style="font-size:0.65rem;">YOUR VOICE &amp; DISPLAY LANGUAGE</label>
                  <select id="vb-guide-lang" class="select" style="padding:7px 10px;font-size:0.82rem;" data-no-i18n-options="true">
                    ${renderLangOptions(targetLang)}
                  </select>
                </div>

                <div class="voice-history" id="vb-guide-history" data-no-i18n="true" style="max-height:175px;">
                  ${guideHistory.map((m, idx) => {
                    const mLang = getLang(m.displayLang || targetLang);
                    const isUser = m.role === 'user';
                    return `
                      <div class="voice-msg ${isUser ? 'side-a' : 'side-b'}">
                        <div class="flex items-center justify-between gap-2 mb-1" style="font-size:0.7rem;color:var(--text-muted);">
                          <span>${isUser ? 'You' : 'Voice Assistant'} (${KS.esc(mLang.native)})</span>
                          ${!isUser ? `
                            <button type="button" class="btn btn-ghost btn-sm" data-vb-guide-play="${idx}" style="padding:2px 7px;font-size:0.68rem;">
                              ${KS.icons.volume()} Play
                            </button>
                          ` : ''}
                        </div>
                        <div dir="${mLang.rtl ? 'rtl' : 'ltr'}" style="font-size:0.86rem;font-weight:${isUser ? '500' : '700'};color:#fff;">
                          ${KS.esc(m.displayText)}
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>

                <div class="cards-grid-2" style="gap:8px;">
                  <button type="button" class="btn btn-amber btn-sm" id="vb-read-page-btn" style="padding:10px;">
                    ${KS.icons.volume()}
                    <span>Read Page Aloud</span>
                  </button>
                  <button type="button" class="btn ${activeMicSide === 'cmd' ? 'btn-crimson' : 'btn-primary'} btn-sm" id="vb-voice-cmd-btn" style="padding:10px;">
                    ${KS.icons.mic()}
                    <span>${activeMicSide === 'cmd' ? 'Listening...' : `Speak (${targetLangDef.native})`}</span>
                  </button>
                </div>

                <form id="vb-guide-form" class="flex gap-2">
                  <input id="vb-guide-input" class="input" style="padding:8px 10px;font-size:0.82rem;" placeholder="Ask in ${KS.esc(targetLangDef.native)} for voice reply..." required />
                  <button type="submit" class="btn btn-amber btn-sm">${KS.icons.send()}</button>
                </form>

                <div class="flex-col gap-2">
                  <button type="button" class="btn btn-ghost w-full" data-vb-quick="Hello, please tell me my active orders and balance.">
                    ${KS.icons.volume()} <span>Ask: My Orders &amp; Status</span>
                  </button>
                  <button type="button" class="btn btn-ghost w-full" data-vb-quick="Open my profile so I can check or edit my details.">
                    ${KS.icons.user()} <span>Voice Shortcut: Open My Profile</span>
                  </button>
                </div>
              </div>
            `}
          </section>
        ` : ''}

        <button type="button" class="voice-fab" id="voice-fab-btn" title="Open Voice Bridge & Accessibility Assistant" aria-label="Voice Bridge">
          ${KS.icons.mic()}
        </button>
      `;

      const fab = document.getElementById('voice-fab-btn');
      if (fab) fab.onclick = () => KS.voiceAssistant.toggle();

      const closeBtn = document.getElementById('vb-close-btn');
      if (closeBtn) closeBtn.onclick = () => { panelOpen = false; KS.voiceAssistant.render(state); };

      document.querySelectorAll('[data-vb-tab]').forEach((btn) => {
        btn.onclick = () => {
          activeVoiceTab = btn.getAttribute('data-vb-tab');
          KS.voiceAssistant.render(state);
        };
      });

      const selA = document.getElementById('vb-lang-a');
      if (selA) selA.onchange = () => { speakerALang = selA.value; KS.voiceAssistant.render(state); };

      const selB = document.getElementById('vb-lang-b');
      if (selB) selB.onchange = () => { speakerBLang = selB.value; KS.voiceAssistant.render(state); };

      const guideLangSel = document.getElementById('vb-guide-lang');
      if (guideLangSel) {
        guideLangSel.onchange = () => {
          guideLang = guideLangSel.value;
          speakerALang = guideLang;
          relocalizeGuideHistory(guideLang);
          KS.voiceAssistant.render(state);
        };
      }

      const swapBtn = document.getElementById('vb-swap-btn');
      if (swapBtn) {
        swapBtn.onclick = () => {
          const tmp = speakerALang;
          speakerALang = speakerBLang;
          speakerBLang = tmp;
          KS.voiceAssistant.render(state);
        };
      }

      const micA = document.getElementById('vb-mic-a');
      if (micA) micA.onclick = () => startSpeechCapture('A');

      const micB = document.getElementById('vb-mic-b');
      if (micB) micB.onclick = () => startSpeechCapture('B');

      const histBox = document.getElementById('vb-history');
      if (histBox) histBox.scrollTop = histBox.scrollHeight;

      const guideBox = document.getElementById('vb-guide-history');
      if (guideBox) guideBox.scrollTop = guideBox.scrollHeight;

      document.querySelectorAll('[data-vb-play]').forEach((btn) => {
        btn.onclick = () => {
          const item = bridgeHistory[Number(btn.getAttribute('data-vb-play'))];
          if (item) speakInLang(item.translated, item.toLang);
        };
      });

      document.querySelectorAll('[data-vb-guide-play]').forEach((btn) => {
        btn.onclick = () => {
          const item = guideHistory[Number(btn.getAttribute('data-vb-guide-play'))];
          if (item) speakInLang(item.displayText, item.displayLang || targetLang);
        };
      });

      const textForm = document.getElementById('vb-text-form');
      if (textForm) {
        textForm.onsubmit = (e) => {
          e.preventDefault();
          const side = document.getElementById('vb-type-side').value;
          const inp = document.getElementById('vb-text-input');
          const val = inp.value;
          inp.value = '';
          processBridgeUtterance(val, side);
        };
      }

      const guideForm = document.getElementById('vb-guide-form');
      if (guideForm) {
        guideForm.onsubmit = (e) => {
          e.preventDefault();
          const inp = document.getElementById('vb-guide-input');
          const val = inp.value;
          inp.value = '';
          handleVoiceCommand(val, targetLang);
        };
      }

      const readBtn = document.getElementById('vb-read-page-btn');
      if (readBtn) readBtn.onclick = readCurrentScreenAloud;

      const cmdBtn = document.getElementById('vb-voice-cmd-btn');
      if (cmdBtn) cmdBtn.onclick = () => startSpeechCapture('cmd');

      document.querySelectorAll('[data-vb-quick]').forEach((btn) => {
        btn.onclick = () => handleVoiceCommand(btn.getAttribute('data-vb-quick'), 'en');
      });

      if (KS.i18n) {
        const current = KS.i18n.getLang();
        if (current !== 'en') {
          KS.i18n.applyToDOM();
        }
      }
    }
  };
})(window);

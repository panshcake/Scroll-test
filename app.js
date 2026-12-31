(() => {
  const THEME_KEY = 'scrolltest_theme_v5';
  const USER_AUTH_KEY = 'scrolltest_local_user_v1';
  const CREATOR_MEMORY_KEY = 'scrolltest_creator_learning_v1';
  const FORMSPREE_URL = 'https://formspree.io/f/xgaywlyb';
  const AI_SCANNER_WORKER_URL = 'https://scrolltest-scanner.mishransh300.workers.dev';

  const LOADING_JOKES_AND_FACTS = [
    'Why did the influencer bring a ladder to the shoot? To reach new heights in engagement.',
    'Creator math: 1 minute of video = 6 hours of editing.',
    '"Final_v2_FINAL_actualfinal.pdf" is the real name of every deliverable.',
    'Most algorithms favor watch time, shares, and saves over likes.',
    'A large share of social video is watched with the sound off, so captions matter.',
    'The first few seconds decide whether cold non-followers stay or swipe.'
  ];

  const RATIO_SPECS = {
    '9:16':   { cls: 'ratio-9-16',  label: '9:16 Full Screen (Reels)' },
    '4:5':    { cls: 'ratio-4-5',   label: '4:5 Tall Feed Post' },
    '3:4':    { cls: 'ratio-3-4',   label: '3:4 Profile Grid Fit' },
    '1:1':    { cls: 'ratio-1-1',   label: '1:1 Square Post' },
    '16:9':   { cls: 'ratio-16-9',  label: '16:9 Wide Video' },
    '1.91:1': { cls: 'ratio-191-1', label: '1.91:1 Wide Banner' }
  };

  const FORMAT_PRESET_RULES = {
    talking_head:     { label: 'Talking Head / Storytime',     check9x16: true,  requireLoop: false, prioritizeSubtitles: true,  checkPacing: true, checkAudio: true },
    comedy_skit:      { label: 'Comedy Skit / Relatable POV',  check9x16: false, requireLoop: false, prioritizeSubtitles: true,  checkPacing: true, checkAudio: true },
    mini_vlog:        { label: 'Day-in-the-Life / Mini-Vlog',  check9x16: false, requireLoop: false, prioritizeSubtitles: false, checkPacing: true, checkAudio: true },
    letterbox_cinema: { label: 'Cinematic / Letterbox Edit',   check9x16: false, requireLoop: false, prioritizeSubtitles: false, checkPacing: true, checkAudio: true },
    visual_loop:      { label: 'B-Roll / Visual Loop',         check9x16: false, requireLoop: true,  prioritizeSubtitles: false, checkPacing: true, checkAudio: true },
    photo_dump:       { label: 'Photo Dump / Beat-Sync',       check9x16: false, requireLoop: false, prioritizeSubtitles: false, checkPacing: true, checkAudio: true },
    tutorial_howto:   { label: 'Tutorial / How-To / Listicle', check9x16: true,  requireLoop: false, prioritizeSubtitles: true,  checkPacing: true, checkAudio: true },
    before_after:     { label: 'Before & After / Reveal',      check9x16: true,  requireLoop: true,  prioritizeSubtitles: false, checkPacing: true, checkAudio: true },
    product_ugc:      { label: 'Product / UGC / Brand Ad',     check9x16: true,  requireLoop: false, prioritizeSubtitles: true,  checkPacing: true, checkAudio: true },
    carousel_deck:    { label: 'Carousel / Slide Deck',        check9x16: false, requireLoop: false, prioritizeSubtitles: true,  checkPacing: false, checkAudio: false }
  };

  const state = {
    theme: 'dark',
    entryMode: 'prestep',
    hasUploadedFile: false,
    uploadedFileObj: null,
    mediaType: 'none',
    fileName: '',
    slides: [],
    currentSlide: 0,
    resolution: '',
    duration: 0,
    extractedFrames: [],
    extractedAudioBase64: null,
    aiAudit: null,
    aiErrorReason: '',
    aiScanInProgress: false,
    aiScanComplete: false,
    detectedFormatLabel: 'AI Auto-Detected Reel',
    formatOverride: 'auto',
    contentGoal: 'reach',
    selectedTones: [],
    selectedLang: 'English',
    videoStory: '',
    captionDrafts: [],
    captionStyles: [],
    selectedCaptionIndex: 0,
    finalCaption: '',
    videoInsights: {
      hookDelta: null,
      midRetentionDelta: null,
      timelineCurve: [],
      lightingLabel: 'Balanced lighting',
      uiCollisionRisk: false,
      loopMatchScore: null,
      audioDetected: false
    },
    trialScreenshots: [],
    trialSkipRate: null,
    trialWatchSec: null,
    ratio: '9:16',
    cleanExport: true,
    dmTrigger: false,
    overlayMode: 'safe',
    muted: true,
    seamTesting: false,
    holdingScroll: false,
    sessionUnlocked: false,
    selectedPurpose: '',
    selectedSource: '',
    pendingPostLoginStep: 'viewStep1'
  };

  let funFactTimer = null;

  const $ = (id) => document.getElementById(id);
  const on = (id, event, handler, opts) => {
    const el = $(id);
    if (el) el.addEventListener(event, handler, opts);
  };

  const videoEl = $('previewVideo');
  const imageEl = $('previewImage');
  const deviceShell = $('deviceShell');

  // True one-time scroll reveal observer (unobserves after first view)
  const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.scroll-reveal').forEach((el) => revealObserver.observe(el));

  function getSavedUser() {
    try { return JSON.parse(localStorage.getItem(USER_AUTH_KEY)); } catch (_) { return null; }
  }

  function getCreatorLearningHistory() {
    try {
      const user = getSavedUser();
      const emailKey = (user && user.email ? user.email.toLowerCase() : 'default');
      const all = JSON.parse(localStorage.getItem(CREATOR_MEMORY_KEY) || '{}');
      return Array.isArray(all[emailKey]) ? all[emailKey] : [];
    } catch (_) {
      return [];
    }
  }

  function saveCreatorLearningEntry(entry) {
    try {
      const user = getSavedUser();
      const emailKey = (user && user.email ? user.email.toLowerCase() : 'default');
      const all = JSON.parse(localStorage.getItem(CREATOR_MEMORY_KEY) || '{}');
      const list = Array.isArray(all[emailKey]) ? all[emailKey] : [];
      list.unshift({
        date: new Date().toLocaleDateString(),
        fileName: entry.fileName || state.fileName || 'Untitled Reel',
        format: entry.format || state.detectedFormatLabel,
        storySummary: entry.storySummary || state.videoStory || '',
        ratio: entry.ratio || state.ratio,
        duration: entry.duration ?? state.duration ?? 0,
        skipRate: entry.skipRate ?? null,
        watchSec: entry.watchSec ?? null,
        whatWorked: entry.whatWorked || '',
        whatToImprove: entry.whatToImprove || '',
        nextExperiment: entry.nextExperiment || ''
      });
      all[emailKey] = list.slice(0, 8);
      localStorage.setItem(CREATOR_MEMORY_KEY, JSON.stringify(all));
    } catch (_) {}
  }

  function getActiveRules() {
    if (state.formatOverride && state.formatOverride !== 'auto' && FORMAT_PRESET_RULES[state.formatOverride]) {
      return FORMAT_PRESET_RULES[state.formatOverride];
    }
    const presetKey = state.aiAudit?.formatPreset;
    if (presetKey && FORMAT_PRESET_RULES[presetKey]) {
      return { ...FORMAT_PRESET_RULES[presetKey], label: state.detectedFormatLabel };
    }
    const aiRules = state.aiAudit?.applicableRules;
    if (aiRules && typeof aiRules === 'object') {
      return {
        label: state.detectedFormatLabel,
        check9x16: aiRules.check9x16 !== false && state.ratio === '9:16',
        requireLoop: Boolean(aiRules.requireLoop),
        prioritizeSubtitles: aiRules.prioritizeSubtitles !== false,
        checkPacing: aiRules.checkPacing !== false,
        checkAudio: aiRules.checkAudio !== false
      };
    }
    const isNonVertical = ['4:5', '1:1', '16:9', '1.91:1'].includes(state.ratio);
    return {
      label: state.detectedFormatLabel,
      check9x16: !isNonVertical,
      requireLoop: false,
      prioritizeSubtitles: true,
      checkPacing: true,
      checkAudio: true
    };
  }

  function setTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelectorAll('.theme-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.themeVal === theme);
    });
    try { localStorage.setItem(THEME_KEY, theme); } catch (_) {}
  }

  document.querySelectorAll('.theme-btn').forEach((btn) => {
    btn.addEventListener('click', () => setTheme(btn.dataset.themeVal));
  });

  function startLoadingFunFacts(targetFactElId = 'liveScanFunFact', targetDotId = 'liveScanDot') {
    const factEl = $(targetFactElId);
    const dotEl = $(targetDotId);
    if (dotEl) dotEl.classList.remove('done');
    if (!factEl) return;

    let idx = Math.floor(Math.random() * LOADING_JOKES_AND_FACTS.length);
    factEl.textContent = LOADING_JOKES_AND_FACTS[idx];

    if (funFactTimer) clearInterval(funFactTimer);
    funFactTimer = setInterval(() => {
      idx = (idx + 1) % LOADING_JOKES_AND_FACTS.length;
      factEl.textContent = LOADING_JOKES_AND_FACTS[idx];
    }, 6500);
  }

  function stopLoadingFunFacts(finalSubline, targetFactElId = 'liveScanFunFact', targetDotId = 'liveScanDot') {
    if (funFactTimer) { clearInterval(funFactTimer); funFactTimer = null; }
    const dotEl = $(targetDotId);
    const factEl = $(targetFactElId);
    if (dotEl) dotEl.classList.add('done');
    if (factEl && finalSubline) factEl.textContent = finalSubline;
  }

  function updateStep1ContinueButton() {
    const btn = $('proceedFromStep1Btn');
    if (!btn) return;
    if (!state.hasUploadedFile) {
      btn.disabled = true;
      btn.textContent = 'Upload Media to Unlock Live Preview →';
      return;
    }
    if (state.aiScanInProgress || !state.aiScanComplete) {
      btn.disabled = true;
      btn.textContent = '⏳ AI Analyzing Your Video... Please Wait';
      return;
    }
    btn.disabled = false;
    btn.textContent = '✓ Scan Complete — Open Live Preview & Captions →';
  }

  function renderDirectorSnapshot() {
    const grid = $('directorSnapshotGrid');
    if (!grid) return;
    const snap = state.aiAudit?.directorSnapshot;
    if (!snap || typeof snap !== 'object') {
      grid.hidden = true;
      return;
    }
    const items = [
      { k: 'Setting & Look', v: snap.setting },
      { k: 'Opening Hook Line', v: snap.verbatimHook },
      { k: 'Audio Vibe', v: snap.audioVibe },
      { k: 'Tone & Ending', v: [snap.toneEnergy, snap.endingBeat].filter(Boolean).join(' • ') }
    ].filter((i) => i.v && String(i.v).trim());

    if (!items.length) {
      grid.hidden = true;
      return;
    }
    grid.innerHTML = items.map((i) => `<div class="snapshot-item"><strong>${i.k}</strong>${i.v}</div>`).join('');
    grid.hidden = false;
  }

  function renderActiveRuleChips() {
    const container = $('adaptiveRulesSummary');
    if (!container) return;
    const r = getActiveRules();
    const chips = [
      { label: 'Hook & Safe Zones', active: true },
      { label: r.checkAudio ? 'Audio Check' : 'Audio: N/A', active: r.checkAudio },
      { label: r.check9x16 ? '9:16 Vertical Fit' : '9:16 Fit: N/A (0 Penalty)', active: r.check9x16 },
      { label: r.requireLoop ? 'Seamless Loop' : 'Loop Seam: N/A (0 Penalty)', active: r.requireLoop }
    ];
    container.innerHTML = chips.map((c) =>
      `<span class="rule-chip ${c.active ? 'on' : 'na'}">${c.active ? '✓' : '—'} ${c.label}</span>`
    ).join('');
  }

  async function refreshCaptionsFromEditedStory() {
    const editedStory = ($('aiDetectedStoryInput')?.value || state.videoStory || '').trim();
    const extraTweak = ($('extraTweakInput')?.value || '').trim();
    if (!editedStory && !extraTweak) return;

    const btn = $('updateCaptionsFromEditBtn');
    const badge = $('aiStudioStatusBadge');
    if (btn) { btn.disabled = true; btn.textContent = '🎲 Rolling 3 Fresh Vibes...'; }
    if (badge) badge.textContent = '🤖 WRITING 3 RANDOMIZED, NON-CRINGE CAPTIONS...';

    try {
      const response = await fetch(AI_SCANNER_WORKER_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'rewrite_captions',
          userEditedContext: editedStory,
          originalDetectedStory: state.aiAudit?.detectedStory || '',
          detectedFormat: getActiveRules().label,
          ratio: state.ratio,
          contentGoal: state.contentGoal,
          toneChips: state.selectedTones,
          languageChip: state.selectedLang,
          extraTweak
        })
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload?.error || `HTTP ${response.status}`);

      const parsed = payload?.audit || payload;
      const newCaptions = Array.isArray(parsed?.suggestedCaptions)
        ? parsed.suggestedCaptions.filter((c) => typeof c === 'string' && c.trim())
        : [];
      if (!newCaptions.length) throw new Error('Empty caption response');

      state.captionDrafts = newCaptions;
      state.captionStyles = Array.isArray(parsed?.captionStylesUsed) ? parsed.captionStylesUsed : [];
      state.selectedCaptionIndex = 0;
      state.finalCaption = newCaptions[0];
      if (badge) badge.textContent = '✨ 3 FRESH VIBES READY';
      syncPostLoginAiStudio(true);
    } catch (err) {
      if (badge) badge.textContent = `⚠️ CAPTION ERROR (${err?.message || 'Retry'})`;
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = '🎲 Shuffle 3 Fresh Vibes & Update Captions'; }
    }
  }

  function syncPostLoginAiStudio(forceRender = false) {
    const studioBox = $('aiReviewStudioBox');
    if (!studioBox) return;
    const canReveal = Boolean(state.sessionUnlocked && state.hasUploadedFile);
    studioBox.hidden = !canReveal;
    if (!canReveal) return;

    const storyInput = $('aiDetectedStoryInput');
    const captionBox = $('editableCaptionBox');
    const pillsWrap = $('captionDraftPills');
    const livePhoneCap = $('livePreviewCaptionText');
    const step2Tag = $('step2DetectedTag');

    if (step2Tag) step2Tag.textContent = `STEP 2 OF 4 • ${getActiveRules().label.toUpperCase()} (${state.ratio})`;
    renderActiveRuleChips();
    renderDirectorSnapshot();

    if (!state.videoStory && state.aiAudit?.detectedStory) {
      state.videoStory = state.aiAudit.detectedStory;
    }
    if (storyInput && document.activeElement !== storyInput) {
      storyInput.value = state.videoStory;
    }
    if ($('trialStoryInput') && document.activeElement !== $('trialStoryInput')) {
      $('trialStoryInput').value = state.videoStory;
    }

    if (!state.captionDrafts.length && Array.isArray(state.aiAudit?.suggestedCaptions)) {
      state.captionDrafts = state.aiAudit.suggestedCaptions;
      state.captionStyles = Array.isArray(state.aiAudit?.captionStylesUsed) ? state.aiAudit.captionStylesUsed : [];
    }

    if (pillsWrap) {
      pillsWrap.innerHTML = '';
      state.captionDrafts.forEach((draftText, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'draft-pill' + (idx === state.selectedCaptionIndex ? ' active' : '');
        const styleTag = state.captionStyles[idx] ? `: ${state.captionStyles[idx]}` : '';
        btn.textContent = `Draft ${idx + 1}${styleTag}`;
        btn.addEventListener('click', () => {
          state.selectedCaptionIndex = idx;
          state.finalCaption = draftText;
          if (captionBox) captionBox.value = draftText;
          if (livePhoneCap) livePhoneCap.textContent = draftText.split('\n')[0].slice(0, 95);
          syncPostLoginAiStudio(true);
        });
        pillsWrap.appendChild(btn);
      });
    }

    if (!state.finalCaption && state.captionDrafts[0]) state.finalCaption = state.captionDrafts[0];
    if (captionBox && (forceRender || document.activeElement !== captionBox)) {
      captionBox.value = state.finalCaption;
    }
    if (livePhoneCap && state.finalCaption) {
      livePhoneCap.textContent = state.finalCaption.split('\n')[0].slice(0, 95);
    }
  }

  document.querySelectorAll('#toneChipsGroup .vibe-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      chip.classList.toggle('active');
      const val = chip.dataset.chip;
      if (state.selectedTones.includes(val)) {
        state.selectedTones = state.selectedTones.filter((t) => t !== val);
      } else {
        state.selectedTones.push(val);
      }
    });
  });

  document.querySelectorAll('#langChipsGroup .lang-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('#langChipsGroup .lang-chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      state.selectedLang = chip.dataset.lang;
    });
  });

  on('formatOverrideSelect', 'change', (e) => {
    state.formatOverride = e.target.value || 'auto';
    renderActiveRuleChips();
    const step2Tag = $('step2DetectedTag');
    if (step2Tag) step2Tag.textContent = `STEP 2 OF 4 • ${getActiveRules().label.toUpperCase()} (${state.ratio})`;
  });

  on('contentGoalSelect', 'change', (e) => {
    state.contentGoal = e.target.value || 'reach';
  });

  on('aiDetectedStoryInput', 'input', (e) => {
    state.videoStory = e.target.value;
    if ($('trialStoryInput')) $('trialStoryInput').value = state.videoStory;
  });

  on('updateCaptionsFromEditBtn', 'click', refreshCaptionsFromEditedStory);

  on('editableCaptionBox', 'input', (e) => {
    state.finalCaption = e.target.value;
    state.captionDrafts[state.selectedCaptionIndex] = e.target.value;
  });

  on('copyCaptionBtn', 'click', async () => {
    const text = ($('editableCaptionBox')?.value || '').trim();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      if ($('copyCaptionBtn')) {
        $('copyCaptionBtn').textContent = '✓ Copied!';
        setTimeout(() => { $('copyCaptionBtn').textContent = 'Copy Caption'; }, 1600);
      }
    } catch (_) {}
  });

  function showView(viewId) {
    ['viewPreStep', 'viewStep1', 'viewStep2', 'viewStep3', 'viewStep4'].forEach((id) => {
      const el = $(id);
      if (el) el.hidden = id !== viewId;
    });

    const geoSection = $('geoAboutSection');
    if (geoSection) geoSection.hidden = viewId !== 'viewPreStep';

    const stepper = $('mainStepperBar');
    if (stepper) {
      if (viewId === 'viewPreStep' || state.entryMode === 'trial-direct') {
        stepper.hidden = true;
      } else {
        stepper.hidden = false;
        const map = { viewStep1: 1, viewStep2: 2, viewStep3: 3, viewStep4: 4 };
        const current = map[viewId] || 1;
        ['navStep1', 'navStep2', 'navStep3', 'navStep4'].forEach((navId, idx) => {
          const el = $(navId);
          if (!el) return;
          el.classList.toggle('active', idx + 1 === current);
          el.classList.toggle('done', idx + 1 < current);
        });
      }
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (viewId === 'viewStep1') updateStep1ContinueButton();
    if (viewId === 'viewStep2') {
      if (state.mediaType === 'video' && videoEl) videoEl.play().catch(() => {});
      syncPostLoginAiStudio(true);
    }
    if (viewId === 'viewStep3') {
      const report = buildDetailedAudit();
      if ($('finalScoreValue')) $('finalScoreValue').textContent = report.score;
      const badge = $('finalScoreBadge');
      if (badge) {
        badge.textContent = report.score >= 80 ? 'Strong Retention Setup' : 'Actionable Tweaks Found';
        badge.className = report.score >= 80 ? 'status-pill' : 'status-pill warn';
      }
      renderStep3ScoreNotes(report);
    }
    if (viewId === 'viewStep4') {
      if ($('directTrialMediaBlock')) $('directTrialMediaBlock').hidden = state.hasUploadedFile;
      syncCreatorMemoryBanner();
    }
  }

  function renderStep3ScoreNotes(report) {
    const notesBox = $('adaptiveNotesList');
    if (!notesBox) return;
    const lines = [];
    (report.creativeNotes || []).forEach((n) => lines.push(`<div class="note-item creative"><strong>0-Point Creative Note:</strong> ${n}</div>`));
    if ((report.skippedRules || []).length) {
      lines.push(`<div class="note-item na"><strong>Skipped (N/A — No Penalty):</strong> ${report.skippedRules.join(' • ')}</div>`);
    }
    notesBox.innerHTML = lines.join('');
    notesBox.hidden = lines.length === 0;
  }

  function syncCreatorMemoryBanner() {
    const banner = $('trialPastMemoryBanner');
    const textEl = $('trialPastMemoryText');
    if (!banner || !textEl) return;
    const history = getCreatorLearningHistory();
    if (!history.length) { banner.hidden = true; return; }
    const last = history[0];
    banner.hidden = false;
    textEl.textContent = `Previous Trial Reel (${last.date} • ${last.format}): AI will compare your new video against this to check format changes & retention.`;
  }

  const triggerMainFlow = () => {
    state.entryMode = 'main';
    if (state.sessionUnlocked) showView('viewStep1');
    else { state.pendingPostLoginStep = 'viewStep1'; openGateModal('Sign In to Start Your Pre-Flight Check'); }
  };
  const triggerTrialFlow = () => {
    state.entryMode = 'trial-direct';
    if (state.sessionUnlocked) showView('viewStep4');
    else { state.pendingPostLoginStep = 'viewStep4'; openGateModal('Sign In to Open Trial Insights'); }
  };

  on('brandHomeBtn', 'click', () => { state.entryMode = 'prestep'; showView('viewPreStep'); });
  on('backToPreStepBtn', 'click', () => { state.entryMode = 'prestep'; showView('viewPreStep'); });
  on('chooseMainFlowBtn', 'click', triggerMainFlow);
  on('heroStartBtn', 'click', triggerMainFlow);
  on('chooseTrialFlowBtn', 'click', triggerTrialFlow);
  on('heroTrialBtn', 'click', triggerTrialFlow);

  on('topLoginBtn', 'click', () => {
    const savedUser = getSavedUser();
    if (state.sessionUnlocked) {
      showView('viewStep1');
      return;
    }
    state.pendingPostLoginStep = 'viewStep1';
    openGateModal(savedUser ? `Welcome back, ${(savedUser.name || 'Creator').split(' ')[0]}` : 'Sign In to ScrollTest');
  });

  function setRatio(ratio) {
    state.ratio = ratio;
    const spec = RATIO_SPECS[ratio] || RATIO_SPECS['9:16'];
    if (deviceShell) deviceShell.className = 'device-shell ' + spec.cls;
  }

  on('cleanExportToggle', 'change', (e) => { state.cleanExport = e.target.checked; });
  on('dmTriggerToggle', 'change', (e) => { state.dmTrigger = e.target.checked; });

  function fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const res = String(reader.result || '');
        resolve(res.includes(',') ? res.split(',')[1] : res);
      };
      reader.onerror = () => reject(new Error('Failed to encode file'));
      reader.readAsDataURL(file);
    });
  }

  async function extractStoryboardAndAudio(file) {
    const dur = Math.max(1, (videoEl && videoEl.duration) || 1);
    const frameCount = Math.min(16, Math.max(8, Math.ceil(dur / 4)));
    const framesBase64 = [];

    const offVid = document.createElement('video');
    offVid.muted = true;
    offVid.playsInline = true;
    offVid.preload = 'auto';
    const objUrl = URL.createObjectURL(file);
    offVid.src = objUrl;

    await new Promise((resolve) => {
      const to = setTimeout(resolve, 3500);
      offVid.onloadeddata = () => { clearTimeout(to); resolve(); };
      offVid.onerror = () => { clearTimeout(to); resolve(); };
    });

    const snapCanvas = document.createElement('canvas');
    const vw = offVid.videoWidth || 1080;
    const vh = offVid.videoHeight || 1920;
    snapCanvas.width = 480;
    snapCanvas.height = Math.max(64, Math.round(480 * (vh / Math.max(1, vw))));
    const sCtx = snapCanvas.getContext('2d');

    for (let i = 0; i < frameCount; i++) {
      const t = Math.min(dur - 0.15, (i / Math.max(1, frameCount - 1)) * (dur - 0.2) + 0.1);
      const b64 = await new Promise((resolve) => {
        const to = setTimeout(() => resolve(''), 2400);
        offVid.onseeked = () => {
          clearTimeout(to);
          try {
            sCtx.drawImage(offVid, 0, 0, snapCanvas.width, snapCanvas.height);
            resolve((snapCanvas.toDataURL('image/jpeg', 0.72).split(',')[1] || '').trim());
          } catch (_) { resolve(''); }
        };
        try { offVid.currentTime = Math.max(0.05, t); } catch (_) { clearTimeout(to); resolve(''); }
      });
      if (b64 && b64.length > 200) framesBase64.push({ timestamp: `${t.toFixed(1)}s`, data: b64 });
    }
    URL.revokeObjectURL(objUrl);

    let audioBase64 = null;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        const audioCtx = new AudioCtx();
        const decoded = await audioCtx.decodeAudioData(await file.arrayBuffer());
        audioCtx.close().catch(() => {});
        const targetRate = 8000;
        const maxSamples = Math.min(decoded.length, decoded.sampleRate * 60);
        const step = decoded.sampleRate / targetRate;
        const outLen = Math.floor(maxSamples / step);
        if (outLen > 1000) {
          const chan = decoded.getChannelData(0);
          const wavBuffer = new ArrayBuffer(44 + outLen * 2);
          const view = new DataView(wavBuffer);
          const ws = (o, s) => { for (let i = 0; i < s.length; i++) view.setUint8(o + i, s.charCodeAt(i)); };
          ws(0, 'RIFF'); view.setUint32(4, 36 + outLen * 2, true); ws(8, 'WAVE');
          ws(12, 'fmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true);
          view.setUint16(22, 1, true); view.setUint32(24, targetRate, true);
          view.setUint32(28, targetRate * 2, true); view.setUint16(32, 2, true);
          view.setUint16(34, 16, true); ws(36, 'data'); view.setUint32(40, outLen * 2, true);
          let off = 44;
          for (let i = 0; i < outLen; i++) {
            const s = Math.max(-1, Math.min(1, chan[Math.floor(i * step)] || 0));
            view.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7FFF, true); off += 2;
          }
          const bytes = new Uint8Array(wavBuffer);
          let bin = '';
          for (let i = 0; i < bytes.byteLength; i += 8192) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
          audioBase64 = btoa(bin);
        }
      }
    } catch (_) {}

    state.extractedFrames = framesBase64;
    state.extractedAudioBase64 = audioBase64;
    return { framesBase64, audioBase64 };
  }

  async function runAiMediaAudit(file) {
    const scanBar = $('liveScanPill');
    const scanText = $('liveScanText');
    state.aiAudit = null;
    state.aiErrorReason = '';
    if (!file) return;

    state.aiScanInProgress = true;
    state.aiScanComplete = false;
    updateStep1ContinueButton();

    if (scanBar && scanText) {
      scanBar.hidden = false;
      scanText.textContent = '🤖 AI Director is building your Snapshot & adaptive rules...';
      startLoadingFunFacts('liveScanFunFact', 'liveScanDot');
    }

    try {
      let requestPayload;
      if (file.type.startsWith('video/')) {
        const { framesBase64, audioBase64 } = await extractStoryboardAndAudio(file);
        if (!framesBase64.length) throw new Error('Could not capture keyframes from this video');
        requestPayload = {
          mode: 'storyboard_video',
          frames: framesBase64,
          audioBase64,
          audioMimeType: 'audio/wav',
          fileName: file.name,
          ratio: state.ratio,
          resolution: state.resolution,
          duration: state.duration || 0,
          cleanExport: state.cleanExport,
          dmTrigger: state.dmTrigger
        };
      } else {
        const base64Data = await fileToBase64(file);
        state.extractedFrames = [{ timestamp: '0.0s', data: base64Data }];
        requestPayload = {
          mimeType: file.type || 'image/jpeg',
          data: base64Data,
          fileName: file.name,
          ratio: state.ratio,
          resolution: state.resolution,
          duration: 0,
          cleanExport: state.cleanExport,
          dmTrigger: state.dmTrigger
        };
      }

      const response = await fetch(AI_SCANNER_WORKER_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestPayload)
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload?.error || `HTTP ${response.status}`);

      const parsed = payload?.audit || payload;
      if (!parsed || typeof parsed !== 'object' || !parsed.detectedStory) {
        throw new Error('Worker returned empty audit');
      }

      if (parsed.detectedFormat) state.detectedFormatLabel = parsed.detectedFormat.trim();
      state.aiAudit = parsed;
      state.videoStory = parsed.detectedStory.trim();
      if (Array.isArray(parsed.suggestedCaptions) && parsed.suggestedCaptions.length) {
        state.captionDrafts = parsed.suggestedCaptions;
        state.captionStyles = Array.isArray(parsed.captionStylesUsed) ? parsed.captionStylesUsed : [];
        state.selectedCaptionIndex = 0;
        state.finalCaption = parsed.suggestedCaptions[0];
      }

      if (scanText) {
        const previewReport = buildDetailedAudit();
        scanText.textContent = `✓ AI Adaptive Audit Complete • Score: ${previewReport.score}/100`;
        stopLoadingFunFacts(`Detected: ${state.detectedFormatLabel} (${state.ratio}) — Tap continue!`);
      }
    } catch (err) {
      state.aiErrorReason = err?.message || 'Worker error';
      if (scanText) {
        scanText.textContent = `⚠️ AI Fallback: ${state.aiErrorReason}`;
        stopLoadingFunFacts('You can still continue to Safe-Zone Preview & local scoring.');
      }
    } finally {
      state.aiScanInProgress = false;
      state.aiScanComplete = true;
      updateStep1ContinueButton();
      syncPostLoginAiStudio(true);
    }
  }

  function detectClosestRatio(w, h) {
    const r = w / h;
    const targets = [
      { key: '9:16', val: 9 / 16 }, { key: '3:4', val: 3 / 4 },
      { key: '4:5', val: 4 / 5 }, { key: '1:1', val: 1 },
      { key: '16:9', val: 16 / 9 }, { key: '1.91:1', val: 1.91 }
    ];
    return targets.reduce((best, t) => Math.abs(r - t.val) < Math.abs(r - best.val) ? t : best).key;
  }

  function handleUploadedMediaFiles(files) {
    if (!files.length) return;
    const first = files[0];
    state.hasUploadedFile = true;
    state.uploadedFileObj = first;
    state.fileName = first.name;
    state.aiAudit = null;
    state.videoStory = '';
    state.captionDrafts = [];
    state.captionStyles = [];
    state.finalCaption = '';
    state.formatOverride = 'auto';
    if ($('dropZone')) $('dropZone').classList.add('has-file');

    if (first.type.startsWith('video/')) {
      state.mediaType = 'video';
      state.slides = [];
      if ($('carouselHud')) $('carouselHud').hidden = true;
      if ($('swipeTestBtn')) $('swipeTestBtn').hidden = true;
      if (imageEl) imageEl.hidden = true;
      if (videoEl) {
        videoEl.hidden = false;
        videoEl.src = URL.createObjectURL(first);
        videoEl.muted = state.muted;
        videoEl.onloadedmetadata = () => {
          state.resolution = `${videoEl.videoWidth} × ${videoEl.videoHeight} px`;
          state.duration = videoEl.duration || 0;
          const r = detectClosestRatio(videoEl.videoWidth, videoEl.videoHeight);
          setRatio(r);
          if ($('uploadTitleText')) $('uploadTitleText').textContent = `✓ Video Uploaded: ${first.name}`;
          if ($('uploadSubText')) $('uploadSubText').textContent = `${state.resolution} (${r}) • ${state.duration.toFixed(1)}s`;
          if ($('trialVideoTitleText')) $('trialVideoTitleText').textContent = `✓ Trial Reel Attached: ${first.name}`;
          runAiMediaAudit(first);
        };
      }
    } else if (first.type.startsWith('image/')) {
      const imgs = files.filter((f) => f.type.startsWith('image/')).slice(0, 20);
      state.mediaType = 'carousel';
      state.slides = imgs.map((f) => ({ url: URL.createObjectURL(f), name: f.name }));
      state.currentSlide = 0;
      if (videoEl) { videoEl.pause(); videoEl.hidden = true; }
      if (imageEl) imageEl.hidden = false;
      if ($('carouselHud')) $('carouselHud').hidden = imgs.length <= 1;
      if ($('swipeTestBtn')) $('swipeTestBtn').hidden = imgs.length <= 1;
      if ($('uploadTitleText')) $('uploadTitleText').textContent = `✓ ${imgs.length} Photo(s) Uploaded`;
      showSlide(0);
      runAiMediaAudit(imgs[0]);
    }
  }

  on('mediaInput', 'change', (e) => handleUploadedMediaFiles(Array.from(e.target.files || [])));
  on('trialDirectVideoInput', 'change', (e) => handleUploadedMediaFiles(Array.from(e.target.files || [])));

  function showSlide(idx) {
    if (!state.slides.length || !imageEl) return;
    state.currentSlide = (idx + state.slides.length) % state.slides.length;
    imageEl.src = state.slides[state.currentSlide].url;
    if ($('slideCounterPill')) $('slideCounterPill').textContent = `${state.currentSlide + 1} / ${state.slides.length}`;
  }

  function renderTrialScreenshotsGrid() {
    const grid = $('trialScreenshotsPreviewGrid');
    if ($('trialScreenshotCountChip')) $('trialScreenshotCountChip').textContent = `${state.trialScreenshots.length} / 5 added`;
    if (!state.trialScreenshots.length) { if (grid) grid.hidden = true; return; }
    if (grid) {
      grid.hidden = false;
      grid.innerHTML = '';
      state.trialScreenshots.forEach((ss, idx) => {
        const card = document.createElement('div');
        card.className = 'ss-thumb-card';
        card.innerHTML = `<img src="${ss.dataUrl}" alt="Insights ${idx + 1}" /><button type="button" class="ss-remove-btn">×</button><span class="ss-num-tag">SS ${idx + 1}</span>`;
        card.querySelector('.ss-remove-btn').addEventListener('click', (ev) => {
          ev.preventDefault(); ev.stopPropagation();
          state.trialScreenshots.splice(idx, 1);
          renderTrialScreenshotsGrid();
        });
        grid.appendChild(card);
      });
    }
  }

  on('trialScreenshotInput', 'change', async (e) => {
    const incoming = Array.from(e.target.files || []).filter((f) => f.type.startsWith('image/'));
    for (const file of incoming.slice(0, Math.max(0, 5 - state.trialScreenshots.length))) {
      const dataUrl = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(file);
      });
      if (dataUrl) state.trialScreenshots.push({ name: file.name, dataUrl });
    }
    e.target.value = '';
    renderTrialScreenshotsGrid();
  });

  const gateModal = $('gateModal'), loginView = $('loginView'), registerForm = $('registerForm');

  on('proceedFromStep1Btn', 'click', () => {
    if (!state.hasUploadedFile || state.aiScanInProgress) return;
    if (state.sessionUnlocked) showView('viewStep2');
    else { state.pendingPostLoginStep = 'viewStep2'; openGateModal('Sign In to Unlock Preview & AI Captions'); }
  });

  function openGateModal(titleText) {
    const savedUser = getSavedUser();
    if (gateModal) gateModal.hidden = false;
    if ($('gateStepTag')) $('gateStepTag').textContent = 'SIGN IN';
    if ($('gateModalTitle')) $('gateModalTitle').textContent = titleText || 'Sign In to Continue';
    if (loginView) loginView.hidden = false;
    if (registerForm) registerForm.hidden = true;
    if ($('loginEmailInput')) $('loginEmailInput').value = savedUser ? (savedUser.email || '') : '';
  }

  function showRegisterStep(stepNum) {
    if (loginView) loginView.hidden = true;
    if (registerForm) registerForm.hidden = false;
    if ($('regStep1')) $('regStep1').hidden = stepNum !== 1;
    if ($('regStep2')) $('regStep2').hidden = stepNum !== 2;
    if ($('regStep3')) $('regStep3').hidden = stepNum !== 3;
  }

  on('closeGateBtn', 'click', () => { if (gateModal) gateModal.hidden = true; });
  on('switchToRegisterBtn', 'click', () => showRegisterStep(1));
  on('switchToLoginBtn', 'click', () => openGateModal('Sign In to Continue'));
  on('backToStep1Btn', 'click', () => showRegisterStep(1));

  document.querySelectorAll('#purposeChoices .choice-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#purposeChoices .choice-pill').forEach((b) => b.classList.remove('selected'));
      btn.classList.add('selected');
      state.selectedPurpose = btn.dataset.val;
    });
  });

  document.querySelectorAll('#sourceChoices .select-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#sourceChoices .select-pill').forEach((b) => b.classList.remove('selected'));
      btn.classList.add('selected');
      state.selectedSource = btn.dataset.val;
    });
  });

  on('toStep2Btn', 'click', () => {
    if (!state.selectedPurpose || !state.selectedSource) { if ($('step1Error')) $('step1Error').hidden = false; return; }
    if ($('step1Error')) $('step1Error').hidden = true;
    showRegisterStep(2);
  });

  on('registerForm', 'submit', async (e) => {
    e.preventDefault();
    const name = ($('regNameInput')?.value || '').trim();
    const email = ($('regEmailInput')?.value || '').trim();
    const creatorOrAgency = ($('regOrgInput')?.value || '').trim();
    const password = $('regPasswordInput')?.value || '';
    if (!name || !email || !creatorOrAgency || password.length < 4) {
      if ($('step2Error')) { $('step2Error').textContent = 'Complete all fields (4+ char password).'; $('step2Error').hidden = false; }
      return;
    }
    localStorage.setItem(USER_AUTH_KEY, JSON.stringify({ name, email, creatorOrAgency, password, purpose: state.selectedPurpose, source: state.selectedSource }));
    try {
      await fetch(FORMSPREE_URL, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ tool: 'ScrollTest', name, email, creator_or_agency: creatorOrAgency })
      });
    } catch (_) {}
    state.sessionUnlocked = true;
    if ($('userBadgeTag')) { $('userBadgeTag').textContent = `Hi, ${name.split(' ')[0]}`; $('userBadgeTag').hidden = false; }
    if ($('topLoginBtn')) $('topLoginBtn').textContent = 'Open Studio →';
    showRegisterStep(3);
  });

  on('loginView', 'submit', (e) => {
    e.preventDefault();
    const saved = getSavedUser();
    const email = ($('loginEmailInput')?.value || '').trim().toLowerCase();
    const pass = $('loginPasswordInput')?.value || '';
    if (!saved || saved.email.toLowerCase() !== email || saved.password !== pass) {
      if ($('loginErrorText')) { $('loginErrorText').textContent = 'Invalid email or password for this device.'; $('loginErrorText').hidden = false; }
      return;
    }
    state.sessionUnlocked = true;
    if ($('userBadgeTag')) { $('userBadgeTag').textContent = `Hi, ${(saved.name || 'Creator').split(' ')[0]}`; $('userBadgeTag').hidden = false; }
    if ($('topLoginBtn')) $('topLoginBtn').textContent = 'Open Studio →';
    if (gateModal) gateModal.hidden = true;
    showView(state.pendingPostLoginStep || 'viewStep1');
  });

  on('finishRegToPreviewBtn', 'click', () => {
    if (gateModal) gateModal.hidden = true;
    showView(state.pendingPostLoginStep || 'viewStep1');
  });

  function setOverlayMode(mode) {
    state.overlayMode = mode;
    if ($('overlaySafeBtn')) $('overlaySafeBtn').classList.toggle('active', mode === 'safe');
    if ($('overlayGridBtn')) $('overlayGridBtn').classList.toggle('active', mode === 'grid');
    if ($('overlayCleanBtn')) $('overlayCleanBtn').classList.toggle('active', mode === 'clean');
    if ($('igUiLayer')) $('igUiLayer').style.opacity = mode === 'clean' ? '0' : '1';
    if ($('gridCropGuide')) $('gridCropGuide').hidden = mode !== 'grid';
  }

  on('overlaySafeBtn', 'click', () => setOverlayMode('safe'));
  on('overlayGridBtn', 'click', () => setOverlayMode('grid'));
  on('overlayCleanBtn', 'click', () => setOverlayMode('clean'));

  on('muteToggleBtn', 'click', () => {
    state.muted = !state.muted;
    if (videoEl) videoEl.muted = state.muted;
    if ($('muteToggleBtn')) $('muteToggleBtn').textContent = state.muted ? 'Muted' : 'Sound On';
    if ($('audioStateBadge')) $('audioStateBadge').textContent = state.muted ? 'MUTED' : 'SOUND ON';
  });

  on('loopSeamBtn', 'click', () => {
    state.seamTesting = !state.seamTesting;
    if (state.seamTesting && videoEl && videoEl.duration > 3) {
      videoEl.currentTime = Math.max(0, videoEl.duration - 2);
      videoEl.play().catch(() => {});
    }
  });

  on('prevSlideBtn', 'click', () => showSlide(state.currentSlide - 1));
  on('nextSlideBtn', 'click', () => showSlide(state.currentSlide + 1));
  on('swipeTestBtn', 'click', () => { showSlide(0); setTimeout(() => showSlide(1), 1000); });

  on('backToSetupBtn', 'click', () => showView('viewStep1'));
  on('goToScoreBtn', 'click', () => showView('viewStep3'));
  on('backToPreviewBtn', 'click', () => showView('viewStep2'));
  on('startNewTestBtn', 'click', () => showView('viewStep1'));
  on('goToStep4TrialBtn', 'click', () => showView('viewStep4'));
  on('backFromTrialBtn', 'click', () => showView(state.entryMode === 'trial-direct' ? 'viewPreStep' : 'viewStep3'));

  on('trialSkipInput', 'input', (e) => { const v = parseFloat(e.target.value); state.trialSkipRate = isNaN(v) ? null : v; });
  on('trialWatchSecInput', 'input', (e) => { const v = parseFloat(e.target.value); state.trialWatchSec = isNaN(v) ? null : v; });

  function computeAdaptiveWeightedScore(scoresByCategory, activeRules, fallbackScore) {
    const weights = [];
    if (scoresByCategory && typeof scoresByCategory === 'object') {
      if (typeof scoresByCategory.hook === 'number') weights.push({ val: scoresByCategory.hook, w: 30 });
      if (typeof scoresByCategory.safeZones === 'number') weights.push({ val: scoresByCategory.safeZones, w: 25 });
      if (activeRules.checkAudio && typeof scoresByCategory.audio === 'number') weights.push({ val: scoresByCategory.audio, w: 20 });
      if (activeRules.checkPacing && typeof scoresByCategory.pacing === 'number') weights.push({ val: scoresByCategory.pacing, w: 15 });
      if (activeRules.requireLoop && typeof scoresByCategory.loop === 'number') weights.push({ val: scoresByCategory.loop, w: 10 });
      if (activeRules.check9x16 && typeof scoresByCategory.framing9x16 === 'number') weights.push({ val: scoresByCategory.framing9x16, w: 10 });
    }
    if (!weights.length) return fallbackScore;
    const totalW = weights.reduce((a, i) => a + i.w, 0);
    return Math.round(weights.reduce((a, i) => a + i.val * i.w, 0) / Math.max(1, totalW));
  }

  function buildDetailedAudit() {
    const activeRules = getActiveRules();
    const ai = state.aiAudit;
    const skippedRules = [];
    const creativeNotes = Array.isArray(ai?.creativeNotes) ? ai.creativeNotes.slice() : [];
    if (!activeRules.check9x16) skippedRules.push(`9:16 Framing (${state.ratio} intentional)`);
    if (!activeRules.requireLoop) skippedRules.push('Loop Seam (not required)');
    if (!activeRules.checkAudio) skippedRules.push('Audio Track (carousel/silent)');

    let score = computeAdaptiveWeightedScore(ai?.scoresByCategory, activeRules, ai?.overallScore ?? 82);
    if (!state.cleanExport) score -= 15;
    score = Math.max(0, Math.min(100, score));

    return {
      score,
      skippedRules,
      creativeNotes,
      editorNotes: Array.isArray(ai?.editorBrief) && ai.editorBrief.length ? ai.editorBrief : ['Keep subtitles above bottom 28% UI safe zone.']
    };
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function pickReportTheme(formatPreset, formatLabel) {
    const map = {
      letterbox_cinema: { accent: '#f59e0b', accent2: '#ea580c', glow: 'rgba(245,158,11,0.22)', tag: 'CINEMA / RECAP EDITION' },
      comedy_skit:      { accent: '#fb7185', accent2: '#f43f5e', glow: 'rgba(251,113,133,0.22)', tag: 'COMEDY & PACING EDITION' },
      tutorial_howto:   { accent: '#34d399', accent2: '#059669', glow: 'rgba(52,211,153,0.20)', tag: 'TUTORIAL / VALUE EDITION' },
      product_ugc:      { accent: '#38bdf8', accent2: '#0284c7', glow: 'rgba(56,189,248,0.20)', tag: 'UGC / CONVERSION EDITION' },
      visual_loop:      { accent: '#22d3ee', accent2: '#6366f1', glow: 'rgba(34,211,238,0.20)', tag: 'LOOP & AESTHETIC EDITION' },
      photo_dump:       { accent: '#e879f9', accent2: '#9333ea', glow: 'rgba(232,121,249,0.20)', tag: 'PHOTO DUMP / RECAP EDITION' },
      talking_head:     { accent: '#a78bfa', accent2: '#7c3aed', glow: 'rgba(167,139,250,0.22)', tag: 'HOOK & RETENTION EDITION' },
      mini_vlog:        { accent: '#818cf8', accent2: '#c084fc', glow: 'rgba(129,140,248,0.22)', tag: 'STORY & VLOG EDITION' },
      before_after:     { accent: '#fbbf24', accent2: '#10b981', glow: 'rgba(251,191,36,0.20)', tag: 'TRANSFORMATION EDITION' },
      carousel_deck:    { accent: '#f472b6', accent2: '#8b5cf6', glow: 'rgba(244,114,182,0.20)', tag: 'CAROUSEL DECK EDITION' },
      trial_insights:   { accent: '#34d399', accent2: '#0ea5e9', glow: 'rgba(52,211,153,0.22)', tag: 'TRIAL REEL INSIGHTS' }
    };
    const key = String(formatPreset || '').toLowerCase();
    if (map[key]) return map[key];
    if (/recap|year|montage|cinema|letterbox/i.test(formatLabel || '')) return map.letterbox_cinema;
    return map.mini_vlog;
  }

  function downloadTailoredHtmlReport(reportData = {}) {
    const {
      fileName = 'ScrollTest-Video',
      ratio = '9:16',
      resolution = '',
      duration = 0,
      overallScore = 0,
      detectedFormat = 'Instagram Reel',
      formatPreset = 'mini_vlog',
      detectedStory = '',
      directorSnapshot = {},
      scoresByCategory = {},
      skippedRules = [],
      suggestedCaptions = [],
      captionStylesUsed = [],
      finalCaption = '',
      creativeNotes = [],
      editorBrief = [],
      frames = [],
      isTrial = false,
      trialDiagnosis = null,
      trialSkipRate = null,
      trialWatchSec = null
    } = reportData;

    const theme = pickReportTheme(isTrial ? 'trial_insights' : formatPreset, detectedFormat);
    const safeScore = Math.max(0, Math.min(100, Number(overallScore) || 0));
    const ringRadius = 68;
    const ringCircumference = 2 * Math.PI * ringRadius;
    const ringOffset = ringCircumference * (1 - safeScore / 100);

    const categoryLabels = {
      hook: '3s Muted Hook',
      safeZones: 'UI Safe Zones',
      audio: 'Audio & Vibe',
      pacing: 'Pacing & Cuts',
      loop: 'Seamless Loop',
      framing9x16: '9:16 Fit'
    };

    const categoryRowsHtml = Object.entries(scoresByCategory || {})
      .filter(([, val]) => typeof val === 'number' && !Number.isNaN(val))
      .map(([key, val]) => {
        const pct = Math.max(0, Math.min(100, Number(val)));
        const label = categoryLabels[key] || key;
        const barColor = pct >= 85 ? '#34d399' : pct >= 70 ? theme.accent : '#fb7185';
        return '<div class="metric-row"><div class="metric-meta"><span>' + escapeHtml(label) + '</span><strong>' + pct + '/100</strong></div><div class="bar-track"><div class="bar-fill" data-target="' + pct + '%" style="width:0%;background:' + barColor + ';"></div></div></div>';
      }).join('');

    const storyboardHtml = (frames || [])
      .filter((f) => f && f.data)
      .slice(0, 12)
      .map((f, idx) => '<figure class="frame-card reveal" style="--delay:' + Math.min(idx * 45, 360) + 'ms"><img src="data:image/jpeg;base64,' + f.data + '" alt="Frame at ' + escapeHtml(f.timestamp) + '" loading="lazy" /><figcaption>' + escapeHtml(f.timestamp || '#' + (idx + 1)) + '</figcaption></figure>')
      .join('');

    const captionsToShow = suggestedCaptions.length ? suggestedCaptions : (finalCaption ? [finalCaption] : []);
    const captionsHtml = captionsToShow.map((cap, idx) => {
      const styleLabel = captionStylesUsed[idx] || (finalCaption && cap === finalCaption ? 'Finalized Caption' : 'Draft ' + (idx + 1));
      return '<div class="caption-card reveal" style="--delay:' + (idx * 90) + 'ms"><div class="caption-head"><span class="pill">' + escapeHtml(styleLabel) + '</span><button class="copy-btn" type="button" onclick="copyCaption(this)">Copy</button></div><p class="caption-text">' + escapeHtml(cap).replace(/\n/g, '<br>') + '</p></div>';
    }).join('');

    const notesHtml = (creativeNotes || []).map((n) => '<li>' + escapeHtml(n) + '</li>').join('');
    const skippedHtml = (skippedRules || []).length
      ? '<p class="skipped-note"><strong>Skipped (N/A — 0 Penalty):</strong> ' + escapeHtml(skippedRules.join(' • ')) + '</p>'
      : '';
    const briefHtml = (editorBrief || []).map((b, i) => '<li><span class="step-num">' + String(i + 1).padStart(2, '0') + '</span><span>' + escapeHtml(b) + '</span></li>').join('');

    const trialSectionHtml = isTrial && trialDiagnosis
      ? '<section class="section reveal"><h2 class="section-title">Trial Reel Diagnosis</h2><div class="snap-grid">' +
        '<div class="snap-card"><div class="snap-k">Verdict</div><div class="snap-v">' + escapeHtml(trialDiagnosis.headlineVerdict || 'Cold-Audience Evaluation') + '</div></div>' +
        '<div class="snap-card"><div class="snap-k">Metrics Logged</div><div class="snap-v">Skip Rate: ' + (trialSkipRate ?? 'N/A') + '% • Avg Watch: ' + (trialWatchSec ?? 'N/A') + 's</div></div>' +
        '<div class="snap-card"><div class="snap-k">Summary</div><div class="snap-v">' + escapeHtml(trialDiagnosis.formatComparisonSummary || '') + '</div></div>' +
        '<div class="snap-card"><div class="snap-k">Next Experiment</div><div class="snap-v">' + escapeHtml(trialDiagnosis.nextExperimentForCreator || '') + '</div></div>' +
        '</div></section>'
      : '';

    const createdDate = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    const cleanFileName = String(fileName || 'ScrollTest-Report').replace(/\.[^/.]+$/, '');
    const openScript = '<scr' + 'ipt>';
    const closeScript = '</scr' + 'ipt>';

    const htmlDoc =
      '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" />' +
      '<title>ScrollTest Report — ' + escapeHtml(cleanFileName) + '</title>' +
      '<style>' +
      ':root{--bg:#09090f;--surface:#12121d;--surface-2:#181827;--border:rgba(255,255,255,0.09);--text:#f5f5fa;--muted:#9ca3b8;--accent:' + theme.accent + ';--accent-2:' + theme.accent2 + ';--glow:' + theme.glow + ';}' +
      '*{box-sizing:border-box;margin:0;padding:0;}html{scroll-behavior:smooth;}' +
      'body{font-family:Inter,ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:radial-gradient(circle at 12% 8%,var(--glow),transparent 40%),radial-gradient(circle at 88% 35%,rgba(99,102,241,0.14),transparent 36%),var(--bg);color:var(--text);line-height:1.55;padding-bottom:80px;}' +
      '.wrap{max-width:980px;margin:0 auto;padding:28px 20px;}' +
      '.reveal{opacity:0;transform:translateY(28px) scale(0.985);transition:opacity 0.65s cubic-bezier(.22,1,.36,1),transform 0.65s cubic-bezier(.22,1,.36,1);transition-delay:var(--delay,0ms);will-change:opacity,transform;}' +
      '.reveal.is-revealed{opacity:1;transform:translateY(0) scale(1);}' +
      '.topbar{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 18px;border:1px solid var(--border);border-radius:999px;background:rgba(18,18,29,0.78);backdrop-filter:blur(12px);position:sticky;top:14px;z-index:20;margin-bottom:30px;}' +
      '.brand{font-weight:800;display:flex;align-items:center;gap:8px;}' +
      '.brand-dot{width:10px;height:10px;border-radius:50%;background:linear-gradient(135deg,var(--accent),var(--accent-2));box-shadow:0 0 12px var(--accent);}' +
      '.print-btn{border:1px solid var(--border);background:var(--surface-2);color:var(--text);padding:7px 14px;border-radius:999px;font-size:12px;font-weight:600;cursor:pointer;}' +
      '.hero{display:grid;grid-template-columns:1.35fr 0.65fr;gap:28px;align-items:center;padding:36px;border-radius:26px;background:linear-gradient(145deg,rgba(255,255,255,0.045),rgba(255,255,255,0.015));border:1px solid var(--border);box-shadow:0 24px 60px rgba(0,0,0,0.45);margin-bottom:28px;}' +
      '.eyebrow{display:inline-block;font-size:11px;font-weight:700;letter-spacing:0.14em;color:var(--accent);text-transform:uppercase;margin-bottom:12px;}' +
      'h1{font-size:clamp(26px,4vw,38px);line-height:1.12;letter-spacing:-0.03em;margin-bottom:12px;}' +
      '.hero-story{color:var(--muted);font-size:15px;margin-bottom:18px;}' +
      '.meta-strip{display:flex;flex-wrap:wrap;gap:8px;}' +
      '.pill{display:inline-flex;align-items:center;font-size:12px;font-weight:600;padding:5px 11px;border-radius:999px;border:1px solid var(--border);background:rgba(255,255,255,0.04);color:var(--text);}' +
      '.ring-box{display:grid;place-items:center;position:relative;}' +
      '.ring-svg{width:176px;height:176px;transform:rotate(-90deg);}' +
      '.ring-bg{fill:none;stroke:rgba(255,255,255,0.08);stroke-width:12;}' +
      '.ring-fg{fill:none;stroke:url(#scoreGrad);stroke-width:12;stroke-linecap:round;stroke-dasharray:' + ringCircumference + ';stroke-dashoffset:' + ringCircumference + ';transition:stroke-dashoffset 1.2s cubic-bezier(.22,1,.36,1);}' +
      '.ring-label{position:absolute;text-align:center;}' +
      '.ring-num{font-size:42px;font-weight:800;line-height:1;letter-spacing:-0.04em;}' +
      '.ring-sub{font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:0.1em;margin-top:4px;}' +
      '.section{margin-bottom:26px;padding:26px;border-radius:22px;background:var(--surface);border:1px solid var(--border);}' +
      '.section-title{font-size:18px;font-weight:700;margin-bottom:16px;display:flex;align-items:center;gap:10px;}' +
      '.section-title::before{content:"";width:4px;height:18px;border-radius:4px;background:linear-gradient(180deg,var(--accent),var(--accent-2));}' +
      '.snap-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:14px;}' +
      '.snap-card{padding:16px;border-radius:16px;background:var(--surface-2);border:1px solid var(--border);}' +
      '.snap-k{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:var(--accent);margin-bottom:6px;}' +
      '.snap-v{font-size:14px;color:var(--text);}' +
      '.metric-row{margin-bottom:14px;}.metric-row:last-child{margin-bottom:0;}' +
      '.metric-meta{display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px;}' +
      '.bar-track{height:10px;border-radius:999px;background:rgba(255,255,255,0.07);overflow:hidden;}' +
      '.bar-fill{height:100%;border-radius:999px;transition:width 1s cubic-bezier(.22,1,.36,1);}' +
      '.skipped-note{margin-top:14px;font-size:13px;color:var(--muted);}' +
      '.filmstrip{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:12px;}' +
      '.frame-card{border-radius:12px;overflow:hidden;border:1px solid var(--border);background:#000;}' +
      '.frame-card img{width:100%;height:120px;object-fit:cover;display:block;}' +
      '.frame-card figcaption{font-size:11px;color:var(--muted);text-align:center;padding:5px;background:rgba(18,18,29,0.95);}' +
      '.captions-grid{display:grid;grid-template-columns:1fr;gap:12px;}' +
      '.caption-card{padding:16px;border-radius:16px;background:var(--surface-2);border:1px solid var(--border);}' +
      '.caption-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;}' +
      '.copy-btn{font-size:11px;font-weight:600;color:var(--text);background:transparent;border:1px solid var(--border);padding:4px 10px;border-radius:999px;cursor:pointer;}' +
      '.caption-text{font-size:14px;color:var(--text);}' +
      '.notes-list{padding-left:18px;color:var(--muted);font-size:14px;}.notes-list li{margin-bottom:8px;}' +
      '.brief-list{list-style:none;display:grid;gap:10px;}' +
      '.brief-list li{display:flex;align-items:flex-start;gap:12px;padding:12px 14px;border-radius:12px;background:var(--surface-2);border:1px solid var(--border);font-size:14px;}' +
      '.step-num{font-size:12px;font-weight:800;color:var(--accent);}' +
      'footer{text-align:center;color:var(--muted);font-size:12px;margin-top:24px;}' +
      '@media(max-width:720px){.hero{grid-template-columns:1fr;text-align:center;padding:26px 20px;}.meta-strip{justify-content:center;}.snap-grid{grid-template-columns:1fr;}}' +
      '@media print{body{background:#fff!important;color:#111!important;padding:0;}.topbar,.copy-btn{display:none!important;}.reveal{opacity:1!important;transform:none!important;}.section,.hero,.snap-card,.caption-card,.brief-list li{background:#fff!important;color:#111!important;border-color:#ddd!important;box-shadow:none!important;}}' +
      '</style></head><body><div class="wrap">' +
      '<header class="topbar"><div class="brand"><span class="brand-dot"></span>ScrollTest Studio Report</div><button class="print-btn" type="button" onclick="window.print()">Save as PDF / Print</button></header>' +
      '<section class="hero reveal is-revealed"><div><span class="eyebrow">' + escapeHtml(theme.tag) + '</span><h1>' + escapeHtml(detectedFormat) + '</h1><p class="hero-story">' + escapeHtml(detectedStory || 'Tailored pre-flight retention & creative audit generated from your uploaded video frames and audio track.') + '</p><div class="meta-strip"><span class="pill">' + escapeHtml(ratio) + '</span>' + (resolution ? '<span class="pill">' + escapeHtml(resolution) + '</span>' : '') + '<span class="pill">' + Number(duration || 0).toFixed(1) + 's</span><span class="pill">' + escapeHtml(createdDate) + '</span></div></div>' +
      (!isTrial ? '<div class="ring-box"><svg class="ring-svg" viewBox="0 0 160 160"><defs><linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="' + theme.accent + '"/><stop offset="100%" stop-color="' + theme.accent2 + '"/></linearGradient></defs><circle class="ring-bg" cx="80" cy="80" r="' + ringRadius + '"/><circle class="ring-fg" id="scoreRing" cx="80" cy="80" r="' + ringRadius + '" data-offset="' + ringOffset + '"/></svg><div class="ring-label"><div class="ring-num">' + safeScore + '</div><div class="ring-sub">Overall Score</div></div></div>' : '') +
      '</section>' +
      trialSectionHtml +
      '<section class="section reveal"><h2 class="section-title">Director\'s Snapshot</h2><div class="snap-grid">' +
      '<div class="snap-card"><div class="snap-k">Setting &amp; Visuals</div><div class="snap-v">' + escapeHtml(directorSnapshot.setting || 'Not detected') + '</div></div>' +
      '<div class="snap-card"><div class="snap-k">Opening Hook Line</div><div class="snap-v">' + escapeHtml(directorSnapshot.verbatimHook || 'Not detected') + '</div></div>' +
      '<div class="snap-card"><div class="snap-k">Audio Vibe &amp; Song</div><div class="snap-v">' + escapeHtml(directorSnapshot.audioVibe || 'Not detected') + '</div></div>' +
      '<div class="snap-card"><div class="snap-k">Tone &amp; Ending Beat</div><div class="snap-v">' + escapeHtml([directorSnapshot.toneEnergy, directorSnapshot.endingBeat].filter(Boolean).join(' • ') || 'Not detected') + '</div></div>' +
      '</div></section>' +
      (categoryRowsHtml ? '<section class="section reveal"><h2 class="section-title">Score Breakdown</h2>' + categoryRowsHtml + skippedHtml + '</section>' : (skippedHtml ? '<section class="section reveal"><h2 class="section-title">Rules Applied</h2>' + skippedHtml + '</section>' : '')) +
      (storyboardHtml ? '<section class="section reveal"><h2 class="section-title">Sampled Storyboard Strip</h2><div class="filmstrip">' + storyboardHtml + '</div></section>' : '') +
      (captionsHtml ? '<section class="section reveal"><h2 class="section-title">Tailored Caption Drafts</h2><div class="captions-grid">' + captionsHtml + '</div></section>' : '') +
      (notesHtml ? '<section class="section reveal"><h2 class="section-title">Creative Notes</h2><ul class="notes-list">' + notesHtml + '</ul></section>' : '') +
      (briefHtml ? '<section class="section reveal"><h2 class="section-title">Editor Action Brief</h2><ul class="brief-list">' + briefHtml + '</ul></section>' : '') +
      '<footer>Generated by ScrollTest • Tailored to ' + escapeHtml(cleanFileName) + '</footer></div>' +
      openScript +
      'function copyCaption(btn){var t=btn.closest(".caption-card").querySelector(".caption-text").innerText;navigator.clipboard.writeText(t).then(function(){btn.textContent="Copied ✓";setTimeout(function(){btn.textContent="Copy";},1500);});}' +
      'requestAnimationFrame(function(){var r=document.getElementById("scoreRing");if(r)r.style.strokeDashoffset=r.dataset.offset;});' +
      'var obs=new IntersectionObserver(function(entries,o){entries.forEach(function(e){if(!e.isIntersecting)return;var el=e.target;el.classList.add("is-revealed");el.querySelectorAll(".bar-fill").forEach(function(b){b.style.width=b.dataset.target;});o.unobserve(el);});},{threshold:0.14});' +
      'document.querySelectorAll(".reveal:not(.is-revealed)").forEach(function(el){obs.observe(el);});' +
      closeScript + '</body></html>';

    const blob = new Blob([htmlDoc], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = cleanFileName + '-' + (isTrial ? 'Trial-Insights' : 'ScrollTest-Report') + '.html';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  on('downloadDetailedPdfBtn', 'click', () => {
    const report = buildDetailedAudit();
    downloadTailoredHtmlReport({
      fileName: state.fileName || 'ScrollTest-Reel',
      ratio: state.ratio,
      resolution: state.resolution,
      duration: state.duration,
      overallScore: report.score,
      detectedFormat: getActiveRules().label,
      formatPreset: state.formatOverride !== 'auto' ? state.formatOverride : (state.aiAudit?.formatPreset || 'mini_vlog'),
      detectedStory: state.videoStory || state.aiAudit?.detectedStory || '',
      directorSnapshot: state.aiAudit?.directorSnapshot || {},
      scoresByCategory: state.aiAudit?.scoresByCategory || {},
      skippedRules: report.skippedRules,
      suggestedCaptions: state.captionDrafts,
      captionStylesUsed: state.captionStyles,
      finalCaption: state.finalCaption,
      creativeNotes: report.creativeNotes,
      editorBrief: report.editorNotes,
      frames: state.extractedFrames,
      isTrial: false
    });
  });

  on('downloadTrialDiagnosisPdfBtn', 'click', async () => {
    if (!state.hasUploadedFile) { if ($('trialStepError')) { $('trialStepError').textContent = 'Attach your Trial Reel video first.'; $('trialStepError').hidden = false; } return; }
    if ($('trialStepError')) $('trialStepError').hidden = true;
    const btn = $('downloadTrialDiagnosisPdfBtn'), load = $('trialAnalyzeLoadingCard');
    if (btn) btn.disabled = true;
    if (load) { load.hidden = false; startLoadingFunFacts('trialAnalyzeFunFact'); }

    const pastHistory = getCreatorLearningHistory();
    let diagnosis = {
      formatComparisonTag: pastHistory.length ? 'TRIAL COMPARISON' : 'FIRST TRIAL BASELINE',
      headlineVerdict: state.trialSkipRate !== null && state.trialSkipRate > 60 ? 'High 3s Hook Drop-Off' : 'Strong Cold-Audience Hold',
      formatComparisonSummary: 'Evaluated on cold-audience retention metrics.',
      nextExperimentForCreator: 'Test a tighter opening cut on your next Trial Reel.'
    };

    try {
      const response = await fetch(AI_SCANNER_WORKER_URL, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'trial_insights',
          screenshots: [],
          videoFrames: state.extractedFrames.slice(0, 6),
          audioBase64: state.extractedAudioBase64,
          skipRate: state.trialSkipRate,
          watchSec: state.trialWatchSec,
          duration: state.duration,
          ratio: state.ratio,
          detectedFormat: state.detectedFormatLabel,
          videoContext: ($('trialStoryInput')?.value || state.videoStory || '').trim(),
          pastLearnings: pastHistory.slice(0, 3)
        })
      });
      if (response.ok) {
        const data = await response.json();
        if (data?.diagnosis) diagnosis = data.diagnosis;
      }
    } catch (_) {}

    saveCreatorLearningEntry({
      fileName: state.fileName,
      format: diagnosis.detectedNewFormat || state.detectedFormatLabel,
      storySummary: diagnosis.detectedNewStory || state.videoStory,
      skipRate: state.trialSkipRate,
      watchSec: state.trialWatchSec
    });

    downloadTailoredHtmlReport({
      fileName: state.fileName || 'ScrollTest-Trial-Reel',
      ratio: state.ratio,
      resolution: state.resolution,
      duration: state.duration,
      overallScore: 0,
      detectedFormat: diagnosis.detectedNewFormat || state.detectedFormatLabel,
      formatPreset: 'trial_insights',
      detectedStory: diagnosis.detectedNewStory || state.videoStory || '',
      directorSnapshot: state.aiAudit?.directorSnapshot || {},
      suggestedCaptions: state.captionDrafts,
      captionStylesUsed: state.captionStyles,
      finalCaption: state.finalCaption,
      frames: state.extractedFrames,
      isTrial: true,
      trialDiagnosis: diagnosis,
      trialSkipRate: state.trialSkipRate,
      trialWatchSec: state.trialWatchSec
    });

    stopLoadingFunFacts('', 'trialAnalyzeFunFact');
    if (load) load.hidden = true;
    if (btn) btn.disabled = false;
  });

  try {
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme) setTheme(savedTheme);

    showView('viewPreStep');

    const savedUser = getSavedUser();
    if (savedUser && savedUser.email) {
      const firstName = (savedUser.name || 'Creator').split(' ')[0];
      if ($('userBadgeTag')) {
        $('userBadgeTag').textContent = `Hi, ${firstName}`;
        $('userBadgeTag').hidden = false;
      }
      if ($('topLoginBtn')) {
        $('topLoginBtn').textContent = 'Log In';
      }
    }
  } catch (_) {}
})();

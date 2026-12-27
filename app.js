(() => {
  const THEME_KEY = 'scrolltest_theme_v4';
  const USER_AUTH_KEY = 'scrolltest_local_user_v1';
  const CREATOR_MEMORY_KEY = 'scrolltest_creator_learning_v1';
  const FORMSPREE_URL = 'https://formspree.io/f/xgaywlyb';
  const AI_SCANNER_WORKER_URL = 'https://scrolltest-scanner.mishransh300.workers.dev';

  const LOADING_JOKES_AND_FACTS = [
    'Why did the influencer bring a ladder to the shoot? To reach new heights in engagement.',
    'A creator\'s three stages of grief: "Why is the reach down?", "It\'s the algorithm," and "I\'ll just post a Reel."',
    '"I\'m not unemployed, I\'m a content creator." Said at every family function.',
    'Creator math: 1 minute of video = 6 hours of editing.',
    'Client: "Can we make the logo bigger?" Designer: dies a little.',
    '"Final_v2_FINAL_actualfinal.pdf" is the real name of every deliverable.',
    'Why did the social media manager cross the road? To get engagement on the other side.',
    'Most algorithms favor watch time, shares, and saves over likes.',
    'A large share of social video is watched with the sound off, so captions matter.',
    'The first few seconds of a video decide whether most viewers stay, which is why "the hook" matters.'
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
    vertical_9x16:    { label: 'Vertical 9:16 Reel',      check9x16: true,  requireLoop: false, prioritizeSubtitles: true,  checkPacing: true, checkAudio: true },
    letterbox_cinema: { label: 'Cinematic / Letterbox',   check9x16: false, requireLoop: false, prioritizeSubtitles: false, checkPacing: true, checkAudio: true },
    talking_head:     { label: 'Talking Head / Story',    check9x16: true,  requireLoop: false, prioritizeSubtitles: true,  checkPacing: true, checkAudio: true },
    visual_loop:      { label: 'Visual / B-Roll Loop',    check9x16: false, requireLoop: true,  prioritizeSubtitles: false, checkPacing: true, checkAudio: true }
  };

  const state = {
    theme: 'light',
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
    detectedRatioLabel: '9:16',
    formatOverride: 'auto',
    videoStory: '',
    captionDrafts: [],
    selectedCaptionIndex: 0,
    finalCaption: '',
    videoInsights: {
      hookDelta: null,
      midRetentionDelta: null,
      timelineCurve: [],
      dropOffTimestamp: null,
      lowestSegmentMotion: null,
      payoffPeakScore: null,
      payoffTimestamp: null,
      motionScore: null,
      pacingLabel: 'Not scanned yet',
      lightingLabel: 'Balanced lighting',
      warmthLabel: 'Neutral tones',
      onScreenTextDetected: false,
      uiCollisionRisk: false,
      loopMatchScore: null,
      audioDetected: false,
      audioEnergyLabel: 'Unknown audio',
      audioDropLate: false
    },
    capturedFrameDataUrl: null,
    trialScreenshots: [],
    trialSkipRate: null,
    trialWatchSec: null,
    trialDiagnosisResult: null,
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
  const analysisCanvas = $('analysisCanvas');
  const ctx = analysisCanvas ? analysisCanvas.getContext('2d', { willReadFrequently: true }) : null;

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

  function syncCreatorMemoryBanner() {
    const banner = $('trialPastMemoryBanner');
    const textEl = $('trialPastMemoryText');
    if (!banner || !textEl) return;

    const history = getCreatorLearningHistory();
    if (!history.length) {
      banner.hidden = true;
      return;
    }

    const last = history[0];
    banner.hidden = false;
    const prevContext = last.storySummary ? ` (${last.storySummary.slice(0, 80)}...)` : '';
    textEl.textContent = `Previous Trial Reel (${last.date} • ${last.format}${prevContext}): AI will compare your new video against this to see if your format changed or improved.`;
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

  function getShuffledDeck(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function startLoadingFunFacts(targetFactElId = 'liveScanFunFact', targetDotId = 'liveScanDot') {
    const factEl = $(targetFactElId);
    const dotEl = $(targetDotId);
    if (dotEl) dotEl.classList.remove('done');
    if (!factEl) return;

    let deck = getShuffledDeck(LOADING_JOKES_AND_FACTS);
    let idx = 0;
    factEl.textContent = deck[idx];

    if (funFactTimer) clearInterval(funFactTimer);
    funFactTimer = setInterval(() => {
      idx++;
      if (idx >= deck.length) {
        deck = getShuffledDeck(LOADING_JOKES_AND_FACTS);
        idx = 0;
      }
      factEl.textContent = deck[idx];
    }, 7500);
  }

  function stopLoadingFunFacts(finalSubline, targetFactElId = 'liveScanFunFact', targetDotId = 'liveScanDot') {
    if (funFactTimer) {
      clearInterval(funFactTimer);
      funFactTimer = null;
    }
    const dotEl = $(targetDotId);
    const factEl = $(targetFactElId);
    if (dotEl) dotEl.classList.add('done');
    if (factEl && finalSubline) {
      factEl.textContent = finalSubline;
    }
  }

  function updateStep1ContinueButton() {
    const btn = $('proceedFromStep1Btn');
    if (!btn) return;

    if (!state.hasUploadedFile) {
      btn.disabled = true;
      btn.classList.remove('is-ready');
      btn.textContent = 'Upload Media to Unlock Live Preview →';
      return;
    }

    if (state.aiScanInProgress || !state.aiScanComplete) {
      btn.disabled = true;
      btn.classList.remove('is-ready');
      btn.textContent = '⏳ AI Analyzing Your Video... Please Wait';
      return;
    }

    btn.disabled = false;
    btn.classList.add('is-ready');
    btn.textContent = '✓ Scan Complete — Open Live Preview & Captions →';
  }

  function buildTailoredCaptionsFromText(storyText) {
    const raw = (storyText || '').trim();
    const coreTheme = raw.split(/[.!?]+/)[0]?.trim() || 'Captured in the moment';
    return [
      `${coreTheme}.\n\nWatch till the end and drop your thoughts below 👇\n\n#reels #instareels #visualstorytelling`,
      `${coreTheme} — send this to someone who needs to see it.\n\n#reels #creator #relatable`,
      `Thoughts on this? 👇\n\n${coreTheme}.\n\n#reels #instagramreels`
    ];
  }

  async function refreshCaptionsFromEditedStory() {
    const editedStory = ($('aiDetectedStoryInput')?.value || state.videoStory || '').trim();
    if (!editedStory) return;

    const originalStory = state.aiAudit?.detectedStory || '';
    state.videoStory = editedStory;
    if ($('trialStoryInput')) $('trialStoryInput').value = editedStory;

    const btn = $('updateCaptionsFromEditBtn');
    const badge = $('aiStudioStatusBadge');
    if (btn) {
      btn.disabled = true;
      btn.textContent = '✨ Rewriting Captions for Your Edit...';
    }
    if (badge) badge.textContent = '🤖 REWRITING CAPTIONS TO MATCH YOUR EDITED CONTEXT...';

    try {
      const response = await fetch(AI_SCANNER_WORKER_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'rewrite_captions',
          userEditedContext: editedStory,
          originalDetectedStory: originalStory,
          detectedFormat: state.detectedFormatLabel,
          ratio: state.ratio
        })
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        const detail = payload?.details ? ` — ${String(payload.details).slice(0, 120)}` : '';
        throw new Error((payload?.error || `HTTP ${response.status}`) + detail);
      }

      const parsed = payload?.audit || payload;
      const newCaptions = Array.isArray(parsed?.suggestedCaptions)
        ? parsed.suggestedCaptions.filter((c) => typeof c === 'string' && c.trim())
        : [];

      if (!newCaptions.length) {
        throw new Error('Worker returned empty caption list');
      }

      state.aiErrorReason = '';
      state.captionDrafts = newCaptions;
      state.selectedCaptionIndex = 0;
      state.finalCaption = newCaptions[0];
      if (state.aiAudit) {
        state.aiAudit.detectedStory = editedStory;
        state.aiAudit.suggestedCaptions = newCaptions;
      }

      if (btn) {
        btn.disabled = false;
        btn.textContent = '✓ Captions Updated from Your Edit';
        setTimeout(() => { btn.textContent = '✨ Update Captions Based on My Edit'; }, 2200);
      }
      if (badge) badge.textContent = '✨ CAPTIONS UPDATED FROM YOUR EDIT';
      syncPostLoginAiStudio(true);
    } catch (err) {
      state.aiErrorReason = err?.message || 'Caption rewrite failed';
      if (badge) badge.textContent = `⚠️ REWRITE ERROR (${state.aiErrorReason})`;
      if (btn) {
        btn.disabled = false;
        btn.textContent = '⚠️ Retry Updating Captions';
        setTimeout(() => { btn.textContent = '✨ Update Captions Based on My Edit'; }, 2600);
      }
    }
  }

  function renderActiveRuleChips() {
    const container = $('adaptiveRulesSummary');
    if (!container) return;
    const r = getActiveRules();
    const chips = [
      { label: 'Hook & Audio', active: true },
      { label: 'UI Safe Zones', active: true },
      { label: r.check9x16 ? '9:16 Vertical Fit' : '9:16 Fit: N/A (No Penalty)', active: r.check9x16 },
      { label: r.requireLoop ? 'Seamless Loop' : 'Loop Seam: N/A (No Penalty)', active: r.requireLoop }
    ];
    container.innerHTML = chips.map((c) =>
      `<span class="rule-chip ${c.active ? 'on' : 'na'}">${c.active ? '✓' : '—'} ${c.label}</span>`
    ).join('');
  }

  function syncPostLoginAiStudio(forceRender = false) {
    const studioBox = $('aiReviewStudioBox');
    if (!studioBox) return;

    const canReveal = Boolean(state.sessionUnlocked && state.hasUploadedFile);
    studioBox.hidden = !canReveal;
    if (!canReveal) return;

    const badge = $('aiStudioStatusBadge');
    const storyInput = $('aiDetectedStoryInput');
    const captionBox = $('editableCaptionBox');
    const pillsWrap = $('captionDraftPills');
    const livePhoneCap = $('livePreviewCaptionText');
    const step2Tag = $('step2DetectedTag');
    const overrideSelect = $('formatOverrideSelect');

    const activeRules = getActiveRules();
    if (step2Tag) {
      step2Tag.textContent = `STEP 2 OF 4 • ${activeRules.label.toUpperCase()} (${state.ratio})`;
    }
    if (overrideSelect && overrideSelect.value !== state.formatOverride) {
      overrideSelect.value = state.formatOverride;
    }
    renderActiveRuleChips();

    if (state.aiScanInProgress) {
      if (badge) badge.textContent = '🤖 AI DIRECTOR WATCHING FRAMES & LISTENING TO AUDIO...';
      if (storyInput && !storyInput.value.trim()) {
        storyInput.placeholder = 'AI is watching your video and drafting your video summary & Instagram captions...';
      }
      return;
    }

    const ai = state.aiAudit;
    if (!state.videoStory) {
      if (ai && ai.detectedStory) {
        state.videoStory = ai.detectedStory;
      } else {
        const errHint = state.aiErrorReason ? ` [AI Diagnostic: ${state.aiErrorReason}]` : '';
        state.videoStory = `Describe what happens in your video here so we can tailor your captions.${errHint}`;
      }
    }

    if (badge) {
      badge.textContent = state.aiErrorReason
        ? `⚠️ AI ISSUE (${state.aiErrorReason})`
        : '✨ AI ADAPTIVE SCORING & CAPTIONS READY';
    }

    if (!state.captionDrafts.length) {
      state.captionDrafts = (ai && Array.isArray(ai.suggestedCaptions) && ai.suggestedCaptions.length > 0)
        ? ai.suggestedCaptions
        : buildTailoredCaptionsFromText(state.videoStory);
    }

    if (storyInput && document.activeElement !== storyInput) {
      storyInput.value = state.videoStory;
    }
    if ($('trialStoryInput') && document.activeElement !== $('trialStoryInput')) {
      $('trialStoryInput').value = state.videoStory;
    }

    if (pillsWrap) {
      pillsWrap.innerHTML = '';
      state.captionDrafts.forEach((draftText, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'draft-pill' + (idx === state.selectedCaptionIndex ? ' active' : '');
        btn.textContent = `Draft ${idx + 1}`;
        btn.addEventListener('click', () => {
          state.selectedCaptionIndex = idx;
          state.finalCaption = draftText;
          if (captionBox) captionBox.value = draftText;
          if (livePhoneCap) {
            livePhoneCap.textContent = draftText.split('\n')[0].slice(0, 95) + (draftText.length > 95 ? '...' : '');
          }
          syncPostLoginAiStudio(true);
        });
        pillsWrap.appendChild(btn);
      });
    }

    if (!state.finalCaption && state.captionDrafts[0]) {
      state.finalCaption = state.captionDrafts[0];
    }

    if (captionBox && (forceRender || document.activeElement !== captionBox)) {
      captionBox.value = state.finalCaption;
    }

    if (livePhoneCap && state.finalCaption) {
      const firstLine = state.finalCaption.split('\n')[0];
      livePhoneCap.textContent = firstLine.slice(0, 95) + (firstLine.length > 95 ? '...' : '');
    }
  }

  on('formatOverrideSelect', 'change', (e) => {
    state.formatOverride = e.target.value || 'auto';
    renderActiveRuleChips();
    const step2Tag = $('step2DetectedTag');
    if (step2Tag) {
      const activeRules = getActiveRules();
      step2Tag.textContent = `STEP 2 OF 4 • ${activeRules.label.toUpperCase()} (${state.ratio})`;
    }
  });

  on('aiDetectedStoryInput', 'input', (e) => {
    state.videoStory = e.target.value;
    if ($('trialStoryInput')) $('trialStoryInput').value = state.videoStory;
  });

  on('updateCaptionsFromEditBtn', 'click', refreshCaptionsFromEditedStory);

  on('editableCaptionBox', 'input', (e) => {
    state.finalCaption = e.target.value;
    state.captionDrafts[state.selectedCaptionIndex] = e.target.value;
    const livePhoneCap = $('livePreviewCaptionText');
    if (livePhoneCap) {
      const firstLine = state.finalCaption.split('\n')[0] || 'Keep faces & subtitles above this shaded zone.';
      livePhoneCap.textContent = firstLine.slice(0, 95) + (firstLine.length > 95 ? '...' : '');
    }
  });

  on('copyCaptionBtn', 'click', async () => {
    const box = $('editableCaptionBox');
    const text = box ? box.value.trim() : '';
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      if ($('copyCaptionBtn')) {
        $('copyCaptionBtn').textContent = '✓ Copied!';
        setTimeout(() => { $('copyCaptionBtn').textContent = 'Copy Caption'; }, 1600);
      }
    } catch (_) {}
  });

  function renderStep3ScoreNotes(report) {
    const notesBox = $('adaptiveNotesList');
    if (!notesBox) return;
    const lines = [];
    if (report.creativeNotes && report.creativeNotes.length) {
      report.creativeNotes.forEach((n) => {
        lines.push(`<div class="note-item creative"><strong>0-Point Creative Note:</strong> ${n}</div>`);
      });
    }
    if (report.skippedRules && report.skippedRules.length) {
      lines.push(`<div class="note-item na"><strong>Skipped (N/A — No Penalty):</strong> ${report.skippedRules.join(' • ')}</div>`);
    }
    notesBox.innerHTML = lines.join('');
    notesBox.hidden = lines.length === 0;
  }

  function showView(viewId) {
    ['viewPreStep', 'viewStep1', 'viewStep2', 'viewStep3', 'viewStep4'].forEach((id) => {
      const el = $(id);
      if (el) el.hidden = id !== viewId;
    });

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
          const num = idx + 1;
          el.classList.toggle('active', num === current);
          el.classList.toggle('done', num < current);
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
        if (report.score >= 80) {
          badge.textContent = report.poweredByAi ? 'AI Adaptive Score Verified' : 'Strong Retention Setup';
          badge.className = 'status-pill';
        } else {
          badge.textContent = report.poweredByAi ? 'AI Actionable Tweaks Found' : 'High-Impact Tweaks Found';
          badge.className = 'status-pill warn';
        }
      }
      renderStep3ScoreNotes(report);
    }
    if (viewId === 'viewStep4') {
      if ($('directTrialMediaBlock')) $('directTrialMediaBlock').hidden = state.hasUploadedFile;
      if ($('step4BadgeTag')) {
        $('step4BadgeTag').textContent = state.entryMode === 'trial-direct'
          ? 'TRIAL INSIGHTS LAB'
          : 'STEP 4 OF 4 • TRIAL INSIGHTS LAB';
      }
      syncCreatorMemoryBanner();
      if ($('trialStoryInput')) $('trialStoryInput').value = state.videoStory || '';
    }
  }

  on('brandHomeBtn', 'click', () => { state.entryMode = 'prestep'; showView('viewPreStep'); });
  on('backToPreStepBtn', 'click', () => { state.entryMode = 'prestep'; showView('viewPreStep'); });

  on('chooseMainFlowBtn', 'click', () => {
    state.entryMode = 'main';
    if (state.sessionUnlocked) showView('viewStep1');
    else { state.pendingPostLoginStep = 'viewStep1'; openGateModal('Sign In to Start Your Pre-Flight Check'); }
  });

  on('chooseTrialFlowBtn', 'click', () => {
    state.entryMode = 'trial-direct';
    if (state.sessionUnlocked) showView('viewStep4');
    else { state.pendingPostLoginStep = 'viewStep4'; openGateModal('Sign In to Open Trial Insights'); }
  });

  function setRatio(ratio) {
    state.ratio = ratio;
    state.detectedRatioLabel = ratio;
    const spec = RATIO_SPECS[ratio] || RATIO_SPECS['9:16'];
    if (deviceShell) deviceShell.className = 'device-shell ' + spec.cls;

    if ($('gridCropGuide')) {
      if ((ratio === '4:5' || ratio === '1:1') && state.overlayMode === 'safe') {
        $('gridCropGuide').hidden = false;
      } else if (state.overlayMode !== 'grid') {
        $('gridCropGuide').hidden = true;
      }
    }
  }

  on('cleanExportToggle', 'change', (e) => { state.cleanExport = e.target.checked; });
  on('dmTriggerToggle', 'change', (e) => { state.dmTrigger = e.target.checked; });

  function fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = String(reader.result || '');
        const commaIdx = result.indexOf(',');
        resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
      };
      reader.onerror = () => reject(new Error('Failed to encode media file'));
      reader.readAsDataURL(file);
    });
  }

  function seekAndSnapFrame(vid, targetSec, snapCanvas, sCtx) {
    return new Promise((resolve) => {
      let settled = false;
      const finish = (b64) => {
        if (settled) return;
        settled = true;
        vid.onseeked = null;
        resolve(b64);
      };

      const timeoutId = setTimeout(() => {
        try {
          if (vid.readyState >= 2) {
            sCtx.drawImage(vid, 0, 0, snapCanvas.width, snapCanvas.height);
            const url = snapCanvas.toDataURL('image/jpeg', 0.7);
            finish((url.split(',')[1] || '').trim());
            return;
          }
        } catch (_) {}
        finish('');
      }, 2500);

      vid.onseeked = () => {
        clearTimeout(timeoutId);
        requestAnimationFrame(() => {
          try {
            sCtx.drawImage(vid, 0, 0, snapCanvas.width, snapCanvas.height);
            const url = snapCanvas.toDataURL('image/jpeg', 0.7);
            finish((url.split(',')[1] || '').trim());
          } catch (_) {
            finish('');
          }
        });
      };

      try { vid.currentTime = Math.max(0.05, targetSec); }
      catch (_) { clearTimeout(timeoutId); finish(''); }
    });
  }

  async function extractStoryboardAndAudio(file) {
    const dur = Math.max(1, (videoEl && videoEl.duration) || 1);
    const frameCount = Math.min(8, Math.max(5, Math.ceil(dur / 8)));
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
    const targetW = 360;
    const vw = offVid.videoWidth || (videoEl && videoEl.videoWidth) || 1080;
    const vh = offVid.videoHeight || (videoEl && videoEl.videoHeight) || 1920;
    const aspect = vh / Math.max(1, vw);
    snapCanvas.width = targetW;
    snapCanvas.height = Math.max(64, Math.round(targetW * aspect));
    const sCtx = snapCanvas.getContext('2d');

    for (let i = 0; i < frameCount; i++) {
      const t = Math.min(dur - 0.15, (i / Math.max(1, frameCount - 1)) * (dur - 0.2) + 0.1);
      const b64 = await seekAndSnapFrame(offVid, t, snapCanvas, sCtx);
      if (b64 && b64.length > 200) {
        framesBase64.push({ timestamp: `${t.toFixed(1)}s`, data: b64 });
      }
    }

    URL.revokeObjectURL(objUrl);

    let audioBase64 = null;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        const rawBuf = await file.arrayBuffer();
        const audioCtx = new AudioCtx();
        const decoded = await audioCtx.decodeAudioData(rawBuf);
        audioCtx.close().catch(() => {});

        const targetRate = 8000;
        const maxSamples = Math.min(decoded.length, decoded.sampleRate * 60);
        const step = decoded.sampleRate / targetRate;
        const outLen = Math.floor(maxSamples / step);

        if (outLen > 1000) {
          const chan = decoded.getChannelData(0);
          const wavBuffer = new ArrayBuffer(44 + outLen * 2);
          const view = new DataView(wavBuffer);
          const writeStr = (off, str) => { for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i)); };

          writeStr(0, 'RIFF');
          view.setUint32(4, 36 + outLen * 2, true);
          writeStr(8, 'WAVE');
          view.setUint32(12, 'fmt ');
          view.setUint32(16, 16, true);
          view.setUint16(20, 1, true);
          view.setUint16(22, 1, true);
          view.setUint32(24, targetRate, true);
          view.setUint32(28, targetRate * 2, true);
          view.setUint16(32, 2, true);
          view.setUint16(34, 16, true);
          writeStr(36, 'data');
          view.setUint32(40, outLen * 2, true);

          let offset = 44;
          for (let i = 0; i < outLen; i++) {
            const sample = Math.max(-1, Math.min(1, chan[Math.floor(i * step)] || 0));
            view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true);
            offset += 2;
          }

          const bytes = new Uint8Array(wavBuffer);
          let binary = '';
          for (let i = 0; i < bytes.byteLength; i += 8192) {
            binary += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
          }
          audioBase64 = btoa(binary);
        }
      }
    } catch (_) {
      audioBase64 = null;
    }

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
    syncPostLoginAiStudio();

    if (scanBar && scanText) {
      scanBar.hidden = false;
      scanText.textContent = '🤖 AI Director is watching every scene & picking applicable rules...';
      startLoadingFunFacts('liveScanFunFact', 'liveScanDot');
    }

    try {
      let requestPayload;

      if (file.type.startsWith('video/')) {
        const { framesBase64, audioBase64 } = await extractStoryboardAndAudio(file);
        if (!framesBase64.length) {
          throw new Error('Could not capture keyframes from this video on your browser');
        }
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
        state.extractedAudioBase64 = null;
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
      if (!response.ok) {
        const detail = payload?.details ? ` — ${String(payload.details).slice(0, 140)}` : '';
        throw new Error((payload?.error || `HTTP ${response.status}`) + detail);
      }

      const parsed = payload && payload.audit ? payload.audit : payload;

      if (!parsed || typeof parsed !== 'object' || !parsed.detectedStory) {
        throw new Error('Worker returned empty detectedStory');
      }

      const extractedCaptions = Array.isArray(parsed.suggestedCaptions)
        ? parsed.suggestedCaptions.filter((c) => typeof c === 'string' && c.trim())
        : [];

      if (typeof parsed.detectedFormat === 'string' && parsed.detectedFormat.trim()) {
        state.detectedFormatLabel = parsed.detectedFormat.trim();
      }

      state.aiAudit = {
        overallScore: typeof parsed.overallScore === 'number' ? Math.max(0, Math.min(100, Math.round(parsed.overallScore))) : 80,
        detectedFormat: state.detectedFormatLabel,
        formatPreset: typeof parsed.formatPreset === 'string' ? parsed.formatPreset : 'vertical_9x16',
        applicableRules: parsed.applicableRules && typeof parsed.applicableRules === 'object' ? parsed.applicableRules : null,
        scoresByCategory: parsed.scoresByCategory && typeof parsed.scoresByCategory === 'object' ? parsed.scoresByCategory : null,
        creativeNotes: Array.isArray(parsed.creativeNotes) ? parsed.creativeNotes.filter((c) => typeof c === 'string' && c.trim()) : [],
        detectedStory: parsed.detectedStory.trim(),
        suggestedCaptions: extractedCaptions,
        hookVerdict: parsed.hookVerdict || null,
        audioAudit: parsed.audioAudit || null,
        visualFraming: parsed.visualFraming || null,
        timestampedFixes: Array.isArray(parsed.timestampedFixes) ? parsed.timestampedFixes : [],
        editorBrief: Array.isArray(parsed.editorBrief) ? parsed.editorBrief : []
      };

      state.videoStory = state.aiAudit.detectedStory;
      if ($('trialStoryInput')) $('trialStoryInput').value = state.videoStory;
      if (extractedCaptions.length > 0) {
        state.captionDrafts = extractedCaptions;
        state.selectedCaptionIndex = 0;
        state.finalCaption = extractedCaptions[0];
      }

      if (scanText) {
        const previewReport = buildDetailedAudit();
        scanText.textContent = `✓ AI Adaptive Audit Complete • Score: ${previewReport.score}/100`;
        stopLoadingFunFacts(`Detected: ${state.detectedFormatLabel} (${state.ratio}) — Tap the green button below to continue!`);
      }
    } catch (err) {
      state.aiAudit = null;
      state.aiErrorReason = err?.message || 'Network or Worker error';
      if (scanText) {
        scanText.textContent = `⚠️ AI Fallback: ${state.aiErrorReason}`;
        stopLoadingFunFacts(`Diagnostic: ${state.aiErrorReason}`);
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
      { key: '9:16', val: 9 / 16 },
      { key: '3:4', val: 3 / 4 },
      { key: '4:5', val: 4 / 5 },
      { key: '1:1', val: 1 },
      { key: '16:9', val: 16 / 9 },
      { key: '1.91:1', val: 1.91 }
    ];
    let best = targets[0];
    let minDiff = Math.abs(r - best.val);
    targets.forEach((t) => {
      const diff = Math.abs(r - t.val);
      if (diff < minDiff) { minDiff = diff; best = t; }
    });
    return best.key;
  }

  function inspectFramePixels(imgData) {
    if (!analysisCanvas) {
      return { avgLuma: 120, lightingLabel: 'Balanced exposure', warmthLabel: 'Neutral tones', onScreenTextDetected: false, uiCollisionRisk: false };
    }
    const w = analysisCanvas.width;
    const h = analysisCanvas.height;
    let lumaSum = 0, rSum = 0, bSum = 0, centerTextEdges = 0, uiZoneEdges = 0, pixelCount = 0;

    for (let y = 1; y < h - 1; y += 2) {
      for (let x = 1; x < w - 1; x += 2) {
        const idx = (y * w + x) * 4;
        const r = imgData[idx], g = imgData[idx + 1], b = imgData[idx + 2];
        const luma = 0.299 * r + 0.587 * g + 0.114 * b;
        lumaSum += luma; rSum += r; bSum += b; pixelCount++;
        const lumaRight = 0.299 * imgData[idx + 8] + 0.587 * imgData[idx + 9] + 0.114 * imgData[idx + 10];
        const edgeStrength = Math.abs(luma - lumaRight);
        if (y > h * 0.20 && y < h * 0.70 && x > w * 0.10 && x < w * 0.84 && edgeStrength > 92) centerTextEdges++;
        if ((y >= h * 0.72 || x >= w * 0.84) && edgeStrength > 95) uiZoneEdges++;
      }
    }

    const avgLuma = lumaSum / Math.max(1, pixelCount);
    const lightingLabel = avgLuma < 72 ? 'Dark / moody low-key exposure' : avgLuma > 175 ? 'Bright / high-key daylight exposure' : 'Balanced mid-tone exposure';
    const warmthDiff = (rSum - bSum) / Math.max(1, pixelCount);
    const warmthLabel = warmthDiff > 16 ? 'Warm golden/indoor color grade' : warmthDiff < -14 ? 'Cool blue/night color grade' : 'True-to-life neutral color balance';

    return { avgLuma, lightingLabel, warmthLabel, onScreenTextDetected: centerTextEdges > 360, uiCollisionRisk: uiZoneEdges > 330 };
  }

  function computeFrameDiff(dataA, dataB) {
    let diff = 0, samples = 0;
    for (let i = 0; i < dataA.length; i += 16) {
      diff += Math.abs(dataA[i] - dataB[i]) + Math.abs(dataA[i + 1] - dataB[i + 1]) + Math.abs(dataA[i + 2] - dataB[i + 2]);
      samples += 3;
    }
    return Math.min(100, Math.round((diff / Math.max(1, samples)) * 2.5));
  }

  async function inspectFullAudioTrack(file) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const slice = file.slice(0, 15 * 1024 * 1024);
      const arrayBuf = await slice.arrayBuffer();
      const audioCtx = new AudioCtx();
      const audioBuf = await audioCtx.decodeAudioData(arrayBuf);
      const channel = audioBuf.getChannelData(0);
      const halfLen = Math.floor(channel.length / 2);
      let firstHalfRms = 0, secondHalfRms = 0, dynamicPeaks = 0, count1 = 0, count2 = 0;
      const step = Math.max(1, Math.floor(channel.length / 6000));

      for (let i = 0; i < channel.length; i += step) {
        const amp = Math.abs(channel[i]);
        if (i < halfLen) { firstHalfRms += amp * amp; count1++; }
        else { secondHalfRms += amp * amp; count2++; }
        if (amp > 0.22) dynamicPeaks++;
      }
      const rms1 = Math.sqrt(firstHalfRms / Math.max(1, count1));
      const rms2 = Math.sqrt(secondHalfRms / Math.max(1, count2));
      const totalRms = (rms1 + rms2) / 2;
      audioCtx.close().catch(() => {});

      state.videoInsights.audioDropLate = rms1 > 0.03 && rms2 < rms1 * 0.45;
      if (totalRms < 0.008) {
        state.videoInsights.audioDetected = false;
        state.videoInsights.audioEnergyLabel = 'Near-silent / muted audio track';
      } else if (state.videoInsights.audioDropLate) {
        state.videoInsights.audioDetected = true;
        state.videoInsights.audioEnergyLabel = 'Strong opening audio, volume dips in 2nd half';
      } else if (dynamicPeaks > 340) {
        state.videoInsights.audioDetected = true;
        state.videoInsights.audioEnergyLabel = 'Consistent vocal transients / beat energy across timeline';
      } else {
        state.videoInsights.audioDetected = true;
        state.videoInsights.audioEnergyLabel = 'Steady ambient / music bed across full clip';
      }
    } catch (_) {
      state.videoInsights.audioDetected = true;
      state.videoInsights.audioEnergyLabel = 'Standard embedded audio track';
    }
  }

  async function deepAnalyzeVideo(file) {
    if (!videoEl || !ctx || !analysisCanvas) { await runAiMediaAudit(file); return; }
    const dur = videoEl.duration || 1;
    await inspectFullAudioTrack(file);

    const captureAt = (timeSec) => new Promise((resolve) => {
      const target = Math.max(0.05, Math.min(timeSec, Math.max(0.05, dur - 0.1)));
      const done = () => {
        ctx.drawImage(videoEl, 0, 0, analysisCanvas.width, analysisCanvas.height);
        const imgData = ctx.getImageData(0, 0, analysisCanvas.width, analysisCanvas.height).data;
        const dataUrl = analysisCanvas.toDataURL('image/jpeg', 0.85);
        resolve({ imgData, dataUrl, timeSec: target });
      };
      const to = setTimeout(done, 1500);
      videoEl.onseeked = () => { clearTimeout(to); done(); };
      videoEl.currentTime = target;
    });

    try {
      const checkpoints = [
        { label: '0s',   t: 0.12 },
        { label: 'Hook', t: Math.min(1.0, dur * 0.12) },
        { label: '20%',  t: dur * 0.22 },
        { label: '35%',  t: dur * 0.36 },
        { label: '50%',  t: dur * 0.50 },
        { label: '65%',  t: dur * 0.65 },
        { label: '80%',  t: dur * 0.80 },
        { label: 'End',  t: Math.max(0.2, dur - 0.15) }
      ];
      const frames = [];
      for (let i = 0; i < checkpoints.length; i++) {
        const snap = await captureAt(checkpoints[i].t);
        frames.push({ ...snap, label: checkpoints[i].label });
      }
      state.capturedFrameDataUrl = frames[1]?.dataUrl || frames[0].dataUrl;
      const startMeta = inspectFramePixels(frames[0].imgData);
      const midMeta = inspectFramePixels(frames[4].imgData);
      state.videoInsights.lightingLabel = startMeta.lightingLabel;
      state.videoInsights.warmthLabel = startMeta.warmthLabel;
      state.videoInsights.onScreenTextDetected = startMeta.onScreenTextDetected || midMeta.onScreenTextDetected;
      state.videoInsights.uiCollisionRisk = startMeta.uiCollisionRisk || midMeta.uiCollisionRisk;

      const curve = [];
      let lowestMotion = 101, dropOffSec = dur * 0.5, latePeak = 0, latePeakSec = dur * 0.75;
      for (let i = 1; i < frames.length; i++) {
        const delta = computeFrameDiff(frames[i - 1].imgData, frames[i].imgData);
        curve.push({ label: frames[i].label, timeSec: frames[i].timeSec, score: delta });
        if (i >= 2 && i <= 6 && delta < lowestMotion) { lowestMotion = delta; dropOffSec = frames[i].timeSec; }
        if (i >= 4 && i <= 6 && delta > latePeak) { latePeak = delta; latePeakSec = frames[i].timeSec; }
      }
      const hookDelta = curve[0] ? curve[0].score : 40;
      const midScores = curve.slice(1, 6).map((c) => c.score);
      const midAvg = Math.round(midScores.reduce((a, b) => a + b, 0) / Math.max(1, midScores.length));
      const endToStartDiff = computeFrameDiff(frames[0].imgData, frames[frames.length - 1].imgData);

      state.videoInsights.timelineCurve = curve;
      state.videoInsights.hookDelta = hookDelta;
      state.videoInsights.midRetentionDelta = midAvg;
      state.videoInsights.dropOffTimestamp = Number(dropOffSec.toFixed(1));
      state.videoInsights.lowestSegmentMotion = lowestMotion > 100 ? midAvg : lowestMotion;
      state.videoInsights.payoffPeakScore = latePeak;
      state.videoInsights.payoffTimestamp = Number(latePeakSec.toFixed(1));
      state.videoInsights.motionScore = Math.round((hookDelta + midAvg) / 2);
      state.videoInsights.loopMatchScore = Math.max(0, 100 - endToStartDiff);

      videoEl.onseeked = null;
      videoEl.currentTime = 0;
    } catch (_) {}

    await runAiMediaAudit(file);
  }

  function handleUploadedMediaFiles(files) {
    if (!files.length) return;
    const first = files[0];
    state.hasUploadedFile = true;
    state.uploadedFileObj = first;
    state.fileName = first.name;
    state.aiAudit = null;
    state.aiErrorReason = '';
    state.aiScanInProgress = true;
    state.aiScanComplete = false;
    state.formatOverride = 'auto';
    state.extractedFrames = [];
    state.extractedAudioBase64 = null;
    state.videoStory = '';
    state.captionDrafts = [];
    state.finalCaption = '';
    state.selectedCaptionIndex = 0;
    if ($('trialStoryInput')) $('trialStoryInput').value = '';

    updateStep1ContinueButton();
    if ($('dropZone')) $('dropZone').classList.add('has-file');
    if ($('step1ValidationError')) $('step1ValidationError').hidden = true;

    if (first.type.startsWith('video/')) {
      state.mediaType = 'video';
      state.detectedFormatLabel = 'Short-Form Video Reel';
      state.slides = [];
      state.currentSlide = 0;
      if ($('carouselHud')) $('carouselHud').hidden = true;
      if ($('swipeTestBtn')) $('swipeTestBtn').hidden = true;
      if (imageEl) imageEl.hidden = true;
      if (videoEl) {
        videoEl.hidden = false;
        videoEl.src = URL.createObjectURL(first);
        videoEl.muted = state.muted;
        videoEl.onloadedmetadata = () => {
          const w = videoEl.videoWidth, h = videoEl.videoHeight;
          state.resolution = `${w} × ${h} px`;
          state.duration = videoEl.duration || 0;
          const detectedR = detectClosestRatio(w, h);
          if ($('uploadTitleText')) $('uploadTitleText').textContent = `✓ Video Uploaded: ${first.name}`;
          if ($('uploadSubText')) $('uploadSubText').textContent = `${w}×${h} (${detectedR}) • ${state.duration.toFixed(1)} seconds`;
          if ($('trialVideoTitleText')) {
            $('trialVideoTitleText').textContent = `✓ Trial Reel Attached: ${first.name}`;
            if ($('trialVideoSubText')) $('trialVideoSubText').textContent = `${w}×${h} (${detectedR}) • ${state.duration.toFixed(1)}s`;
            if ($('trialVideoDropZone')) $('trialVideoDropZone').classList.add('has-file');
          }
          setRatio(detectedR);
          syncPostLoginAiStudio();
          deepAnalyzeVideo(first);
        };
      }
    } else if (first.type.startsWith('image/')) {
      const imgs = files.filter((f) => f.type.startsWith('image/')).slice(0, 20);
      state.mediaType = 'carousel';
      state.detectedFormatLabel = imgs.length > 1 ? `${imgs.length}-Slide Photo Carousel` : 'Single Feed Photo';
      state.slides = imgs.map((f) => ({ url: URL.createObjectURL(f), name: f.name }));
      state.currentSlide = 0;
      state.duration = 0;
      state.videoInsights.timelineCurve = [];
      if (videoEl) { videoEl.pause(); videoEl.hidden = true; }
      if (imageEl) imageEl.hidden = false;
      if ($('uploadTitleText')) $('uploadTitleText').textContent = `✓ ${imgs.length} Photo(s) Uploaded`;
      if ($('uploadSubText')) $('uploadSubText').textContent = imgs.length > 1 ? 'Multi-slide carousel loaded' : imgs[0].name;
      if ($('carouselHud')) $('carouselHud').hidden = imgs.length <= 1;
      if ($('swipeTestBtn')) $('swipeTestBtn').hidden = imgs.length <= 1;
      showSlide(0);
      syncPostLoginAiStudio();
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
    imageEl.onload = () => {
      if (state.currentSlide === 0) {
        const w = imageEl.naturalWidth, h = imageEl.naturalHeight;
        state.resolution = `${w} × ${h} px`;
        setRatio(detectClosestRatio(w, h));
        if (ctx && analysisCanvas) {
          ctx.drawImage(imageEl, 0, 0, analysisCanvas.width, analysisCanvas.height);
          const imgData = ctx.getImageData(0, 0, analysisCanvas.width, analysisCanvas.height).data;
          state.capturedFrameDataUrl = analysisCanvas.toDataURL('image/jpeg', 0.85);
          const meta = inspectFramePixels(imgData);
          state.videoInsights.lightingLabel = meta.lightingLabel;
          state.videoInsights.warmthLabel = meta.warmthLabel;
          state.videoInsights.onScreenTextDetected = meta.onScreenTextDetected;
          state.videoInsights.uiCollisionRisk = meta.uiCollisionRisk;
        }
        syncPostLoginAiStudio();
      }
    };
  }

  function renderTrialScreenshotsGrid() {
    const grid = $('trialScreenshotsPreviewGrid');
    const countChip = $('trialScreenshotCountChip');
    const labelEl = $('trialScreenshotLabel');
    const dropZone = $('trialScreenDropZone');

    if (countChip) countChip.textContent = `${state.trialScreenshots.length} / 5 added`;
    if (!state.trialScreenshots.length) {
      if (grid) grid.hidden = true;
      if (dropZone) dropZone.classList.remove('has-file');
      if (labelEl) labelEl.textContent = 'Upload 1 to 5 screenshots of your Trial Reel Insights';
      return;
    }
    if (dropZone) dropZone.classList.add('has-file');
    if (labelEl) labelEl.textContent = `✓ ${state.trialScreenshots.length} Insights Screenshot(s) Attached (Tap to add more up to 5)`;
    if (grid) {
      grid.hidden = false;
      grid.innerHTML = '';
      state.trialScreenshots.forEach((ss, idx) => {
        const card = document.createElement('div');
        card.className = 'ss-thumb-card';
        card.innerHTML = `<img src="${ss.dataUrl}" alt="Insights ${idx + 1}" /><button type="button" class="ss-remove-btn" title="Remove">×</button><span class="ss-num-tag">SS ${idx + 1}</span>`;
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
    if (!incoming.length) return;
    const toProcess = incoming.slice(0, Math.max(0, 5 - state.trialScreenshots.length));
    for (const file of toProcess) {
      const dataUrl = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(file);
      });
      if (dataUrl) state.trialScreenshots.push({ name: file.name, dataUrl });
    }
    e.target.value = '';
    renderTrialScreenshotsGrid();
  });

  const gateModal = $('gateModal'), loginView = $('loginView'), registerForm = $('registerForm');

  on('proceedFromStep1Btn', 'click', () => {
    if (!state.hasUploadedFile) {
      if ($('step1ValidationError')) {
        $('step1ValidationError').textContent = 'Please upload your video or photo(s) first before continuing.';
        $('step1ValidationError').hidden = false;
      }
      return;
    }
    if (state.aiScanInProgress || !state.aiScanComplete) {
      if ($('step1ValidationError')) {
        $('step1ValidationError').textContent = 'Please wait a moment while our AI finishes analyzing your video.';
        $('step1ValidationError').hidden = false;
      }
      return;
    }
    if ($('step1ValidationError')) $('step1ValidationError').hidden = true;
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
    if ($('loginPasswordInput')) $('loginPasswordInput').value = '';
    if ($('loginErrorText')) $('loginErrorText').hidden = true;
  }

  function showRegisterStep(stepNum) {
    if (loginView) loginView.hidden = true;
    if (registerForm) registerForm.hidden = false;
    if ($('regStep1')) $('regStep1').hidden = stepNum !== 1;
    if ($('regStep2')) $('regStep2').hidden = stepNum !== 2;
    if ($('regStep3')) $('regStep3').hidden = stepNum !== 3;
    if ($('gateStepTag')) $('gateStepTag').textContent = `STEP ${stepNum} OF 3`;
    if ($('gateModalTitle')) $('gateModalTitle').textContent = stepNum === 3 ? 'Profile Ready!' : 'Create Your ScrollTest Profile';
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

  document.querySelectorAll('#sourceChoices .select-pill, #sourceChoices .choice-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#sourceChoices .select-pill, #sourceChoices .choice-pill').forEach((b) => b.classList.remove('active', 'selected'));
      btn.classList.add('active', 'selected');
      state.selectedSource = btn.dataset.val;
    });
  });

  on('toStep2Btn', 'click', () => {
    if (!state.selectedPurpose || !state.selectedSource) {
      if ($('step1Error')) $('step1Error').hidden = false;
      return;
    }
    if ($('step1Error')) $('step1Error').hidden = true;
    showRegisterStep(2);
  });

  on('registerForm', 'submit', async (e) => {
    e.preventDefault();
    const name = ($('regNameInput')?.value || '').trim();
    const email = ($('regEmailInput')?.value || '').trim();
    const creatorOrAgency = ($('regOrgInput')?.value || '').trim();
    const localPassword = $('regPasswordInput')?.value || '';

    if (!name || !email || !creatorOrAgency || localPassword.length < 4) {
      if ($('step2Error')) {
        $('step2Error').textContent = 'Please complete all fields (password must be at least 4 characters).';
        $('step2Error').hidden = false;
      }
      return;
    }
    if ($('step2Error')) $('step2Error').hidden = true;
    const submitBtn = $('submitFormspreeBtn');
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Saving...'; }

    localStorage.setItem(USER_AUTH_KEY, JSON.stringify({ name, email, creatorOrAgency, password: localPassword, purpose: state.selectedPurpose, source: state.selectedSource }));
    try {
      await fetch(FORMSPREE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ tool: 'ScrollTest', purpose: state.selectedPurpose, referral_source: state.selectedSource, name, email, creator_or_agency: creatorOrAgency })
      });
    } catch (_) {}

    if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Save & Continue →'; }
    state.sessionUnlocked = true;
    if ($('userBadgeTag')) { $('userBadgeTag').textContent = `Hi, ${name.split(' ')[0]}`; $('userBadgeTag').hidden = false; }
    syncPostLoginAiStudio();
    showRegisterStep(3);
  });

  on('loginView', 'submit', (e) => {
    e.preventDefault();
    const saved = getSavedUser();
    const email = ($('loginEmailInput')?.value || '').trim().toLowerCase();
    const pass = $('loginPasswordInput')?.value || '';

    if (!saved) {
      if ($('loginErrorText')) { $('loginErrorText').textContent = 'No account saved on this device yet. Tap "New here?" below to register.'; $('loginErrorText').hidden = false; }
      return;
    }
    if (saved.email.toLowerCase() !== email || saved.password !== pass) {
      if ($('loginErrorText')) { $('loginErrorText').textContent = 'Email or password does not match the profile saved on this device.'; $('loginErrorText').hidden = false; }
      return;
    }
    if ($('loginErrorText')) $('loginErrorText').hidden = true;
    state.sessionUnlocked = true;
    if ($('userBadgeTag')) { $('userBadgeTag').textContent = `Hi, ${(saved.name || 'Creator').split(' ')[0]}`; $('userBadgeTag').hidden = false; }
    if (gateModal) gateModal.hidden = true;
    syncPostLoginAiStudio();
    showView(state.pendingPostLoginStep || 'viewStep1');
  });

  on('finishRegToPreviewBtn', 'click', () => {
    if (gateModal) gateModal.hidden = true;
    syncPostLoginAiStudio();
    showView(state.pendingPostLoginStep || 'viewStep1');
  });

  function setOverlayMode(mode) {
    state.overlayMode = mode;
    if ($('overlaySafeBtn')) $('overlaySafeBtn').classList.toggle('active', mode === 'safe');
    if ($('overlayGridBtn')) $('overlayGridBtn').classList.toggle('active', mode === 'grid');
    if ($('overlayCleanBtn')) $('overlayCleanBtn').classList.toggle('active', mode === 'clean');
    const uiLayer = $('igUiLayer'), gridGuide = $('gridCropGuide');
    if (uiLayer) uiLayer.style.opacity = mode === 'clean' ? '0' : '1';
    if (gridGuide) {
      if (mode === 'grid') gridGuide.hidden = false;
      else if (mode === 'clean') gridGuide.hidden = true;
      else gridGuide.hidden = !(state.ratio === '4:5' || state.ratio === '1:1');
    }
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
    if ($('loopSeamBtn')) $('loopSeamBtn').classList.toggle('active', state.seamTesting);
    if (state.seamTesting && state.mediaType === 'video' && videoEl && videoEl.duration > 3) {
      videoEl.currentTime = Math.max(0, videoEl.duration - 2);
      videoEl.play().catch(() => {});
    }
  });

  const holdBtn = $('holdScrollBtn');
  function startHoldTest(e) {
    e.preventDefault();
    state.holdingScroll = true;
    if (holdBtn) holdBtn.classList.add('holding');
    if ($('holdBtnLabel')) $('holdBtnLabel').textContent = 'Testing Muted Scroll...';
    if (state.mediaType === 'video' && videoEl) { videoEl.muted = true; videoEl.currentTime = 0; videoEl.play().catch(() => {}); }
  }
  function endHoldTest() {
    if (!state.holdingScroll) return;
    state.holdingScroll = false;
    if (holdBtn) holdBtn.classList.remove('holding');
    if ($('holdBtnLabel')) $('holdBtnLabel').textContent = 'Hold to Test 3s Muted Scroll';
    if (state.mediaType === 'video' && videoEl) videoEl.muted = state.muted;
  }

  on('holdScrollBtn', 'mousedown', startHoldTest);
  on('holdScrollBtn', 'touchstart', startHoldTest, { passive: false });
  window.addEventListener('mouseup', endHoldTest);
  window.addEventListener('touchend', endHoldTest);

  on('prevSlideBtn', 'click', () => showSlide(state.currentSlide - 1));
  on('nextSlideBtn', 'click', () => showSlide(state.currentSlide + 1));
  on('swipeTestBtn', 'click', () => { showSlide(0); setTimeout(() => showSlide(1), 1100); });

  setInterval(() => {
    if (state.mediaType !== 'video' || !videoEl || videoEl.paused) return;
    const t = videoEl.currentTime || 0;
    if (state.seamTesting && videoEl.duration > 3) {
      if (t >= videoEl.duration - 0.08) videoEl.currentTime = 0;
      else if (t > 2.0 && t < videoEl.duration - 2.1) videoEl.currentTime = videoEl.duration - 2.0;
      if ($('auditionTimerText')) $('auditionTimerText').textContent = `LOOP CHECK (${t.toFixed(1)}s)`;
      return;
    }
    if (t >= 3.0) videoEl.currentTime = 0;
    const clamped = Math.min(3.0, t);
    if ($('auditionBarFill')) $('auditionBarFill').style.width = `${(clamped / 3.0) * 100}%`;
    if ($('auditionTimerText')) $('auditionTimerText').textContent = `${clamped.toFixed(1)}s / 3.0s FIRST IMPRESSION`;
  }, 80);

  on('backToSetupBtn', 'click', () => showView('viewStep1'));
  on('goToScoreBtn', 'click', () => showView('viewStep3'));
  on('backToPreviewBtn', 'click', () => showView('viewStep2'));
  on('startNewTestBtn', 'click', () => showView('viewStep1'));
  on('goToStep4TrialBtn', 'click', () => showView('viewStep4'));
  on('backFromTrialBtn', 'click', () => { showView(state.entryMode === 'trial-direct' ? 'viewPreStep' : 'viewStep3'); });

  on('trialSkipInput', 'input', (e) => { const v = parseFloat(e.target.value); state.trialSkipRate = isNaN(v) ? null : v; });
  on('trialWatchSecInput', 'input', (e) => { const v = parseFloat(e.target.value); state.trialWatchSec = isNaN(v) ? null : v; });
  on('trialStoryInput', 'input', (e) => { state.videoStory = e.target.value; });

  function normalizeAiField(field, fallbackWhy, fallbackAction, fallbackStatus) {
    if (!field) return { status: fallbackStatus, why: fallbackWhy, action: fallbackAction };
    if (typeof field === 'string') return { status: fallbackStatus, why: field, action: fallbackAction };
    return {
      status: (field.status || field.verdict || fallbackStatus).toString().toUpperCase().slice(0, 22),
      why: field.why || field.summary || field.observation || field.details || fallbackWhy,
      action: field.action || field.fix || field.recommendation || fallbackAction
    };
  }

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
    const totalW = weights.reduce((acc, item) => acc + item.w, 0);
    const weightedSum = weights.reduce((acc, item) => acc + (item.val * item.w), 0);
    return Math.round(weightedSum / Math.max(1, totalW));
  }

  function buildDetailedAudit() {
    const checks = [];
    const editorNotes = [];
    const creativeNotes = [];
    const skippedRules = [];
    const ins = state.videoInsights;
    const ai = state.aiAudit;
    const activeRules = getActiveRules();
    const poweredByAi = Boolean(ai && (ai.hookVerdict || ai.audioAudit || ai.visualFraming));

    if (!activeRules.check9x16) {
      skippedRules.push(`9:16 Aspect Ratio (${state.ratio} treated as intentional)`);
    }
    if (!activeRules.requireLoop) {
      skippedRules.push('Visual Loop Seam (not required for this format)');
    }

    if (poweredByAi) {
      let score = computeAdaptiveWeightedScore(ai.scoresByCategory, activeRules, ai.overallScore ?? 82);
      if (Array.isArray(ai.creativeNotes)) ai.creativeNotes.forEach((n) => creativeNotes.push(n));

      const hookInfo = normalizeAiField(ai.hookVerdict, 'AI analyzed the opening 0.0s–3.0s hook.', 'Keep the opening cut tight so focal contrast hits immediately.', 'AI HOOK SCAN');
      checks.push({ icon: '🎬', title: '1. Opening 0.0s–3.0s Hook & First-Frame Impact', status: hookInfo.status, why: hookInfo.why, action: hookInfo.action });

      const audioInfo = normalizeAiField(ai.audioAudit, 'AI evaluated vocal/music mix and silent-scroll readability.', 'Keep subtitles high-contrast for muted scrollers.', 'AI AUDIO SCAN');
      checks.push({ icon: '🎧', title: '2. Audio Track, Vocal Mix & Silent-Scroll Readability', status: audioInfo.status, why: audioInfo.why, action: audioInfo.action });

      const framingInfo = normalizeAiField(ai.visualFraming, 'AI checked composition and UI safe zones.', 'Keep faces and subtitles above the bottom 28% bar.', 'AI SAFE ZONES');
      checks.push({ icon: '📱', title: `3. Composition & UI Safe-Zone Audit (${state.ratio})`, status: framingInfo.status, why: framingInfo.why, action: framingInfo.action });

      if (activeRules.requireLoop) {
        checks.push({
          icon: '🔁',
          title: `4. Visual Loop Seam (${ins.loopMatchScore ?? 75}% Match)`,
          status: (ins.loopMatchScore ?? 75) >= 65 ? 'SMOOTH LOOP' : 'TIGHTEN END CUT',
          why: `Because this edit uses a visual loop format, end-to-start continuity was scored (${ins.loopMatchScore ?? 75}%).`,
          action: 'Trim trailing fade-outs so the ending snaps cleanly back into frame 1.'
        });
      } else {
        checks.push({
          icon: '✨',
          title: '4. Loop Seam Check (N/A — No Penalty)',
          status: 'SKIPPED (N/A)',
          why: `Format "${activeRules.label}" does not require a seamless visual loop.`,
          action: 'End cleanly on your punchline, takeaway, or CTA—no points deducted.'
        });
      }

      if (!state.cleanExport) {
        score -= 15;
        checks.push({ icon: '⚠️', title: '5. Watermark Suppression Risk (-15 pts)', status: 'RE-EXPORT CLEAN', why: 'Visible third-party logos trigger Instagram’s non-originality filter.', action: 'Export a clean master file without watermarks.' });
      } else {
        checks.push({ icon: state.dmTrigger ? '🚀' : '💬', title: '5. Clean Export & Non-Follower Reach', status: state.dmTrigger ? 'SHAREABLE' : 'READY TO POST', why: 'No watermark detected. Safe for Explore and Trial Reels.', action: 'Post with your finalized caption.' });
      }

      if (ai.editorBrief && ai.editorBrief.length > 0) {
        ai.editorBrief.forEach((item) => {
          if (typeof item === 'string' && item.trim()) editorNotes.push(item.trim());
        });
      }
      if (!editorNotes.length) editorNotes.push('No major pacing blockers detected.');

      score = Math.max(0, Math.min(100, score));
      return { score, checks, editorNotes, creativeNotes, skippedRules, poweredByAi: true };
    }

    let score = 100;
    if (state.mediaType === 'video' && ins.hookDelta !== null && ins.hookDelta < 18) {
      score -= 12;
      checks.push({ icon: '⚡', title: `1. Opening Hook Velocity (${ins.hookDelta}/100) (-12 pts)`, status: 'TRIM 0.0s–0.8s', why: 'Minimal visual change in the first second.', action: 'Start right on movement or add a subtle zoom-in.' });
      editorNotes.push(`Trim 0.0s–0.8s where opening movement measured ${ins.hookDelta}/100.`);
    } else {
      checks.push({ icon: '🔥', title: '1. Opening Visual Hook Ready', status: 'STOPS SCROLL', why: `${ins.lightingLabel} creates clear opening contrast.`, action: 'Keep frame 1 sharp.' });
    }

    checks.push({
      icon: ins.uiCollisionRisk ? '📱' : '✅',
      title: `2. Safe Zone & Grid Framing (${state.ratio})`,
      status: ins.uiCollisionRisk ? 'SHIFT TEXT UP' : 'CLEAR ZONES',
      why: ins.uiCollisionRisk ? 'Details detected inside bottom 28% or right 16% UI zones.' : 'Primary focal area is clear of Instagram buttons.',
      action: ins.uiCollisionRisk ? 'Shift subtitles up ~15%.' : 'Keep cover titles centered.'
    });

    if (!activeRules.check9x16) {
      creativeNotes.push(`Posting in ${state.ratio} instead of 9:16? No penalty applied—double-check your 3:4 profile grid crop.`);
    }
    if (!state.cleanExport) score -= 15;
    if (!editorNotes.length) editorNotes.push('Baseline technical checks look solid.');

    return { score: Math.max(0, Math.min(100, score)), checks, editorNotes, creativeNotes, skippedRules, poweredByAi: false };
  }

  function wrapTextLines(c, text, maxWidth) {
    const allLines = [];
    String(text || '').split(/\n+/).forEach((para) => {
      const words = para.trim().split(/\s+/).filter(Boolean);
      if (!words.length) return;
      let current = '';
      words.forEach((word) => {
        const test = current ? `${current} ${word}` : word;
        if (c.measureText(test).width > maxWidth && current) { allLines.push(current); current = word; }
        else current = test;
      });
      if (current) allLines.push(current);
    });
    return allLines;
  }

  function drawLines(c, lines, x, startY, lineHeight) {
    let y = startY;
    lines.forEach((ln) => { c.fillText(ln, x, y); y += lineHeight; });
    return y;
  }

  async function generatePreFlightPdf() {
    if (!window.jspdf || !window.jspdf.jsPDF) { alert('PDF engine is still loading—please tap again in 1 second.'); return; }
    const report = buildDetailedAudit();
    const user = getSavedUser();
    const p1 = $('pdfPage1Canvas'), c1 = p1.getContext('2d');
    const W = p1.width, H = p1.height, M = 128, CW = W - M * 2;

    c1.fillStyle = '#ffffff'; c1.fillRect(0, 0, W, H);
    c1.fillStyle = '#0f1117'; c1.fillRect(0, 0, W, 280);
    c1.fillStyle = '#60a5fa'; c1.font = '700 24px "JetBrains Mono", monospace';
    c1.fillText('SCROLLTEST • AI ADAPTIVE PRE-FLIGHT AUDIT', M, 84);
    c1.fillStyle = '#ffffff'; c1.font = '800 62px "Plus Jakarta Sans", Inter, sans-serif';
    c1.fillText('Video & Audio Retention Audit', M, 164);
    c1.fillStyle = '#cbd5e1'; c1.font = '500 28px Inter, sans-serif';
    c1.fillText(`Format: ${state.detectedFormatLabel}  •  Ratio: ${state.ratio}  •  ${user?.name || 'Creator'}`, M, 224);

    let y = 330;
    c1.fillStyle = '#f8fafc'; c1.strokeStyle = '#cbd5e1'; c1.lineWidth = 3;
    c1.beginPath(); c1.roundRect(M, y, CW, 240, 28); c1.fill(); c1.stroke();
    c1.fillStyle = '#0f1117'; c1.font = '800 120px "Plus Jakarta Sans", Inter, sans-serif';
    c1.fillText(`${report.score}`, M + 56, y + 152);
    c1.fillStyle = '#64748b'; c1.font = '700 42px "Plus Jakarta Sans", Inter, sans-serif';
    c1.fillText('/ 100', M + 275, y + 152);
    c1.fillStyle = '#475569'; c1.font = '500 28px Inter, sans-serif';
    const noteLine = report.skippedRules.length ? `Skipped (0 penalty): ${report.skippedRules.join(', ')}` : 'All applicable rules scored.';
    drawLines(c1, wrapTextLines(c1, noteLine, CW - 540), M + 460, y + 100, 38);
    y += 280;

    report.checks.forEach((item) => {
      c1.font = '400 26px Inter, sans-serif';
      const whyLines = wrapTextLines(c1, `Finding: ${item.why}`, CW - 96);
      const actLines = wrapTextLines(c1, `Action: ${item.action}`, CW - 96);
      const cardH = 92 + (whyLines.length + actLines.length) * 38 + 40;
      c1.fillStyle = '#f8fafc'; c1.strokeStyle = '#e2e8f0'; c1.lineWidth = 2.5;
      c1.beginPath(); c1.roundRect(M, y, CW, cardH, 22); c1.fill(); c1.stroke();
      c1.fillStyle = '#0f1117'; c1.font = '800 30px Inter, sans-serif';
      c1.fillText(`${item.icon}  ${item.title}`, M + 44, y + 54);
      c1.fillStyle = '#475569'; c1.font = '400 26px Inter, sans-serif';
      const nextY = drawLines(c1, whyLines, M + 44, y + 102, 38);
      c1.fillStyle = '#0f1117'; c1.font = '600 26px Inter, sans-serif';
      drawLines(c1, actLines, M + 44, nextY + 10, 38);
      y += cardH + 22;
    });

    const p2 = $('pdfPage2Canvas'), c2 = p2.getContext('2d');
    c2.fillStyle = '#ffffff'; c2.fillRect(0, 0, W, H);
    c2.fillStyle = '#0f1117'; c2.fillRect(0, 0, W, 200);
    c2.fillStyle = '#60a5fa'; c2.font = '700 24px "JetBrains Mono", monospace';
    c2.fillText('SCROLLTEST • PAGE 2 OF 2', M, 76);
    c2.fillStyle = '#ffffff'; c2.font = '800 54px "Plus Jakarta Sans", Inter, sans-serif';
    c2.fillText('Editor Action Brief & Caption', M, 148);

    let y2 = 260;
    c2.font = '400 28px Inter, sans-serif';
    const bullets = report.editorNotes.slice(0, 6).map((n) => wrapTextLines(c2, `• ${n}`, CW - 96));
    let bh = 110 + bullets.reduce((a, b) => a + b.length * 42 + 14, 0);
    c2.fillStyle = '#fff8f6'; c2.strokeStyle = '#fecaca'; c2.lineWidth = 3;
    c2.beginPath(); c2.roundRect(M, y2, CW, bh, 24); c2.fill(); c2.stroke();
    c2.fillStyle = '#b91c1c'; c2.font = '800 34px Inter, sans-serif';
    c2.fillText('Editor Action Brief', M + 44, y2 + 60);
    c2.fillStyle = '#1e293b'; c2.font = '400 28px Inter, sans-serif';
    let ey = y2 + 114;
    bullets.forEach((b) => { ey = drawLines(c2, b, M + 44, ey, 42) + 14; });
    y2 += bh + 38;

    const capLines = wrapTextLines(c2, state.finalCaption || 'No caption finalized yet.', CW - 96);
    const ch = 110 + capLines.length * 42 + 40;
    c2.fillStyle = '#f0fdf4'; c2.strokeStyle = '#bbf7d0'; c2.lineWidth = 3;
    c2.beginPath(); c2.roundRect(M, y2, CW, ch, 24); c2.fill(); c2.stroke();
    c2.fillStyle = '#15803d'; c2.font = '800 34px Inter, sans-serif';
    c2.fillText('Finalized Instagram Caption', M + 44, y2 + 60);
    c2.fillStyle = '#0f1117'; c2.font = '500 28px Inter, sans-serif';
    drawLines(c2, capLines, M + 44, y2 + 114, 42);

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    pdf.addImage(p1.toDataURL('image/png'), 'PNG', 0, 0, 210, 297);
    pdf.addPage();
    pdf.addImage(p2.toDataURL('image/png'), 'PNG', 0, 0, 210, 297);
    pdf.save('ScrollTest-AI-PreFlight-Audit.pdf');
  }

  on('downloadDetailedPdfBtn', 'click', generatePreFlightPdf);

  function compressScreenshotForWorker(dataUrl) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 1080 / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', 0.8).split(',')[1] || '');
      };
      img.onerror = () => resolve('');
      img.src = dataUrl;
    });
  }

  async function runTrialInsightsAnalysisAndPdf() {
    if (!state.hasUploadedFile) {
      if ($('trialStepError')) { $('trialStepError').textContent = 'Please attach your Trial Reel video first.'; $('trialStepError').hidden = false; }
      return;
    }
    if (!state.trialScreenshots.length && state.trialSkipRate === null) {
      if ($('trialStepError')) { $('trialStepError').textContent = 'Please attach at least 1 Insights screenshot or enter your 3-second skip rate %.'; $('trialStepError').hidden = false; }
      return;
    }
    if ($('trialStepError')) $('trialStepError').hidden = true;
    const btn = $('downloadTrialDiagnosisPdfBtn'), loadCard = $('trialAnalyzeLoadingCard');
    if (btn) { btn.disabled = true; btn.textContent = '⏳ Comparing New Video vs. Previous & Reading Insights...'; }
    if (loadCard) { loadCard.hidden = false; startLoadingFunFacts('trialAnalyzeFunFact'); }

    if (!state.extractedFrames.length && state.uploadedFileObj && state.uploadedFileObj.type.startsWith('video/')) {
      try { await extractStoryboardAndAudio(state.uploadedFileObj); } catch (_) {}
    }

    const pastHistory = getCreatorLearningHistory();
    const screenshotPayloads = [];
    for (const ss of state.trialScreenshots.slice(0, 5)) {
      const b64 = await compressScreenshotForWorker(ss.dataUrl);
      if (b64) screenshotPayloads.push(b64);
    }

    let diagnosis = null;
    try {
      const response = await fetch(AI_SCANNER_WORKER_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'trial_insights',
          screenshots: screenshotPayloads,
          videoFrames: state.extractedFrames.slice(0, 6),
          audioBase64: state.extractedAudioBase64,
          audioMimeType: 'audio/wav',
          skipRate: state.trialSkipRate,
          watchSec: state.trialWatchSec,
          duration: state.duration || 0,
          ratio: state.ratio,
          detectedFormat: state.detectedFormatLabel,
          videoContext: ($('trialStoryInput')?.value || state.videoStory || '').trim(),
          pastLearnings: pastHistory.slice(0, 3)
        })
      });
      if (response.ok) {
        const payload = await response.json();
        if (payload?.diagnosis) diagnosis = payload.diagnosis;
      }
    } catch (_) {}

    if (!diagnosis) {
      diagnosis = {
        formatComparisonTag: pastHistory.length ? 'TRIAL REEL COMPARISON' : 'FIRST TRIAL BASELINE',
        formatComparisonSummary: 'Evaluated on cold-audience retention metrics.',
        detectedNewFormat: state.detectedFormatLabel,
        detectedNewStory: state.videoStory,
        headlineVerdict: state.trialSkipRate !== null && state.trialSkipRate > 60 ? 'High Cold-Audience Hook Drop-Off' : 'Strong Non-Follower Hold',
        extractedMetricsSummary: `3s Skip Rate: ${state.trialSkipRate ?? 'From Screenshot'}%`,
        whatWorkedWell: 'Viewers responded to your visual framing and audio.',
        audienceBehaviorDiagnosis: 'Non-followers judge the premise in the first 2 seconds.',
        howToImprove: ['Lead with peak visual motion.', 'Add a concise center hook caption.', 'Keep the ending tight.'],
        nextExperimentForCreator: 'Test a tighter opening cut on your next Trial Reel.'
      };
    }

    saveCreatorLearningEntry({
      fileName: state.fileName,
      format: diagnosis.detectedNewFormat || state.detectedFormatLabel,
      storySummary: diagnosis.detectedNewStory || state.videoStory,
      skipRate: state.trialSkipRate,
      watchSec: state.trialWatchSec,
      whatWorked: diagnosis.whatWorkedWell,
      whatToImprove: Array.isArray(diagnosis.howToImprove) ? diagnosis.howToImprove[0] : '',
      nextExperiment: diagnosis.nextExperimentForCreator
    });

    if (window.jspdf?.jsPDF) {
      const p1 = $('pdfPage1Canvas'), c1 = p1.getContext('2d');
      const W = p1.width, H = p1.height, M = 128, CW = W - M * 2;
      c1.fillStyle = '#ffffff'; c1.fillRect(0, 0, W, H);
      c1.fillStyle = '#06281e'; c1.fillRect(0, 0, W, 280);
      c1.fillStyle = '#34d399'; c1.font = '700 24px "JetBrains Mono", monospace';
      c1.fillText('SCROLLTEST • TRIAL REEL PERFORMANCE LAB', M, 84);
      c1.fillStyle = '#ffffff'; c1.font = '800 58px "Plus Jakarta Sans", Inter, sans-serif';
      c1.fillText(diagnosis.headlineVerdict || 'Trial Reel Insights Report', M, 168);
      c1.fillStyle = '#a7f3d0'; c1.font = '500 28px Inter, sans-serif';
      c1.fillText(diagnosis.extractedMetricsSummary || '', M, 224);
      let y = 340;
      c1.fillStyle = '#0f1117'; c1.font = '800 34px Inter, sans-serif';
      c1.fillText(diagnosis.formatComparisonTag || 'Comparison', M, y); y += 46;
      c1.fillStyle = '#334155'; c1.font = '400 28px Inter, sans-serif';
      y = drawLines(c1, wrapTextLines(c1, diagnosis.formatComparisonSummary || '', CW), M, y, 40) + 40;
      c1.fillStyle = '#0f1117'; c1.font = '800 34px Inter, sans-serif';
      c1.fillText('What Worked Well', M, y); y += 44;
      c1.fillStyle = '#334155'; c1.font = '400 28px Inter, sans-serif';
      y = drawLines(c1, wrapTextLines(c1, diagnosis.whatWorkedWell || '', CW), M, y, 40) + 40;
      c1.fillStyle = '#0f1117'; c1.font = '800 34px Inter, sans-serif';
      c1.fillText('Next Experiment', M, y); y += 44;
      c1.fillStyle = '#334155'; c1.font = '400 28px Inter, sans-serif';
      drawLines(c1, wrapTextLines(c1, diagnosis.nextExperimentForCreator || '', CW), M, y, 40);

      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      pdf.addImage(p1.toDataURL('image/png'), 'PNG', 0, 0, 210, 297);
      pdf.save('ScrollTest-Trial-Reel-Insights-Report.pdf');
    }

    stopLoadingFunFacts('', 'trialAnalyzeFunFact');
    if (loadCard) loadCard.hidden = true;
    if (btn) { btn.disabled = false; btn.textContent = 'Analyze Trial Insights & Download Dedicated PDF ↓'; }
    syncCreatorMemoryBanner();
  }

  on('downloadTrialDiagnosisPdfBtn', 'click', runTrialInsightsAnalysisAndPdf);

  try {
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme) setTheme(savedTheme);
  } catch (_) {}
})();

(() => {
  const THEME_KEY = 'scrolltest_theme_v3';
  const USER_AUTH_KEY = 'scrolltest_local_user_v1';
  const FORMSPREE_URL = 'https://formspree.io/f/xgaywlyb';

  const FORMAT_LABELS = {
    'talking-head': 'Talking / Tips',
    'meme-trend': 'Meme / Trend',
    'cinematic': 'Aesthetic / No-Text',
    'comedy': 'Comedy / Skit',
    'transformation': 'Before & After',
    'product': 'Product / Local Spot',
    'carousel': 'Photo Carousel'
  };

  const RATIO_SPECS = {
    '9:16':   { cls: 'ratio-9-16',  label: '9:16 Full Screen (Reels)' },
    '4:5':    { cls: 'ratio-4-5',   label: '4:5 Tall Feed Post' },
    '3:4':    { cls: 'ratio-3-4',   label: '3:4 Profile Grid Fit' },
    '1:1':    { cls: 'ratio-1-1',   label: '1:1 Square Post' },
    '16:9':   { cls: 'ratio-16-9',  label: '16:9 Wide Video' },
    '1.91:1': { cls: 'ratio-191-1', label: '1.91:1 Wide Banner' }
  };

  const state = {
    theme: 'light',
    hasUploadedFile: false,
    mediaType: 'none', // 'video' | 'carousel' | 'none'
    fileName: '',
    slides: [],
    currentSlide: 0,
    resolution: '',
    duration: 0,
    motionScore: null,
    capturedFrameDataUrl: null,
    trialScreenshotDataUrl: null,
    trialSkipRate: null,
    format: 'talking-head',
    ratio: '9:16',
    tags: [],
    textless: false,
    dialogue: true,
    cleanExport: true,
    dmTrigger: false,
    trendNotes: '',
    trendLink: '',
    caption: '',
    overlayMode: 'safe',
    muted: true,
    seamTesting: false,
    holdingScroll: false,
    sessionUnlocked: false,
    selectedPurpose: '',
    selectedSource: ''
  };

  const $ = (id) => document.getElementById(id);
  const videoEl = $('previewVideo');
  const imageEl = $('previewImage');
  const deviceShell = $('deviceShell');
  const analysisCanvas = $('analysisCanvas');
  const ctx = analysisCanvas.getContext('2d', { willReadFrequently: true });

  function getSavedUser() {
    try {
      return JSON.parse(localStorage.getItem(USER_AUTH_KEY));
    } catch (_) {
      return null;
    }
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

  // Switch between Step 1, Step 2, and Step 3 views
  function goToWizardStep(step) {
    $('viewStep1').hidden = step !== 1;
    $('viewStep2').hidden = step !== 2;
    $('viewStep3').hidden = step !== 3;

    ['navStep1', 'navStep2', 'navStep3'].forEach((id, idx) => {
      const el = $(id);
      const num = idx + 1;
      el.classList.toggle('active', num === step);
      el.classList.toggle('done', num < step);
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (step === 2 && state.mediaType === 'video') {
      videoEl.play().catch(() => {});
    }
    if (step === 3) {
      const report = buildDetailedAudit();
      $('finalScoreValue').textContent = report.score;
      const badge = $('finalScoreBadge');
      if (report.score >= 80) {
        badge.textContent = 'Strong Technical Setup';
        badge.className = 'status-pill';
      } else {
        badge.textContent = 'Easy Improvements Available';
        badge.className = 'status-pill warn';
      }
    }
  }

  // Format Pills (including Meme / Trend on the left)
  document.querySelectorAll('#formatPills .select-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('#formatPills .select-pill').forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      state.format = pill.dataset.format;

      $('trendContextBox').hidden = state.format !== 'meme-trend';

      if (state.format === 'cinematic') {
        state.textless = true;
        $('textlessToggle').checked = true;
      }
      if (state.format === 'carousel' && state.ratio === '9:16') {
        setRatio('4:5');
      }
    });
  });

  $('trendNotesInput').addEventListener('input', (e) => { state.trendNotes = e.target.value; });
  $('trendLinkInput').addEventListener('input', (e) => { state.trendLink = e.target.value; });

  // Aspect Ratio Pills
  function setRatio(ratio) {
    state.ratio = ratio;
    document.querySelectorAll('#ratioPills .ratio-pill').forEach((p) => {
      p.classList.toggle('active', p.dataset.ratio === ratio);
    });
    const spec = RATIO_SPECS[ratio] || RATIO_SPECS['9:16'];
    deviceShell.className = 'device-shell ' + spec.cls;
    $('ratioDimensionHint').textContent = spec.label;

    if ((ratio === '4:5' || ratio === '1:1') && state.overlayMode === 'safe') {
      $('gridCropGuide').hidden = false;
    } else if (state.overlayMode !== 'grid') {
      $('gridCropGuide').hidden = true;
    }
  }

  document.querySelectorAll('#ratioPills .ratio-pill').forEach((pill) => {
    pill.addEventListener('click', () => setRatio(pill.dataset.ratio));
  });

  // Built-in & Custom Topic Tags
  function renderSelectedTags() {
    $('tagCounterText').textContent = `${state.tags.length} selected`;
    document.querySelectorAll('#builtinTagCloud .tag-chip').forEach((chip) => {
      chip.classList.toggle('active', state.tags.includes(chip.dataset.tag));
    });

    const bar = $('selectedTagsBar');
    bar.innerHTML = state.tags.map((t) => `
      <span class="active-tag-pill">
        #${t.replace(/\s+/g, '')}
        <button type="button" data-remove-tag="${t}" aria-label="Remove tag">&times;</button>
      </span>
    `).join('');

    bar.querySelectorAll('button[data-remove-tag]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.removeTag;
        state.tags = state.tags.filter((x) => x !== target);
        renderSelectedTags();
      });
    });
  }

  document.querySelectorAll('#builtinTagCloud .tag-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const tag = chip.dataset.tag;
      if (state.tags.includes(tag)) {
        state.tags = state.tags.filter((t) => t !== tag);
      } else if (state.tags.length < 6) {
        state.tags.push(tag);
      }
      renderSelectedTags();
    });
  });

  function addCustomTag() {
    const raw = $('customTagInput').value.trim().replace(/^#/, '');
    if (!raw) return;
    if (!state.tags.includes(raw) && state.tags.length < 6) {
      state.tags.push(raw);
      renderSelectedTags();
    }
    $('customTagInput').value = '';
  }

  $('addCustomTagBtn').addEventListener('click', addCustomTag);
  $('customTagInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addCustomTag();
    }
  });

  // Toggles & Inputs
  $('textlessToggle').addEventListener('change', (e) => { state.textless = e.target.checked; });
  $('dialogueToggle').addEventListener('change', (e) => { state.dialogue = e.target.checked; });
  $('cleanExportToggle').addEventListener('change', (e) => { state.cleanExport = e.target.checked; });
  $('dmTriggerToggle').addEventListener('change', (e) => { state.dmTrigger = e.target.checked; });

  $('captionInput').addEventListener('input', (e) => {
    state.caption = e.target.value;
    $('liveCaptionOverlay').textContent = state.caption.trim() || 'Your opening caption line appears here...';
  });

  $('trialScreenshotInput').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      state.trialScreenshotDataUrl = reader.result;
      $('trialScreenshotLabel').textContent = '✓ Screenshot Attached';
    };
    reader.readAsDataURL(file);
  });

  $('trialSkipInput').addEventListener('input', (e) => {
    const v = parseFloat(e.target.value);
    state.trialSkipRate = isNaN(v) ? null : v;
  });

  // Media Upload Handler (Required before proceeding)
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
      if (diff < minDiff) {
        minDiff = diff;
        best = t;
      }
    });
    return best.key;
  }

  $('mediaInput').addEventListener('change', (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const first = files[0];
    state.hasUploadedFile = true;
    state.fileName = first.name;
    $('dropZone').classList.add('has-file');
    $('step1ValidationError').hidden = true;

    if (first.type.startsWith('video/')) {
      loadVideoFile(first);
    } else if (first.type.startsWith('image/')) {
      loadImageSlides(files.filter((f) => f.type.startsWith('image/')).slice(0, 20));
    }
  });

  function loadVideoFile(file) {
    state.mediaType = 'video';
    state.slides = [];
    state.currentSlide = 0;
    $('carouselHud').hidden = true;
    $('swipeTestBtn').hidden = true;
    imageEl.hidden = true;
    videoEl.hidden = false;

    const url = URL.createObjectURL(file);
    videoEl.src = url;
    videoEl.muted = state.muted;

    videoEl.onloadedmetadata = () => {
      const w = videoEl.videoWidth;
      const h = videoEl.videoHeight;
      state.resolution = `${w} × ${h} px`;
      state.duration = videoEl.duration || 0;
      $('uploadTitleText').textContent = `✓ Video Ready: ${file.name}`;
      $('uploadSubText').textContent = `${w}×${h} • ${state.duration.toFixed(1)} seconds`;
      setRatio(detectClosestRatio(w, h));
      analyzeVideoFrames();
    };
  }

  function analyzeVideoFrames() {
    const captureAt = (timeSec) => new Promise((resolve) => {
      const target = Math.min(timeSec, Math.max(0, (videoEl.duration || 1) - 0.1));
      videoEl.currentTime = target;
      videoEl.onseeked = () => {
        ctx.drawImage(videoEl, 0, 0, analysisCanvas.width, analysisCanvas.height);
        const imgData = ctx.getImageData(0, 0, analysisCanvas.width, analysisCanvas.height).data;
        const dataUrl = analysisCanvas.toDataURL('image/jpeg', 0.8);
        resolve({ imgData, dataUrl });
      };
    });

    (async () => {
      try {
        const f1 = await captureAt(0.15);
        state.capturedFrameDataUrl = f1.dataUrl;
        if (videoEl.duration >= 1.5) {
          const f2 = await captureAt(2.2);
          let diffSum = 0;
          for (let i = 0; i < f1.imgData.length; i += 16) {
            diffSum += Math.abs(f1.imgData[i] - f2.imgData[i]);
          }
          const avgDiff = diffSum / (f1.imgData.length / 16);
          state.motionScore = Math.min(100, Math.round(avgDiff * 2.2));
        } else {
          state.motionScore = 65;
        }
        videoEl.currentTime = 0;
      } catch (_) {}
    })();
  }

  function loadImageSlides(files) {
    state.mediaType = 'carousel';
    state.slides = files.map((f) => ({ url: URL.createObjectURL(f), name: f.name }));
    state.currentSlide = 0;

    videoEl.pause();
    videoEl.hidden = true;
    imageEl.hidden = false;

    $('uploadTitleText').textContent = `✓ ${files.length} Photo(s) Ready`;
    $('uploadSubText').textContent = files.length > 1 ? 'Multi-slide carousel loaded' : files[0].name;

    if (files.length > 1) {
      document.querySelectorAll('#formatPills .select-pill').forEach((p) => {
        p.classList.toggle('active', p.dataset.format === 'carousel');
      });
      state.format = 'carousel';
      $('carouselHud').hidden = false;
      $('swipeTestBtn').hidden = false;
    } else {
      $('carouselHud').hidden = true;
      $('swipeTestBtn').hidden = true;
    }
    showSlide(0);
  }

  function showSlide(idx) {
    if (!state.slides.length) return;
    state.currentSlide = (idx + state.slides.length) % state.slides.length;
    imageEl.src = state.slides[state.currentSlide].url;
    $('slideCounterPill').textContent = `${state.currentSlide + 1} / ${state.slides.length}`;

    imageEl.onload = () => {
      if (state.currentSlide === 0) {
        const w = imageEl.naturalWidth;
        const h = imageEl.naturalHeight;
        state.resolution = `${w} × ${h} px`;
        setRatio(detectClosestRatio(w, h));
        ctx.drawImage(imageEl, 0, 0, analysisCanvas.width, analysisCanvas.height);
        state.capturedFrameDataUrl = analysisCanvas.toDataURL('image/jpeg', 0.82);
      }
    };
  }

  // ==========================================================
  // STEP 1 -> SIGN-IN / REGISTER GATE -> STEP 2 PREVIEW
  // ==========================================================
  const gateModal = $('gateModal');
  const loginView = $('loginView');
  const registerForm = $('registerForm');

  $('proceedFromStep1Btn').addEventListener('click', () => {
    if (!state.hasUploadedFile) {
      $('step1ValidationError').textContent = 'Please upload your video or photo(s) first before continuing.';
      $('step1ValidationError').hidden = false;
      return;
    }
    if (!state.tags.length) {
      $('step1ValidationError').textContent = 'Please select or add at least 1 topic tag so we can generate custom captions for your PDF.';
      $('step1ValidationError').hidden = false;
      return;
    }
    $('step1ValidationError').hidden = true;

    if (state.sessionUnlocked) {
      goToWizardStep(2);
    } else {
      openGateModal();
    }
  });

  function openGateModal() {
    const savedUser = getSavedUser();
    gateModal.hidden = false;
    $('gateStepTag').textContent = 'SIGN IN';
    $('gateModalTitle').textContent = 'Sign In to Open Your Live Preview';
    loginView.hidden = false;
    registerForm.hidden = true;
    $('loginEmailInput').value = savedUser ? (savedUser.email || '') : '';
    $('loginPasswordInput').value = '';
    $('loginErrorText').hidden = true;
  }

  function showRegisterStep(stepNum) {
    loginView.hidden = true;
    registerForm.hidden = false;
    $('regStep1').hidden = stepNum !== 1;
    $('regStep2').hidden = stepNum !== 2;
    $('regStep3').hidden = stepNum !== 3;
    $('gateStepTag').textContent = `STEP ${stepNum} OF 3`;
    $('gateModalTitle').textContent = stepNum === 3
      ? 'Profile Ready!'
      : 'Create Your ScrollTest Profile';
  }

  $('closeGateBtn').addEventListener('click', () => { gateModal.hidden = true; });
  $('switchToRegisterBtn').addEventListener('click', () => showRegisterStep(1));
  $('switchToLoginBtn').addEventListener('click', () => openGateModal());
  $('backToStep1Btn').addEventListener('click', () => showRegisterStep(1));

  document.querySelectorAll('#purposeChoices .choice-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#purposeChoices .choice-pill').forEach((b) => b.classList.remove('selected'));
      btn.classList.add('selected');
      state.selectedPurpose = btn.dataset.val;
    });
  });

  document.querySelectorAll('#sourceChoices .choice-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#sourceChoices .choice-pill').forEach((b) => b.classList.remove('selected'));
      btn.classList.add('selected');
      state.selectedSource = btn.dataset.val;
    });
  });

  $('toStep2Btn').addEventListener('click', () => {
    if (!state.selectedPurpose || !state.selectedSource) {
      $('step1Error').hidden = false;
      return;
    }
    $('step1Error').hidden = true;
    showRegisterStep(2);
  });

  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = $('regNameInput').value.trim();
    const email = $('regEmailInput').value.trim();
    const creatorOrAgency = $('regOrgInput').value.trim();
    const localPassword = $('regPasswordInput').value;

    if (!name || !email || !creatorOrAgency || localPassword.length < 4) {
      $('step2Error').textContent = 'Please complete all fields (password must be at least 4 characters).';
      $('step2Error').hidden = false;
      return;
    }

    $('step2Error').hidden = true;
    const submitBtn = $('submitFormspreeBtn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Saving...';

    localStorage.setItem(USER_AUTH_KEY, JSON.stringify({
      name,
      email,
      creatorOrAgency,
      password: localPassword,
      purpose: state.selectedPurpose,
      source: state.selectedSource
    }));

    try {
      await fetch(FORMSPREE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          tool: 'ScrollTest',
          purpose: state.selectedPurpose,
          referral_source: state.selectedSource,
          name,
          email,
          creator_or_agency: creatorOrAgency
        })
      });
    } catch (_) {}

    submitBtn.disabled = false;
    submitBtn.textContent = 'Save & Continue →';
    state.sessionUnlocked = true;
    $('userBadgeTag').textContent = `Hi, ${name.split(' ')[0]}`;
    $('userBadgeTag').hidden = false;
    showRegisterStep(3);
  });

  loginView.addEventListener('submit', (e) => {
    e.preventDefault();
    const saved = getSavedUser();
    const email = $('loginEmailInput').value.trim().toLowerCase();
    const pass = $('loginPasswordInput').value;

    if (!saved) {
      $('loginErrorText').textContent = 'No account saved on this device yet. Tap "New here?" below to register.';
      $('loginErrorText').hidden = false;
      return;
    }
    if (saved.email.toLowerCase() !== email || saved.password !== pass) {
      $('loginErrorText').textContent = 'Email or password does not match the profile saved on this device.';
      $('loginErrorText').hidden = false;
      return;
    }

    $('loginErrorText').hidden = true;
    state.sessionUnlocked = true;
    $('userBadgeTag').textContent = `Hi, ${saved.name.split(' ')[0]}`;
    $('userBadgeTag').hidden = false;
    gateModal.hidden = true;
    goToWizardStep(2);
  });

  $('finishRegToPreviewBtn').addEventListener('click', () => {
    gateModal.hidden = true;
    goToWizardStep(2);
  });

  // ==========================================================
  // STEP 2 PREVIEW CONTROLS
  // ==========================================================
  function setOverlayMode(mode) {
    state.overlayMode = mode;
    $('overlaySafeBtn').classList.toggle('active', mode === 'safe');
    $('overlayGridBtn').classList.toggle('active', mode === 'grid');
    $('overlayCleanBtn').classList.toggle('active', mode === 'clean');

    const uiLayer = $('igUiLayer');
    const gridGuide = $('gridCropGuide');

    if (mode === 'clean') {
      uiLayer.style.opacity = '0';
    } else if (mode === 'grid') {
      uiLayer.style.opacity = '1';
      gridGuide.hidden = false;
    } else {
      uiLayer.style.opacity = '1';
      gridGuide.hidden = !(state.ratio === '4:5' || state.ratio === '1:1');
    }
  }

  $('overlaySafeBtn').addEventListener('click', () => setOverlayMode('safe'));
  $('overlayGridBtn').addEventListener('click', () => setOverlayMode('grid'));
  $('overlayCleanBtn').addEventListener('click', () => setOverlayMode('clean'));

  $('muteToggleBtn').addEventListener('click', () => {
    state.muted = !state.muted;
    videoEl.muted = state.muted;
    $('muteToggleBtn').textContent = state.muted ? 'Muted' : 'Sound On';
    $('audioStateBadge').textContent = state.muted ? 'MUTED' : 'SOUND ON';
  });

  $('loopSeamBtn').addEventListener('click', () => {
    state.seamTesting = !state.seamTesting;
    $('loopSeamBtn').classList.toggle('active', state.seamTesting);
    if (state.seamTesting && state.mediaType === 'video' && videoEl.duration > 3) {
      videoEl.currentTime = Math.max(0, videoEl.duration - 2);
      videoEl.play().catch(() => {});
    }
  });

  const holdBtn = $('holdScrollBtn');
  function startHoldTest(e) {
    e.preventDefault();
    state.holdingScroll = true;
    holdBtn.classList.add('holding');
    $('holdBtnLabel').textContent = 'Testing Muted Scroll...';
    if (state.mediaType === 'video') {
      videoEl.muted = true;
      videoEl.currentTime = 0;
      videoEl.play().catch(() => {});
    }
  }
  function endHoldTest() {
    if (!state.holdingScroll) return;
    state.holdingScroll = false;
    holdBtn.classList.remove('holding');
    $('holdBtnLabel').textContent = 'Hold to Test 3s Muted Scroll';
    if (state.mediaType === 'video') {
      videoEl.muted = state.muted;
    }
  }

  holdBtn.addEventListener('mousedown', startHoldTest);
  holdBtn.addEventListener('touchstart', startHoldTest, { passive: false });
  window.addEventListener('mouseup', endHoldTest);
  window.addEventListener('touchend', endHoldTest);

  $('prevSlideBtn').addEventListener('click', () => showSlide(state.currentSlide - 1));
  $('nextSlideBtn').addEventListener('click', () => showSlide(state.currentSlide + 1));
  $('swipeTestBtn').addEventListener('click', () => {
    showSlide(0);
    setTimeout(() => showSlide(1), 1100);
  });

  setInterval(() => {
    if (state.mediaType !== 'video' || videoEl.paused) return;
    const t = videoEl.currentTime || 0;
    if (state.seamTesting && videoEl.duration > 3) {
      if (t >= videoEl.duration - 0.08) videoEl.currentTime = 0;
      else if (t > 2.0 && t < videoEl.duration - 2.1) videoEl.currentTime = videoEl.duration - 2.0;
      $('auditionTimerText').textContent = `LOOP CHECK (${t.toFixed(1)}s)`;
      return;
    }
    if (t >= 3.0) videoEl.currentTime = 0;
    const clamped = Math.min(3.0, t);
    $('auditionBarFill').style.width = `${(clamped / 3.0) * 100}%`;
    $('auditionTimerText').textContent = `${clamped.toFixed(1)}s / 3.0s FIRST IMPRESSION`;
  }, 80);

  $('backToSetupBtn').addEventListener('click', () => goToWizardStep(1));
  $('goToScoreBtn').addEventListener('click', () => goToWizardStep(3));
  $('backToPreviewBtn').addEventListener('click', () => goToWizardStep(2));
  $('startNewTestBtn').addEventListener('click', () => goToWizardStep(1));

  // ==========================================================
  // SUPER-DETAILED AUDIT + CAPTION GENERATOR + 2-PAGE PDF
  // ==========================================================
  function generateTailoredCaptions() {
    const primaryTag = state.tags[0] || 'Daily Moments';
    const secondaryTag = state.tags[1] || 'Creator Life';
    const cleanHashtags = state.tags
      .slice(0, 5)
      .map((t) => '#' + t.replace(/[^a-zA-Z0-9\u0900-\u097F]/g, '').toLowerCase())
      .join(' ');

    const trendHook = state.trendNotes.trim()
      ? `POV: ${state.trendNotes.trim()} 😂`
      : `Tell me I'm not the only one who relates to this 👀`;

    const optionsByFormat = {
      'meme-trend': [
        `${trendHook} Send this to the one friend who needs to see it today 😂👇 ${cleanHashtags}`,
        `When ${primaryTag.toLowerCase()} hits way too close to home 💀 Which slide/moment is you? ${cleanHashtags}`,
        `Saved this audio just for this exact ${primaryTag.toLowerCase()} moment 🔥 Tag someone who gets it! ${cleanHashtags}`
      ],
      'talking-head': [
        `3 things I wish someone told me earlier about ${primaryTag.toLowerCase()} 💡 Save this before your next post! ${cleanHashtags}`,
        `Stop making this common ${primaryTag.toLowerCase()} mistake—here's what actually works instead 👇 ${cleanHashtags}`,
        `The honest truth about ${primaryTag.toLowerCase()} & ${secondaryTag.toLowerCase()} that nobody talks about ✨ ${cleanHashtags}`
      ],
      'cinematic': [
        `Quiet moments from ${primaryTag.toLowerCase()} ✨ Where would you watch this from? ${cleanHashtags}`,
        `Capturing the little details of ${primaryTag.toLowerCase()} 🎞️ Save for your next moodboard. ${cleanHashtags}`,
        `Slow down for 5 seconds and take in this ${primaryTag.toLowerCase()} vibe 🌿 ${cleanHashtags}`
      ],
      'comedy': [
        `POV: Trying to survive ${primaryTag.toLowerCase()} with zero preparation 😂 Tag your partner in crime! ${cleanHashtags}`,
        `Every single time with ${primaryTag.toLowerCase()}... why is this so accurate?! 💀👇 ${cleanHashtags}`,
        `Send this to someone who does this without realizing it 😂🔥 ${cleanHashtags}`
      ],
      'transformation': [
        `Wait until you see the final ${primaryTag.toLowerCase()} result 👀✨ Which version do you prefer—before or after? ${cleanHashtags}`,
        `How it started vs. how it turned out 🔥 Full ${primaryTag.toLowerCase()} breakdown below 👇 ${cleanHashtags}`,
        `Proof that small tweaks in ${primaryTag.toLowerCase()} make all the difference 💡 Save for inspo! ${cleanHashtags}`
      ],
      'product': [
        `Honest look at ${primaryTag.toLowerCase()}—is it actually worth the hype? 👀 Save this before you buy! ${cleanHashtags}`,
        `If you're into ${primaryTag.toLowerCase()}, you need to bookmark this spot/find right now ✨👇 ${cleanHashtags}`,
        `Testing ${primaryTag.toLowerCase()} so you don't have to 🔥 Would you try this? ${cleanHashtags}`
      ],
      'carousel': [
        `Swipe through for the complete ${primaryTag.toLowerCase()} cheat sheet 👉 Save slide 1 so you don't lose it! ${cleanHashtags}`,
        `Everything you need to know about ${primaryTag.toLowerCase()} in 60 seconds ✨ Which slide helped most? ${cleanHashtags}`,
        `Bookmark this ${primaryTag.toLowerCase()} & ${secondaryTag.toLowerCase()} breakdown for later 📌👇 ${cleanHashtags}`
      ]
    };

    const captions = optionsByFormat[state.format] || optionsByFormat['talking-head'];
    return { captions, cleanHashtags };
  }

  function buildDetailedAudit() {
    let score = 100;
    const checks = [];
    const editorNotes = [];

    const caption = state.caption.trim();
    const hashtags = caption.match(/#[\p{L}\p{N}_]+/gu) || [];

    // 1. Originality & Watermark Check
    if (state.cleanExport) {
      checks.push({
        icon: '✅',
        title: '1. Clean Master File (No Watermarks)',
        status: 'GOOD TO GO',
        why: 'Instagram actively limits non-follower reach on Reels carrying visible TikTok, CapCut, or third-party app logos.',
        action: 'Keep exporting clean files directly without end-cards.'
      });
    } else {
      score -= 18;
      checks.push({
        icon: '⚠️',
        title: '1. Third-Party Watermark Risk (-18 pts)',
        status: 'FIX BEFORE POSTING',
        why: 'Recycled videos with editing app logos or watermarks get pushed down in Explore and Reels feeds.',
        action: 'Re-export a clean version without any app watermark or outro logo before uploading.'
      });
      editorNotes.push('Re-export a clean master video without any CapCut/TikTok watermark or outro screen.');
    }

    // 2. Framing, Button Overlaps & Grid Crop
    if (state.ratio === '3:4') {
      checks.push({
        icon: '✅',
        title: '2. Native 3:4 Profile Grid Fit',
        status: 'OPTIMAL FIT',
        why: '3:4 matches Instagram’s vertical profile grid cleanly so your cover photo isn’t awkwardly cropped.',
        action: 'Ensure you upload in-app so Instagram preserves the full 3:4 framing.'
      });
    } else if (state.ratio === '4:5' || state.ratio === '1:1') {
      checks.push({
        icon: '📐',
        title: `2. Feed Framing (${state.ratio}) & Profile Grid Crop`,
        status: 'CHECK EDGES',
        why: 'Instagram displays 4:5 and 1:1 posts in a 3:4 crop on your profile grid, which can slice off left/right cover text.',
        action: 'Keep all cover titles and faces centered inside the middle 3:4 safe zone.'
      });
      editorNotes.push(`Center all cover text inside the middle 3:4 safe box so the ${state.ratio} cover isn't trimmed on the profile grid.`);
    } else if (state.ratio === '9:16') {
      checks.push({
        icon: '📱',
        title: '2. Full-Screen 9:16 Reels Safe Zones',
        status: 'CHECK OVERLAYS',
        why: 'Instagram’s caption bar covers the bottom 28% and Like/Comment/Share buttons cover the right 16% of 9:16 Reels.',
        action: 'Keep subtitles, hooks, and faces inside the center safe zone—above the bottom caption area.'
      });
      editorNotes.push('Move all subtitles and hook headlines above the bottom 28% caption bar and away from the right-side action buttons.');
    } else {
      score -= 6;
      checks.push({
        icon: '🖼️',
        title: `2. Wide Aspect Ratio (${state.ratio}) (-6 pts)`,
        status: 'LOW SCREEN FILL',
        why: 'Horizontal videos take up less vertical phone space, making it easier for thumbs to scroll right past.',
        action: 'Consider cropping a vertical 9:16 or 4:5 cut for stronger mobile stopping power.'
      });
    }

    // 3. Muted First-3-Seconds Clarity
    if (state.textless) {
      if (state.dialogue && state.format !== 'cinematic') {
        score -= 12;
        checks.push({
          icon: '🔇',
          title: '3. Spoken Video Without On-Screen Text (-12 pts)',
          status: 'HIGH DROP-OFF RISK',
          why: 'Roughly 50% of users scroll Instagram with sound muted. If someone is talking with zero text on screen, muted viewers swipe away.',
          action: 'Add crisp, high-contrast captions or a 4-to-6-word hook headline in the first 3 seconds.'
        });
        editorNotes.push('Add bold, readable captions for the first 3–5 seconds so viewers watching on mute immediately understand the hook.');
      } else {
        checks.push({
          icon: '🎬',
          title: '3. Visual-First Format (No Text Needed)',
          status: 'CONTEXT ADJUSTED',
          why: 'Aesthetic and visual-first edits rely on immediate visual intrigue rather than text overlays.',
          action: 'Make sure your opening frame has strong lighting/contrast and your caption’s first line names the topic.'
        });
      }
    } else {
      checks.push({
        icon: '✅',
        title: '3. Muted Scroll Hook & On-Screen Text',
        status: 'STRONG HOOK',
        why: 'On-screen text hooks sound-off viewers immediately and helps Instagram categorize your content for search.',
        action: 'Keep your opening hook under 7 words so a viewer can read it in under 1.5 seconds.'
      });
    }

    // 4. Opening Pacing & Motion
    if (state.motionScore !== null) {
      if (state.motionScore < 18 && state.format !== 'cinematic' && state.format !== 'comedy') {
        score -= 10;
        checks.push({
          icon: '⚡',
          title: `4. Slow Opening Movement (${state.motionScore}/100) (-10 pts)`,
          status: 'TIGHTEN INTRO',
          why: 'Viewers decide whether to keep watching or swipe within the first 1.5 to 3 seconds.',
          action: 'Trim any dead air or pause at the very start so the video opens right on movement or your first word.'
        });
        editorNotes.push('Cut the first 0.5–1.5 seconds of stillness so the video starts directly on movement or the first spoken word.');
      } else {
        checks.push({
          icon: '✅',
          title: `4. Opening Visual Pacing (${state.motionScore}/100)`,
          status: 'GOOD MOMENTUM',
          why: 'Strong visual movement in the opening 2.2 seconds helps stop fast mobile scrolling.',
          action: 'Keep cuts brisk every 2–4 seconds to sustain watch time through the end.'
        });
      }
    }

    // 5. Search & Caption Readiness
    if (hashtags.length > 5) {
      score -= 8;
      checks.push({
        icon: '⚠️',
        title: `5. Hashtag Limit Exceeded (${hashtags.length} used) (-8 pts)`,
        status: 'TRIM TAGS',
        why: 'Instagram caps posts at 5 hashtags and relies heavily on natural keywords in your opening sentence.',
        action: 'Use the 3–5 topic hashtags generated on Page 2 of this report instead of a long tag block.'
      });
    } else {
      checks.push({
        icon: '🔍',
        title: '5. Search Indexing & Topic Alignment',
        status: 'READY FOR SEO',
        why: `Your selected topics (${state.tags.join(', ')}) give Instagram and Google clear context on who should see this post.`,
        action: 'Use one of the opening caption lines on Page 2 so your main topic appears before the "...more" cutoff.'
      });
    }

    // 6. Friend-Share ("DM") Appeal
    if (state.dmTrigger) {
      checks.push({
        icon: '🚀',
        title: '6. Friend-Share ("Sends per Reach") Signal',
        status: 'HIGH SHAREABILITY',
        why: 'DM shares are Instagram’s #1 ranking signal for pushing content to people who don’t follow you yet.',
        action: 'Pin a lighthearted comment asking viewers who they’d send this to.'
      });
    } else {
      score -= 6;
      checks.push({
        icon: '💬',
        title: '6. Add a "Send to a Friend" Trigger (-6 pts)',
        status: 'GROWTH OPPORTUNITY',
        why: 'Posts that make viewers think "I need to DM this to my friend" get dramatically higher non-follower reach.',
        action: 'Add a quick relatable callout in your caption or final 2 seconds (e.g., "Send this to your travel buddy").'
      });
    }

    if (!editorNotes.length) {
      editorNotes.push('Framing and opening pace look solid! Double-check that the final frame cuts smoothly back into the first frame for seamless replays.');
    }

    if (state.format === 'meme-trend') {
      editorNotes.push(
        state.trendNotes.trim()
          ? `Trend timing note: "${state.trendNotes.trim()}" — keep the setup under 2 seconds so the punchline hits fast.`
          : 'Trend timing note: Keep the setup tight so the comedic twist or audio beat drops before 0:03.'
      );
    }

    score = Math.max(25, Math.min(100, score));
    const { captions, cleanHashtags } = generateTailoredCaptions();
    return { score, checks, editorNotes, captions, cleanHashtags };
  }

  function drawWrappedCanvasText(c, text, x, y, maxWidth, lineHeight, maxLines = 10) {
    const words = Array.from(text.split(' '));
    let line = '';
    let linesDrawn = 0;

    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' ';
      if (c.measureText(testLine).width > maxWidth && n > 0) {
        c.fillText(line.trim(), x, y);
        line = words[n] + ' ';
        y += lineHeight;
        linesDrawn++;
        if (linesDrawn >= maxLines) return y;
      } else {
        line = testLine;
      }
    }
    if (line.trim()) {
      c.fillText(line.trim(), x, y);
      y += lineHeight;
    }
    return y;
  }

  // GENERATE SUPER-DETAILED 2-PAGE PDF WITH ZERO OVERLAPS & FULL EMOJI SUPPORT
  async function generateSuperDetailedPdf() {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      alert('PDF engine is loading—please tap again in 1 second.');
      return;
    }

    const report = buildDetailedAudit();
    const user = getSavedUser();

    // ================= PAGE 1: SCORE, REALITY CHECK & DEEP AUDIT =================
    const p1 = $('pdfPage1Canvas');
    const c1 = p1.getContext('2d');
    const W = p1.width;   // 1240px
    const H = p1.height;  // 1754px

    c1.fillStyle = '#ffffff';
    c1.fillRect(0, 0, W, H);

    // Top Dark Studio Banner
    c1.fillStyle = '#111114';
    c1.fillRect(0, 0, W, 175);

    c1.fillStyle = '#ffffff';
    c1.font = '800 42px "Plus Jakarta Sans", Inter, sans-serif';
    c1.fillText('ScrollTest — Complete Pre-Flight Audit ✨', 64, 76);

    c1.fillStyle = '#c4c4d0';
    c1.font = '500 20px Inter, sans-serif';
    c1.fillText(
      `Format: ${FORMAT_LABELS[state.format] || state.format}  •  Size: ${state.ratio} (${state.resolution || 'Auto'})  •  ${new Date().toLocaleDateString()}`,
      64,
      118
    );

    if (user) {
      c1.fillStyle = '#9090a0';
      c1.font = '500 18px Inter, sans-serif';
      c1.fillText(`Prepared for ${user.name} (${user.creatorOrAgency})  •  Topics: ${state.tags.join(', ')}`, 64, 150);
    }

    // Score Hero Card (Properly partitioned into 3 clean zones so screenshot NEVER overlaps text!)
    c1.fillStyle = '#f5f5f8';
    c1.strokeStyle = '#dcdce4';
    c1.lineWidth = 2;
    c1.beginPath();
    c1.roundRect(64, 200, W - 128, 215, 18);
    c1.fill();
    c1.stroke();

    // Zone A (Left): Big Score
    c1.fillStyle = '#111114';
    c1.font = '800 78px "Plus Jakarta Sans", Inter, sans-serif';
    c1.fillText(`${report.score}`, 92, 305);

    c1.fillStyle = '#6e6e7e';
    c1.font = '600 28px "Plus Jakarta Sans", Inter, sans-serif';
    c1.fillText('/ 100', 222, 305);

    c1.fillStyle = report.score >= 80 ? '#15803d' : '#b45309';
    c1.font = '700 19px Inter, "Apple Color Emoji", sans-serif';
    c1.fillText(report.score >= 80 ? '✅ Strong Setup' : '💡 Easy Tweaks Ready', 92, 352);

    // Zone B (Middle): Honest Reality Check (Width strictly bounded before thumbnail!)
    const hasThumb = Boolean(state.capturedFrameDataUrl);
    const middleTextMaxWidth = hasThumb ? 560 : 710;

    c1.fillStyle = '#111114';
    c1.font = '700 19px Inter, sans-serif';
    c1.fillText('Honest Reality Check:', 360, 245);

    c1.fillStyle = '#4a4a58';
    c1.font = '400 17.5px Inter, sans-serif';
    drawWrappedCanvasText(
      c1,
      'Instagram can be unpredictable—a post with a lower score here can still blow up if the timing, humor, or emotion lands, and a 95/100 post can still miss. Use these steps to remove avoidable friction, never to hold back a creative idea.',
      360,
      275,
      middleTextMaxWidth,
      25,
      5
    );

    // Zone C (Far Right): Dedicated Thumbnail Slot with crisp border
    if (hasThumb) {
      await new Promise((resolve) => {
        const thumb = new Image();
        thumb.onload = () => {
          const tx = W - 196;
          const ty = 216;
          const tw = 104;
          const th = 182;
          c1.save();
          c1.beginPath();
          c1.roundRect(tx, ty, tw, th, 12);
          c1.clip();
          c1.drawImage(thumb, tx, ty, tw, th);
          c1.restore();
          c1.strokeStyle = '#c8c8d4';
          c1.lineWidth = 2;
          c1.beginPath();
          c1.roundRect(tx, ty, tw, th, 12);
          c1.stroke();
          resolve();
        };
        thumb.onerror = resolve;
        thumb.src = state.capturedFrameDataUrl;
      });
    }

    // Deep Parameter-by-Parameter Diagnostic Cards
    let y = 460;
    c1.fillStyle = '#111114';
    c1.font = '800 26px "Plus Jakarta Sans", Inter, sans-serif';
    c1.fillText('Detailed Parameter Breakdown & How to Improve', 64, y);
    y += 22;

    report.checks.forEach((item) => {
      c1.fillStyle = '#fafafa';
      c1.strokeStyle = '#e2e2ea';
      c1.lineWidth = 1.5;
      c1.beginPath();
      c1.roundRect(64, y, W - 128, 178, 14);
      c1.fill();
      c1.stroke();

      // Title + Status Pill
      c1.fillStyle = '#111114';
      c1.font = '700 20px Inter, "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
      c1.fillText(`${item.icon}  ${item.title}`, 88, y + 36);

      c1.fillStyle = '#585866';
      c1.font = '700 14px "JetBrains Mono", monospace';
      c1.fillText(item.status, W - 265, y + 35);

      // Why It Matters
      c1.fillStyle = '#4a4a58';
      c1.font = '400 17px Inter, "Apple Color Emoji", sans-serif';
      const nextY = drawWrappedCanvasText(c1, `Why it matters: ${item.why}`, 88, y + 68, W - 176, 23, 2);

      // What To Do Better
      c1.fillStyle = '#111114';
      c1.font = '600 17px Inter, "Apple Color Emoji", sans-serif';
      drawWrappedCanvasText(c1, `What to do better: ${item.action}`, 88, nextY + 6, W - 176, 23, 2);

      y += 192;
    });

    // ================= PAGE 2: CAPTION OPTIONS, EDITOR BRIEF & TREND/INSIGHTS =================
    const p2 = $('pdfPage2Canvas');
    const c2 = p2.getContext('2d');

    c2.fillStyle = '#ffffff';
    c2.fillRect(0, 0, W, H);

    // Compact Top Banner
    c2.fillStyle = '#111114';
    c2.fillRect(0, 0, W, 110);
    c2.fillStyle = '#ffffff';
    c2.font = '800 32px "Plus Jakarta Sans", Inter, sans-serif';
    c2.fillText('ScrollTest — Ready-to-Use Captions & Editor Brief 🚀', 64, 68);

    let y2 = 160;

    // Section 1: 3 Tailored Caption Options based on Topic Tags & Format
    c2.fillStyle = '#111114';
    c2.font = '800 25px "Plus Jakarta Sans", Inter, sans-serif';
    c2.fillText('1. Custom Caption Options (Tailored to Your Tags)', 64, y2);
    y2 += 14;

    c2.fillStyle = '#585866';
    c2.font = '400 17px Inter, sans-serif';
    c2.fillText(`Built around: ${state.tags.join(' • ')}`, 64, y2 + 22);
    y2 += 42;

    report.captions.forEach((capText, idx) => {
      c2.fillStyle = '#f6f7f9';
      c2.strokeStyle = '#dcdce4';
      c2.lineWidth = 1.5;
      c2.beginPath();
      c2.roundRect(64, y2, W - 128, 128, 14);
      c2.fill();
      c2.stroke();

      c2.fillStyle = '#111114';
      c2.font = '700 16px "JetBrains Mono", monospace';
      c2.fillText(`OPTION ${idx + 1}`, 88, y2 + 32);

      c2.fillStyle = '#222228';
      c2.font = '400 18.5px Inter, "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
      drawWrappedCanvasText(c2, capText, 88, y2 + 64, W - 176, 26, 2);

      y2 += 144;
    });

    // Recommended Search Hashtags Strip
    c2.fillStyle = '#111114';
    c2.font = '700 18px Inter, sans-serif';
    c2.fillText(`Recommended Search Hashtags (Max 5):  ${report.cleanHashtags}`, 64, y2 + 18);
    y2 += 56;

    // Section 2: Copy-Paste Note for Video Editor
    c2.fillStyle = '#fff8f6';
    c2.strokeStyle = '#f3c6c4';
    c2.lineWidth = 2;
    c2.beginPath();
    c2.roundRect(64, y2, W - 128, 250, 16);
    c2.fill();
    c2.stroke();

    c2.fillStyle = '#b91c1c';
    c2.font = '800 23px "Plus Jakarta Sans", Inter, "Apple Color Emoji", sans-serif';
    c2.fillText('2. Note for Your Video Editor (Copy & Send This Brief)', 90, y2 + 42);

    c2.fillStyle = '#27272e';
    c2.font = '400 18.5px Inter, "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
    let edY = y2 + 80;
    report.editorNotes.forEach((note) => {
      edY = drawWrappedCanvasText(c2, `• ${note}`, 90, edY, W - 180, 26, 2) + 8;
    });

    y2 += 285;

    // Section 3: Meme / Trend Reference & Optional Trial Reel Insights Screenshot
    if (state.format === 'meme-trend' && (state.trendNotes.trim() || state.trendLink.trim())) {
      c2.fillStyle = '#f5f5f8';
      c2.strokeStyle = '#dcdce4';
      c2.lineWidth = 1.5;
      c2.beginPath();
      c2.roundRect(64, y2, W - 128, 145, 14);
      c2.fill();
      c2.stroke();

      c2.fillStyle = '#111114';
      c2.font = '800 20px Inter, "Apple Color Emoji", sans-serif';
      c2.fillText('🔥 Meme / Trend Reference Notes', 88, y2 + 36);

      c2.fillStyle = '#4a4a58';
      c2.font = '400 17.5px Inter, "Apple Color Emoji", sans-serif';
      let trY = y2 + 68;
      if (state.trendNotes.trim()) {
        trY = drawWrappedCanvasText(c2, state.trendNotes.trim(), 88, trY, W - 176, 24, 2) + 4;
      }
      if (state.trendLink.trim()) {
        c2.fillText(`Reference Link: ${state.trendLink.trim()}`, 88, trY);
      }
      y2 += 170;
    }

    if (state.trialScreenshotDataUrl) {
      c2.fillStyle = '#111114';
      c2.font = '800 21px "Plus Jakarta Sans", Inter, sans-serif';
      const skipLabel = state.trialSkipRate !== null ? ` (Logged 3s Skip Rate: ${state.trialSkipRate}%)` : '';
      c2.fillText(`3. Attached Trial Reel / Insights Screenshot${skipLabel}`, 64, y2 + 16);

      await new Promise((resolve) => {
        const scImg = new Image();
        scImg.onload = () => {
          const maxH = 380;
          const ratio = scImg.width / scImg.height;
          const drawH = Math.min(maxH, 380);
          const drawW = Math.min(W - 128, drawH * ratio);
          c2.drawImage(scImg, 64, y2 + 34, drawW, drawH);
          resolve();
        };
        scImg.onerror = resolve;
        scImg.src = state.trialScreenshotDataUrl;
      });
    }

    // Assemble 2-Page PDF and Download Directly
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    pdf.addImage(p1.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 210, 297);
    pdf.addPage();
    pdf.addImage(p2.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 210, 297);

    const safeTag = (state.tags[0] || 'Post').replace(/[^a-zA-Z0-9]/g, '-');
    pdf.save(`ScrollTest-${safeTag}-Audit-Report.pdf`);
  }

  $('downloadDetailedPdfBtn').addEventListener('click', generateSuperDetailedPdf);

  // Initialize theme
  try {
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme) setTheme(savedTheme);
  } catch (_) {}
})();

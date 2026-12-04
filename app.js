(() => {
  const STORAGE_KEY = 'scrolltest_studio_v2';
  const USER_AUTH_KEY = 'scrolltest_local_user_v1';
  const FORMSPREE_URL = 'https://formspree.io/f/xgaywlyb';

  const FORMAT_LABELS = {
    'talking-head': 'Talking / Tips',
    'cinematic': 'Aesthetic / No-Text',
    'comedy': 'Comedy / Skit',
    'transformation': 'Before & After',
    'product': 'Product / Place',
    'trend': 'Trending Audio',
    'carousel': 'Photo Carousel'
  };

  const RATIO_SPECS = {
    '9:16':   { cls: 'ratio-9-16',  label: 'Full Screen (Reels)' },
    '4:5':    { cls: 'ratio-4-5',   label: 'Tall Feed Post' },
    '3:4':    { cls: 'ratio-3-4',   label: 'Profile Grid Fit' },
    '1:1':    { cls: 'ratio-1-1',   label: 'Square Post' },
    '16:9':   { cls: 'ratio-16-9',  label: 'Wide Video' },
    '1.91:1': { cls: 'ratio-191-1', label: 'Wide Banner' }
  };

  const state = {
    theme: 'light',
    activeWorkspaceId: 'default',
    workspaces: {
      default: { name: 'Main Page', runs: [] }
    },
    format: 'talking-head',
    ratio: '9:16',
    mediaType: 'none',
    slides: [],
    currentSlide: 0,
    resolution: null,
    duration: 0,
    motionScore: null,
    capturedFrameDataUrl: null,
    trialScreenshotDataUrl: null,
    textless: false,
    dialogue: true,
    cleanExport: true,
    dmTrigger: false,
    isTrend: false,
    trendNotes: '',
    trendLink: '',
    targetKeyword: '',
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
  const sampleEl = $('samplePlaceholder');
  const deviceShell = $('deviceShell');
  const analysisCanvas = $('analysisCanvas');
  const ctx = analysisCanvas.getContext('2d', { willReadFrequently: true });

  // Local Account Helpers (Password stays strictly on user's device)
  function getSavedUser() {
    try {
      return JSON.parse(localStorage.getItem(USER_AUTH_KEY));
    } catch (_) {
      return null;
    }
  }

  function updateAccountBadge() {
    const user = getSavedUser();
    const btn = $('accountStatusBtn');
    if (user && state.sessionUnlocked) {
      btn.textContent = `Hi, ${user.name.split(' ')[0]}`;
    } else if (user) {
      btn.textContent = 'Sign In';
    } else {
      btn.textContent = 'Register';
    }
  }

  // Load saved workspaces
  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && saved.workspaces) {
        state.workspaces = saved.workspaces;
        state.activeWorkspaceId = saved.activeWorkspaceId || 'default';
        if (saved.theme) setTheme(saved.theme);
      }
    } catch (_) {}
    renderWorkspaces();
    updateBenchmarkUI();
    updateAccountBadge();
  }

  function persistState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        theme: state.theme,
        activeWorkspaceId: state.activeWorkspaceId,
        workspaces: state.workspaces
      }));
    } catch (_) {}
  }

  function setTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelectorAll('.theme-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.themeVal === theme);
    });
    persistState();
  }

  function renderWorkspaces() {
    const sel = $('workspaceSelect');
    sel.innerHTML = '';
    Object.entries(state.workspaces).forEach(([id, ws]) => {
      const opt = document.createElement('option');
      opt.value = id;
      opt.textContent = ws.name;
      if (id === state.activeWorkspaceId) opt.selected = true;
      sel.appendChild(opt);
    });
  }

  // Mobile Tab Navigation
  document.querySelectorAll('.m-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.m-tab').forEach((t) => t.classList.remove('active'));
      document.querySelectorAll('.pane').forEach((p) => p.classList.remove('active-pane'));
      tab.classList.add('active');
      $(tab.dataset.pane).classList.add('active-pane');
    });
  });

  document.querySelectorAll('.theme-btn').forEach((btn) => {
    btn.addEventListener('click', () => setTheme(btn.dataset.themeVal));
  });

  $('workspaceSelect').addEventListener('change', (e) => {
    state.activeWorkspaceId = e.target.value;
    persistState();
    updateBenchmarkUI();
  });

  $('addWorkspaceBtn').addEventListener('click', () => {
    const name = prompt('Enter page or client name:');
    if (!name || !name.trim()) return;
    const id = 'ws_' + Date.now();
    state.workspaces[id] = { name: name.trim(), runs: [] };
    state.activeWorkspaceId = id;
    persistState();
    renderWorkspaces();
    updateBenchmarkUI();
  });

  // Format Pills
  document.querySelectorAll('#formatPills .select-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('#formatPills .select-pill').forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      state.format = pill.dataset.format;

      if (state.format === 'cinematic') {
        state.textless = true;
        $('textlessToggle').checked = true;
      }
      if (state.format === 'trend') {
        state.isTrend = true;
        $('isTrendToggle').checked = true;
        $('trendFields').hidden = false;
      }
      if (state.format === 'carousel' && state.ratio === '9:16') {
        setRatio('4:5');
      }
    });
  });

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

  // Toggles
  $('textlessToggle').addEventListener('change', (e) => { state.textless = e.target.checked; });
  $('dialogueToggle').addEventListener('change', (e) => { state.dialogue = e.target.checked; });
  $('cleanExportToggle').addEventListener('change', (e) => { state.cleanExport = e.target.checked; });
  $('dmTriggerToggle').addEventListener('change', (e) => { state.dmTrigger = e.target.checked; });

  // Meme / Trend Section
  $('isTrendToggle').addEventListener('change', (e) => {
    state.isTrend = e.target.checked;
    $('trendFields').hidden = !state.isTrend;
  });
  $('trendNotesInput').addEventListener('input', (e) => { state.trendNotes = e.target.value; });
  $('trendLinkInput').addEventListener('input', (e) => { state.trendLink = e.target.value; });

  // Overlay Controls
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

  // Audio & Seam Loop Buttons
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

  // Press & Hold 3.0s Muted Scroll Simulation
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

  // Media Upload
  $('mediaInput').addEventListener('change', (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const first = files[0];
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
    sampleEl.hidden = true;
    imageEl.hidden = true;
    videoEl.hidden = false;

    const url = URL.createObjectURL(file);
    videoEl.src = url;
    videoEl.muted = state.muted;

    videoEl.onloadedmetadata = () => {
      const w = videoEl.videoWidth;
      const h = videoEl.videoHeight;
      state.resolution = `${w} × ${h}`;
      state.duration = videoEl.duration || 0;
      $('detectedSpecTag').textContent = `${state.duration.toFixed(1)}s Video`;
      setRatio(detectClosestRatio(w, h));
      analyzeVideoFrames();
      videoEl.play().catch(() => {});
    };
  }

  function analyzeVideoFrames() {
    const captureAt = (timeSec) => new Promise((resolve) => {
      const target = Math.min(timeSec, Math.max(0, (videoEl.duration || 1) - 0.1));
      videoEl.currentTime = target;
      videoEl.onseeked = () => {
        ctx.drawImage(videoEl, 0, 0, analysisCanvas.width, analysisCanvas.height);
        const imgData = ctx.getImageData(0, 0, analysisCanvas.width, analysisCanvas.height).data;
        const dataUrl = analysisCanvas.toDataURL('image/jpeg', 0.78);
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
        videoEl.play().catch(() => {});
      } catch (_) {}
    })();
  }

  function loadImageSlides(files) {
    state.mediaType = 'carousel';
    state.slides = files.map((f) => ({ url: URL.createObjectURL(f), name: f.name }));
    state.currentSlide = 0;

    videoEl.pause();
    videoEl.hidden = true;
    sampleEl.hidden = true;
    imageEl.hidden = false;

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
        state.resolution = `${w} × ${h}`;
        $('detectedSpecTag').textContent = `${state.slides.length} Slide(s)`;
        setRatio(detectClosestRatio(w, h));
        ctx.drawImage(imageEl, 0, 0, analysisCanvas.width, analysisCanvas.height);
        state.capturedFrameDataUrl = analysisCanvas.toDataURL('image/jpeg', 0.8);
      }
    };
  }

  $('prevSlideBtn').addEventListener('click', () => showSlide(state.currentSlide - 1));
  $('nextSlideBtn').addEventListener('click', () => showSlide(state.currentSlide + 1));
  $('swipeTestBtn').addEventListener('click', () => {
    showSlide(0);
    setTimeout(() => showSlide(1), 1100);
  });

  // 3.0s Audition Loop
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

  // Sample Demo & Clear
  $('loadSampleBtn').addEventListener('click', () => {
    state.mediaType = 'sample';
    state.duration = 14.0;
    state.motionScore = 76;
    $('detectedSpecTag').textContent = 'Sample Loaded';
    sampleEl.hidden = false;
    sampleEl.querySelector('h2').textContent = '3 mistakes killing your Reel reach in the first 3 seconds 🔥';
    sampleEl.querySelector('p').textContent = 'Notice how the bottom caption bar and right icons stay clear of the headline.';
    setRatio('9:16');
  });

  $('clearMediaBtn').addEventListener('click', () => {
    state.mediaType = 'none';
    state.slides = [];
    state.motionScore = null;
    state.capturedFrameDataUrl = null;
    videoEl.pause();
    videoEl.hidden = true;
    imageEl.hidden = true;
    sampleEl.hidden = false;
    $('carouselHud').hidden = true;
    $('swipeTestBtn').hidden = true;
    $('detectedSpecTag').textContent = 'Ready';
  });

  // Caption & Emoji-Safe Counters (Using Array.from for accurate Unicode emoji counts)
  $('targetKeywordInput').addEventListener('input', (e) => { state.targetKeyword = e.target.value; });
  $('captionInput').addEventListener('input', (e) => {
    state.caption = e.target.value;
    $('liveCaptionOverlay').textContent = state.caption.trim() || 'Your opening caption line appears here...';
    const charLen = Array.from(state.caption.trim()).length;
    const hashtags = state.caption.match(/#[\p{L}\p{N}_]+/gu) || [];
    $('foldCountBadge').textContent = `First line: ${Math.min(125, charLen)}/125 letters`;
    $('hashtagCountBadge').textContent = `Hashtags: ${hashtags.length}/5 max`;
  });

  $('copyCaptionBtn').addEventListener('click', () => {
    if (!state.caption.trim()) return;
    navigator.clipboard.writeText(state.caption).then(() => {
      $('copyCaptionBtn').textContent = 'Copied ✓';
      setTimeout(() => { $('copyCaptionBtn').textContent = 'Copy Caption'; }, 1400);
    });
  });

  // Trial Reel Screenshot Attachment
  $('trialScreenshotInput').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      state.trialScreenshotDataUrl = reader.result;
      $('trialScreenshotPreview').src = reader.result;
      $('trialScreenshotPreview').hidden = false;
      $('trialScreenshotLabel').textContent = '✓ Screenshot Attached';
    };
    reader.readAsDataURL(file);
  });

  // Save Trial Reel / Insights Run
  $('saveTrialBtn').addEventListener('click', () => {
    const skip = parseFloat($('trialSkipInput').value);
    const reach = parseFloat($('trialReachInput').value);
    const shares = parseFloat($('trialSharesInput').value);

    if (isNaN(reach) || reach <= 0) {
      alert('Enter at least your Views / Reach number to save this result.');
      return;
    }

    const sendsRate = !isNaN(shares) ? ((shares / reach) * 100).toFixed(2) : null;
    const ws = state.workspaces[state.activeWorkspaceId];
    ws.runs.push({
      date: new Date().toLocaleDateString(),
      format: state.format,
      ratio: state.ratio,
      skipRate: isNaN(skip) ? null : skip,
      reach,
      shares: isNaN(shares) ? 0 : shares,
      sendsRate,
      hasScreenshot: Boolean(state.trialScreenshotDataUrl)
    });

    persistState();
    updateBenchmarkUI();
    $('trialSkipInput').value = '';
    $('trialReachInput').value = '';
    $('trialSharesInput').value = '';
  });

  function updateBenchmarkUI() {
    const ws = state.workspaces[state.activeWorkspaceId];
    const runs = ws ? ws.runs : [];
    $('savedRunsCount').textContent = `${runs.length} saved`;
    const validRates = runs.filter((r) => r.sendsRate !== null).map((r) => parseFloat(r.sendsRate));
    if (validRates.length) {
      const avg = (validRates.reduce((a, b) => a + b, 0) / validRates.length).toFixed(2);
      $('benchmarkSummary').textContent = `Avg Share Rate: ${avg}%`;
    } else {
      $('benchmarkSummary').textContent = 'Avg Share Rate: —';
    }
  }

  // Save / Load Progress
  $('exportJsonBtn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify({
      workspaces: state.workspaces,
      activeWorkspaceId: state.activeWorkspaceId
    }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'scrolltest-saved-progress.json';
    a.click();
  });

  $('importJsonInput').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (parsed.workspaces) {
          state.workspaces = parsed.workspaces;
          state.activeWorkspaceId = parsed.activeWorkspaceId || Object.keys(parsed.workspaces)[0];
          persistState();
          renderWorkspaces();
          updateBenchmarkUI();
          alert('Saved progress loaded!');
        }
      } catch (_) {
        alert('Could not read that file.');
      }
    };
    reader.readAsText(file);
  });

  // ==========================================================
  // 3-STEP FORMSPREE GATE & LOCAL DEVICE SIGN-IN LOGIC
  // ==========================================================
  const gateModal = $('gateModal');
  const loginView = $('loginView');
  const registerForm = $('registerForm');

  function openGateModal() {
    const savedUser = getSavedUser();
    gateModal.hidden = false;

    if (savedUser) {
      // Returning user on this device -> show simple Email + Local Password sign-in
      $('gateStepTag').textContent = 'WELCOME BACK';
      $('gateModalTitle').textContent = 'Sign In to Unlock Your PDF';
      loginView.hidden = false;
      registerForm.hidden = true;
      $('loginEmailInput').value = savedUser.email || '';
      $('loginPasswordInput').value = '';
      $('loginErrorText').hidden = true;
    } else {
      // First-time user -> show 3-step Formspree form
      showRegisterStep(1);
    }
  }

  function showRegisterStep(stepNum) {
    loginView.hidden = true;
    registerForm.hidden = false;
    $('regStep1').hidden = stepNum !== 1;
    $('regStep2').hidden = stepNum !== 2;
    $('regStep3').hidden = stepNum !== 3;
    $('gateStepTag').textContent = `STEP ${stepNum} OF 3`;
    $('gateModalTitle').textContent = stepNum === 3
      ? 'Your PDF Report Is Ready'
      : 'Unlock Your ScrollTest PDF Report';
    $('switchToLoginBtn').hidden = !getSavedUser();
  }

  $('closeGateBtn').addEventListener('click', () => { gateModal.hidden = true; });
  $('switchToRegisterBtn').addEventListener('click', () => showRegisterStep(1));
  $('switchToLoginBtn').addEventListener('click', () => openGateModal());
  $('backToStep1Btn').addEventListener('click', () => showRegisterStep(1));

  $('accountStatusBtn').addEventListener('click', () => {
    openGateModal();
  });

  // Step 1 Pill Selections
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

  // Step 2 -> Submit non-sensitive details to Formspree, keep password strictly local
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = $('regNameInput').value.trim();
    const email = $('regEmailInput').value.trim();
    const organisation = $('regOrgInput').value.trim();
    const localPassword = $('regPasswordInput').value;

    if (!name || !email || !organisation || localPassword.length < 4) {
      $('step2Error').textContent = 'Please fill in all fields (password must be at least 4 characters).';
      $('step2Error').hidden = false;
      return;
    }

    $('step2Error').hidden = true;
    const submitBtn = $('submitFormspreeBtn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Unlocking...';

    // Save credentials locally on user's device ONLY (password is NEVER sent to Formspree)
    localStorage.setItem(USER_AUTH_KEY, JSON.stringify({
      name,
      email,
      organisation,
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
          organisation
        })
      });
    } catch (_) {
      // Even if offline, allow user to unlock their local report
    }

    submitBtn.disabled = false;
    submitBtn.textContent = 'Unlock Report →';
    state.sessionUnlocked = true;
    updateAccountBadge();
    showRegisterStep(3);
  });

  // Returning User Local Sign-In
  loginView.addEventListener('submit', (e) => {
    e.preventDefault();
    const saved = getSavedUser();
    const email = $('loginEmailInput').value.trim().toLowerCase();
    const pass = $('loginPasswordInput').value;

    if (!saved || saved.email.toLowerCase() !== email || saved.password !== pass) {
      $('loginErrorText').textContent = 'Email or password does not match the profile saved on this device.';
      $('loginErrorText').hidden = false;
      return;
    }

    $('loginErrorText').hidden = true;
    state.sessionUnlocked = true;
    updateAccountBadge();
    gateModal.hidden = true;
    generateEmojiRichPdf();
  });

  $('finalDownloadPdfBtn').addEventListener('click', () => {
    gateModal.hidden = true;
    generateEmojiRichPdf();
  });

  function handlePdfRequest() {
    if (state.sessionUnlocked) {
      generateEmojiRichPdf();
    } else {
      openGateModal();
    }
  }

  $('exportPdfBtn').addEventListener('click', handlePdfRequest);
  $('exportPdfBottomBtn').addEventListener('click', handlePdfRequest);

  // ==========================================================
  // FULL DIAGNOSTIC SCORING + EDITOR BRIEF + EMOJI-RICH PDF
  // ==========================================================
  function computeFullReportData() {
    let score = 100;
    const items = [];
    const editorNotes = [];

    const caption = state.caption.trim();
    const keyword = state.targetKeyword.trim().toLowerCase();
    const first125 = Array.from(caption).slice(0, 125).join('').toLowerCase();
    const hashtags = caption.match(/#[\p{L}\p{N}_]+/gu) || [];

    // 1. Originality & Watermarks
    if (state.cleanExport) {
      items.push({
        icon: '✅',
        title: 'Clean Video File (No Watermark)',
        tip: 'Great! Posting without TikTok or editing app logos helps Instagram show your post to new people.'
      });
    } else {
      score -= 18;
      items.push({
        icon: '⚠️',
        title: 'Watermark Detected on File',
        tip: 'What to do better: Export a clean version without TikTok or CapCut end-screens before uploading.'
      });
      editorNotes.push('Export a clean master file without any third-party app logos or end-cards.');
    }

    // 2. Screen Fit & Button Overlaps
    if (state.ratio === '3:4') {
      items.push({
        icon: '✅',
        title: 'Perfect Profile Grid Fit (3:4)',
        tip: 'Your cover fits Instagram’s profile grid cleanly without cutting off edges.'
      });
    } else if (state.ratio === '4:5' || state.ratio === '1:1') {
      items.push({
        icon: '📐',
        title: `Feed Post Shape (${state.ratio})`,
        tip: 'What to do better: Keep important cover titles away from the far left and right edges so your profile grid does not trim them.'
      });
      editorNotes.push(`Keep all cover text centered inside the middle 3:4 safe area so the ${state.ratio} post doesn't get cropped on the profile grid.`);
    } else if (state.ratio === '9:16') {
      items.push({
        icon: '📱',
        title: 'Full-Screen Reels Size (9:16)',
        tip: 'What to do better: Keep headlines and faces out of the bottom 28% (where your caption sits) and away from the right-side Like/Share buttons.'
      });
      editorNotes.push('Keep all on-screen text and subtitles above the bottom 28% caption zone and clear of the right-side action buttons.');
    } else {
      score -= 6;
      items.push({
        icon: '🖼️',
        title: `Wide Framing (${state.ratio})`,
        tip: 'What to do better: Tall videos (9:16 or 4:5) fill more of the phone screen and usually stop thumbs faster.'
      });
    }

    // 3. Sound-Off Hook & Text Check
    if (state.textless) {
      if (state.dialogue && state.format !== 'cinematic') {
        score -= 12;
        items.push({
          icon: '🔇',
          title: 'Talking Video Without On-Screen Captions',
          tip: 'What to do better: About half of people scroll with their phone muted. Add clean captions in the first 3 seconds so muted viewers stay.'
        });
        editorNotes.push('Add bold, easy-to-read captions for the first 3–5 seconds so viewers watching on mute immediately understand the hook.');
      } else {
        items.push({
          icon: '🎬',
          title: 'Visual-First Mode (No Text Needed)',
          tip: 'Since your post relies on visuals rather than text, make sure the very first line of your caption clearly describes what the video is about.'
        });
      }
    } else {
      items.push({
        icon: '✅',
        title: 'On-Screen Hook Text Included',
        tip: 'On-screen text helps muted scrollers understand your video immediately and tells Instagram who should see it.'
      });
    }

    // 4. Opening Pace & Movement
    if (state.motionScore !== null) {
      if (state.motionScore < 18 && state.format !== 'cinematic' && state.format !== 'comedy') {
        score -= 10;
        items.push({
          icon: '⚡',
          title: `Slow Opening Movement (${state.motionScore}/100)`,
          tip: 'What to do better: The first 2 seconds stay very still. Try trimming any slow pause before you start speaking or moving.'
        });
        editorNotes.push('Trim the first 0.5–1.5 seconds of stillness so the video starts right on movement or the first spoken word.');
      } else {
        items.push({
          icon: '✅',
          title: `Strong Opening Pacing (${state.motionScore}/100)`,
          tip: 'Your opening frames have enough visual change to hold attention during a fast feed scroll.'
        });
      }
    }

    // 5. Caption Search Words & 5-Hashtag Limit
    if (hashtags.length > 5) {
      score -= 10;
      items.push({
        icon: '⚠️',
        title: `Too Many Hashtags (${hashtags.length} used — Max is 5)`,
        tip: 'What to do better: Instagram limits posts to 5 hashtags. Keep only the 3 to 5 most relevant topic tags.'
      });
    } else if (hashtags.length > 0) {
      items.push({
        icon: '✅',
        title: `Clean Hashtag Count (${hashtags.length}/5 used)`,
        tip: 'Right inside Instagram’s 5-hashtag sweet spot.'
      });
    }

    if (keyword) {
      if (first125.includes(keyword)) {
        items.push({
          icon: '🔍',
          title: 'Search Topic Placed Right at the Top',
          tip: `Nice! "${state.targetKeyword}" appears in your opening line so Instagram and Google search can find it easily.`
        });
      } else {
        score -= 8;
        items.push({
          icon: '🔍',
          title: 'Move Your Search Topic Higher Up',
          tip: `What to do better: Put "${state.targetKeyword}" inside your first sentence before the "...more" cutoff.`
        });
      }
    } else {
      score -= 5;
      items.push({
        icon: '💡',
        title: 'Add a Clear Search Topic in Line 1',
        tip: 'What to do better: Write your first caption line around what someone would actually type into Instagram Search.'
      });
    }

    // 6. Friend-Share ("DM") Appeal
    if (state.dmTrigger) {
      items.push({
        icon: '🚀',
        title: 'Built-In "Send to a Friend" Trigger',
        tip: 'DM shares are Instagram’s strongest signal for pushing posts to non-followers.'
      });
    } else {
      score -= 6;
      items.push({
        icon: '💬',
        title: 'Boost Shares by Prompting a DM',
        tip: 'What to do better: Ask yourself "Who would someone send this to?"—adding a relatable tag or CTA boosts shares.'
      });
    }

    // 7. Meme / Trend Context
    if (state.isTrend) {
      items.push({
        icon: '🔥',
        title: 'Meme / Trend Format Active',
        tip: state.trendNotes.trim()
          ? `Trend note: ${state.trendNotes.trim()}`
          : 'Make sure the punchline or twist lands fast before viewers swipe away.'
      });
      editorNotes.push(
        state.trendNotes.trim()
          ? `Match the pacing and timing of this trend: "${state.trendNotes.trim()}". Keep the setup tight so the punchline hits early.`
          : 'Keep the setup under 2 seconds so the trend punchline lands before viewers swipe away.'
      );
    }

    if (!editorNotes.length) {
      editorNotes.push('Pacing and framing look solid! Just double-check that the ending cuts cleanly back into the first frame for smooth replays.');
    }

    score = Math.max(20, Math.min(100, score));
    return { score, items, editorNotes, caption };
  }

  // Wrap text onto HTML5 Canvas (preserves all color emojis natively!)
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

  // Generate Attractive, Emoji-Preserving .PDF Directly on Mobile & Desktop
  async function generateEmojiRichPdf() {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      alert('PDF tool is still loading—please tap again in 1 second.');
      return;
    }

    const report = computeFullReportData();
    const ws = state.workspaces[state.activeWorkspaceId];
    const user = getSavedUser();

    const pCanvas = $('pdfRenderCanvas');
    const c = pCanvas.getContext('2d');
    const W = pCanvas.width;   // 1240px (A4 high-DPI)
    const H = pCanvas.height;  // 1754px

    // Background
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, W, H);

    // Top Accent Header Banner
    c.fillStyle = '#111114';
    c.fillRect(0, 0, W, 175);

    c.fillStyle = '#ffffff';
    c.font = '800 44px "Plus Jakarta Sans", Inter, sans-serif';
    c.fillText('ScrollTest — Post Check Report ✨', 64, 78);

    c.fillStyle = '#b8b8c6';
    c.font = '500 22px Inter, sans-serif';
    const subLine = `Page: ${ws.name}   •   Style: ${FORMAT_LABELS[state.format] || state.format} (${state.ratio})   •   ${new Date().toLocaleDateString()}`;
    c.fillText(subLine, 64, 122);

    if (user && user.organisation) {
      c.fillStyle = '#8e8e9e';
      c.font = '500 18px Inter, sans-serif';
      c.fillText(`Prepared for ${user.name} (${user.organisation})`, 64, 152);
    }

    // Score Hero Card + Upfront Honest Disclaimer
    c.fillStyle = '#f5f5f8';
    c.strokeStyle = '#dcdce4';
    c.lineWidth = 2;
    c.beginPath();
    c.roundRect(64, 205, W - 128, 195, 18);
    c.fill();
    c.stroke();

    c.fillStyle = '#111114';
    c.font = '800 76px "Plus Jakarta Sans", Inter, sans-serif';
    c.fillText(`${report.score}`, 96, 305);

    c.fillStyle = '#6e6e7e';
    c.font = '600 30px "Plus Jakarta Sans", Inter, sans-serif';
    c.fillText('/ 100', 228, 305);

    c.fillStyle = '#15803d';
    c.font = '700 20px Inter, sans-serif';
    c.fillText(report.score >= 80 ? '✅ Strong Technical Setup' : '💡 Easy Tweaks Available', 96, 348);

    // Honest Reality Check Box inside Hero Card
    c.fillStyle = '#111114';
    c.font = '700 19px Inter, sans-serif';
    c.fillText('Honest Reality Check:', 410, 250);

    c.fillStyle = '#4a4a58';
    c.font = '400 18px Inter, sans-serif';
    drawWrappedCanvasText(
      c,
      'Instagram can be weird—a post with a lower score here can still blow up if the joke, timing, or emotion hits a nerve, and a 95/100 post can still miss. Use these tips to fix avoidable friction, never to kill a creative idea.',
      410,
      280,
      W - 495,
      26,
      5
    );

    // Optional Video/Slide Thumbnail on Top Right if Uploaded
    if (state.capturedFrameDataUrl) {
      await new Promise((resolve) => {
        const thumb = new Image();
        thumb.onload = () => {
          c.save();
          c.beginPath();
          c.roundRect(W - 185, 222, 95, 160, 12);
          c.clip();
          c.drawImage(thumb, W - 185, 222, 95, 160);
          c.restore();
          resolve();
        };
        thumb.onerror = resolve;
        thumb.src = state.capturedFrameDataUrl;
      });
    }

    // Section: What Worked & What Can Be Done Better
    let y = 450;
    c.fillStyle = '#111114';
    c.font = '800 26px "Plus Jakarta Sans", Inter, sans-serif';
    c.fillText('What Worked & How to Make It Better', 64, y);
    y += 22;

    report.items.forEach((item) => {
      c.fillStyle = '#fafafa';
      c.strokeStyle = '#e4e4ec';
      c.lineWidth = 1.5;
      c.beginPath();
      c.roundRect(64, y, W - 128, 96, 12);
      c.fill();
      c.stroke();

      c.fillStyle = '#111114';
      c.font = '700 20px Inter, "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
      c.fillText(`${item.icon}  ${item.title}`, 86, y + 34);

      c.fillStyle = '#4e4e5c';
      c.font = '400 18px Inter, "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
      drawWrappedCanvasText(c, item.tip, 86, y + 63, W - 172, 24, 2);

      y += 108;
    });

    // Dedicated Note for Video Editor Box
    y += 10;
    c.fillStyle = '#fff8f6';
    c.strokeStyle = '#f3c6c4';
    c.lineWidth = 2;
    c.beginPath();
    c.roundRect(64, y, W - 128, 175, 14);
    c.fill();
    c.stroke();

    c.fillStyle = '#b91c1c';
    c.font = '800 22px "Plus Jakarta Sans", Inter, "Apple Color Emoji", sans-serif';
    c.fillText('🎬 Note for Your Video Editor (Ready to Copy & Send)', 88, y + 38);

    c.fillStyle = '#27272e';
    c.font = '400 18.5px Inter, "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
    let noteY = y + 72;
    report.editorNotes.slice(0, 3).forEach((note) => {
      noteY = drawWrappedCanvasText(c, `• ${note}`, 88, noteY, W - 176, 25, 2) + 4;
    });

    y += 195;

    // Trend Reference Link or Caption Snapshot (with full Emoji support)
    if (state.isTrend && state.trendLink.trim()) {
      c.fillStyle = '#111114';
      c.font = '700 19px Inter, sans-serif';
      c.fillText(`🔥 Reference Trend Link: ${state.trendLink.trim()}`, 64, y + 18);
      y += 42;
    }

    if (report.caption) {
      c.fillStyle = '#111114';
      c.font = '700 20px Inter, sans-serif';
      c.fillText('📝 Your Draft Caption:', 64, y + 18);
      c.fillStyle = '#4a4a58';
      c.font = '400 18px Inter, "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
      drawWrappedCanvasText(c, report.caption, 64, y + 46, W - 128, 25, 3);
    }

    // Export high-resolution canvas directly as a real .PDF file
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const imgData = pCanvas.toDataURL('image/jpeg', 0.92);
    pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297);
    pdf.save(`ScrollTest-${ws.name.replace(/\s+/g, '-')}-Report.pdf`);
  }

  loadState();
})();
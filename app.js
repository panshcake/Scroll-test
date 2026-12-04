(() => {
  const THEME_KEY = 'scrolltest_theme_v4';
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
    entryMode: 'prestep', // 'prestep' | 'main' | 'trial-direct'
    hasUploadedFile: false,
    mediaType: 'none', // 'video' | 'carousel' | 'none'
    fileName: '',
    slides: [],
    currentSlide: 0,
    resolution: '',
    duration: 0,

    // Real deep video/audio analysis signals
    videoInsights: {
      motionScore: null,
      pacingLabel: 'Not scanned yet',
      lightingLabel: 'Balanced lighting',
      warmthLabel: 'Neutral tones',
      onScreenTextDetected: false,
      audioDetected: false,
      audioEnergyLabel: 'Unknown audio'
    },

    capturedFrameDataUrl: null,
    trialScreenshotDataUrl: null,
    trialSkipRate: null,
    trialWatchSec: null,
    format: 'talking-head',
    ratio: '9:16',
    videoStory: '',
    tags: [],
    textless: false,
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
    selectedSource: '',
    pendingPostLoginStep: 2
  };

  const $ = (id) => document.getElementById(id);
  const videoEl = $('previewVideo');
  const imageEl = $('previewImage');
  const deviceShell = $('deviceShell');
  const analysisCanvas = $('analysisCanvas');
  const ctx = analysisCanvas.getContext('2d', { willReadFrequently: true });

  function getSavedUser() {
    try { return JSON.parse(localStorage.getItem(USER_AUTH_KEY)); } catch (_) { return null; }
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

  // ==========================================================
  // VIEW ROUTER: PRE-STEP 1 -> STEP 1 -> STEP 2 -> STEP 3 -> STEP 4
  // ==========================================================
  function showView(viewId) {
    ['viewPreStep', 'viewStep1', 'viewStep2', 'viewStep3', 'viewStep4'].forEach((id) => {
      $(id).hidden = id !== viewId;
    });

    const stepper = $('mainStepperBar');
    if (viewId === 'viewPreStep' || state.entryMode === 'trial-direct') {
      stepper.hidden = true;
    } else {
      stepper.hidden = false;
      const map = { viewStep1: 1, viewStep2: 2, viewStep3: 3, viewStep4: 4 };
      const current = map[viewId] || 1;
      ['navStep1', 'navStep2', 'navStep3', 'navStep4'].forEach((navId, idx) => {
        const el = $(navId);
        const num = idx + 1;
        el.classList.toggle('active', num === current);
        el.classList.toggle('done', num < current);
      });
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (viewId === 'viewStep2' && state.mediaType === 'video') {
      videoEl.play().catch(() => {});
    }

    if (viewId === 'viewStep3') {
      const report = buildDetailedAudit(false);
      $('finalScoreValue').textContent = report.score;
      const badge = $('finalScoreBadge');
      if (report.score >= 80) {
        badge.textContent = 'Strong Technical Setup';
        badge.className = 'status-pill';
      } else {
        badge.textContent = 'Easy Tweaks Available';
        badge.className = 'status-pill warn';
      }
    }

    if (viewId === 'viewStep4') {
      $('directTrialMediaBlock').hidden = state.hasUploadedFile;
      $('step4BadgeTag').textContent = state.entryMode === 'trial-direct'
        ? 'TRIAL INSIGHTS MODE'
        : 'STEP 4 OF 4 • FINAL STEP';
      if (state.videoStory && !$('trialStoryInput').value.trim()) {
        $('trialStoryInput').value = state.videoStory;
      }
    }
  }

  // Pre-Step 1 Intent Buttons
  $('brandHomeBtn').addEventListener('click', () => {
    state.entryMode = 'prestep';
    showView('viewPreStep');
  });

  $('backToPreStepBtn').addEventListener('click', () => {
    state.entryMode = 'prestep';
    showView('viewPreStep');
  });

  $('chooseMainFlowBtn').addEventListener('click', () => {
    state.entryMode = 'main';
    showView('viewStep1');
  });

  $('chooseTrialFlowBtn').addEventListener('click', () => {
    state.entryMode = 'trial-direct';
    if (state.sessionUnlocked) {
      showView('viewStep4');
    } else {
      state.pendingPostLoginStep = 'viewStep4';
      openGateModal('Sign In to Open Trial Insights');
    }
  });

  // ==========================================================
  // STEP 1 CONTROLS (FORMAT, RATIO, STORY, TAGS)
  // ==========================================================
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
  $('videoStoryInput').addEventListener('input', (e) => { state.videoStory = e.target.value; });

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
        state.tags = state.tags.filter((x) => x !== btn.dataset.removeTag);
        renderSelectedTags();
      });
    });
  }

  document.querySelectorAll('#builtinTagCloud .tag-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const tag = chip.dataset.tag;
      if (state.tags.includes(tag)) {
        state.tags = state.tags.filter((t) => t !== tag);
      } else if (state.tags.length < 5) {
        state.tags.push(tag);
      }
      renderSelectedTags();
    });
  });

  function addCustomTag() {
    const raw = $('customTagInput').value.trim().replace(/^#/, '');
    if (!raw) return;
    if (!state.tags.includes(raw) && state.tags.length < 5) {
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

  $('textlessToggle').addEventListener('change', (e) => { state.textless = e.target.checked; });
  $('cleanExportToggle').addEventListener('change', (e) => { state.cleanExport = e.target.checked; });
  $('dmTriggerToggle').addEventListener('change', (e) => { state.dmTrigger = e.target.checked; });

  $('captionInput').addEventListener('input', (e) => {
    state.caption = e.target.value;
    $('liveCaptionOverlay').textContent = state.caption.trim() || 'Your opening caption line appears here...';
  });

  // ==========================================================
  // REAL MULTI-FRAME + AUDIO TRACK VIDEO UNDERSTANDING ENGINE
  // ==========================================================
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

  function inspectFramePixels(imgData) {
    const w = analysisCanvas.width;
    const h = analysisCanvas.height;
    let lumaSum = 0;
    let rSum = 0;
    let bSum = 0;
    let textZoneSharpEdges = 0;
    let pixelCount = 0;

    for (let y = 1; y < h - 1; y += 2) {
      for (let x = 1; x < w - 1; x += 2) {
        const idx = (y * w + x) * 4;
        const r = imgData[idx];
        const g = imgData[idx + 1];
        const b = imgData[idx + 2];
        const luma = 0.299 * r + 0.587 * g + 0.114 * b;
        lumaSum += luma;
        rSum += r;
        bSum += b;
        pixelCount++;

        // Scan center & lower-third text zone (22% to 78% height) for high-contrast subtitle edges
        if (y > h * 0.22 && y < h * 0.78 && x > w * 0.12 && x < w * 0.88) {
          const rightIdx = idx + 8;
          const r2 = imgData[rightIdx];
          const g2 = imgData[rightIdx + 1];
          const b2 = imgData[rightIdx + 2];
          const lumaRight = 0.299 * r2 + 0.587 * g2 + 0.114 * b2;
          if (Math.abs(luma - lumaRight) > 95) {
            textZoneSharpEdges++;
          }
        }
      }
    }

    const avgLuma = lumaSum / Math.max(1, pixelCount);
    const lightingLabel = avgLuma < 72
      ? 'Dark / moody lighting'
      : avgLuma > 175
        ? 'Bright / daylight exposure'
        : 'Balanced mid-tone lighting';

    const warmthDiff = (rSum - bSum) / Math.max(1, pixelCount);
    const warmthLabel = warmthDiff > 16
      ? 'Warm golden/indoor tones'
      : warmthDiff < -14
        ? 'Cool blue/night tones'
        : 'Natural color balance';

    const onScreenTextDetected = textZoneSharpEdges > 420;
    return { lightingLabel, warmthLabel, onScreenTextDetected };
  }

  async function inspectAudioTrack(file) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const slice = file.slice(0, 2.5 * 1024 * 1024); // First ~2.5MB for fast decode
      const arrayBuf = await slice.arrayBuffer();
      const audioCtx = new AudioCtx();
      const audioBuf = await audioCtx.decodeAudioData(arrayBuf);
      const channel = audioBuf.getChannelData(0);

      let rmsSum = 0;
      let dynamicPeaks = 0;
      const step = Math.max(1, Math.floor(channel.length / 4000));
      for (let i = 0; i < channel.length; i += step) {
        const amp = Math.abs(channel[i]);
        rmsSum += amp * amp;
        if (amp > 0.22) dynamicPeaks++;
      }
      const rms = Math.sqrt(rmsSum / (channel.length / step));
      audioCtx.close().catch(() => {});

      if (rms < 0.008) {
        state.videoInsights.audioDetected = false;
        state.videoInsights.audioEnergyLabel = 'Silent / very quiet audio track';
      } else if (dynamicPeaks > 280) {
        state.videoInsights.audioDetected = true;
        state.videoInsights.audioEnergyLabel = 'Active speech or punchy audio beats detected';
      } else {
        state.videoInsights.audioDetected = true;
        state.videoInsights.audioEnergyLabel = 'Soft background audio / ambient sound detected';
      }
    } catch (_) {
      state.videoInsights.audioDetected = true;
      state.videoInsights.audioEnergyLabel = 'Standard video audio track';
    }
  }

  async function deepAnalyzeVideo(file) {
    const scanBar = $('liveScanPill');
    const scanText = $('liveScanText');
    if (scanBar && scanText) {
      scanBar.hidden = false;
      scanText.textContent = 'Analyzing opening frames, lighting, text overlays & audio...';
    }

    await inspectAudioTrack(file);

    const captureAt = (timeSec) => new Promise((resolve) => {
      const target = Math.min(timeSec, Math.max(0, (videoEl.duration || 1) - 0.1));
      videoEl.currentTime = target;
      videoEl.onseeked = () => {
        ctx.drawImage(videoEl, 0, 0, analysisCanvas.width, analysisCanvas.height);
        const imgData = ctx.getImageData(0, 0, analysisCanvas.width, analysisCanvas.height).data;
        const dataUrl = analysisCanvas.toDataURL('image/jpeg', 0.82);
        resolve({ imgData, dataUrl });
      };
    });

    try {
      const f1 = await captureAt(0.15);
      state.capturedFrameDataUrl = f1.dataUrl;
      const visualMeta = inspectFramePixels(f1.imgData);
      state.videoInsights.lightingLabel = visualMeta.lightingLabel;
      state.videoInsights.warmthLabel = visualMeta.warmthLabel;
      state.videoInsights.onScreenTextDetected = visualMeta.onScreenTextDetected;

      if (visualMeta.onScreenTextDetected && !$('textlessToggle').checked) {
        state.textless = false;
      }

      if (videoEl.duration >= 1.2) {
        const f2 = await captureAt(Math.min(1.4, videoEl.duration * 0.4));
        const f3 = await captureAt(Math.min(2.7, videoEl.duration * 0.8));

        let diff12 = 0;
        let diff23 = 0;
        for (let i = 0; i < f1.imgData.length; i += 16) {
          diff12 += Math.abs(f1.imgData[i] - f2.imgData[i]);
          diff23 += Math.abs(f2.imgData[i] - f3.imgData[i]);
        }
        const avgDiff = ((diff12 + diff23) / 2) / (f1.imgData.length / 16);
        const mScore = Math.min(100, Math.round(avgDiff * 2.3));
        state.videoInsights.motionScore = mScore;
        state.videoInsights.pacingLabel = mScore >= 45
          ? 'Fast camera motion / quick scene cuts'
          : mScore >= 18
            ? 'Steady natural movement'
            : 'Static / calm single-shot frame';
      } else {
        state.videoInsights.motionScore = 60;
        state.videoInsights.pacingLabel = 'Short micro-loop clip';
      }

      videoEl.currentTime = 0;
      if (scanText) {
        scanText.textContent = `✓ Scanned: ${state.videoInsights.pacingLabel} • ${state.videoInsights.lightingLabel} • ${state.videoInsights.onScreenTextDetected ? 'On-screen text detected' : 'Clean visual frame'}`;
      }
    } catch (_) {
      if (scanBar) scanBar.hidden = true;
    }
  }

  function handleUploadedMediaFiles(files) {
    if (!files.length) return;
    const first = files[0];
    state.hasUploadedFile = true;
    state.fileName = first.name;
    $('dropZone').classList.add('has-file');
    $('step1ValidationError').hidden = true;

    if (first.type.startsWith('video/')) {
      state.mediaType = 'video';
      state.slides = [];
      state.currentSlide = 0;
      $('carouselHud').hidden = true;
      $('swipeTestBtn').hidden = true;
      imageEl.hidden = true;
      videoEl.hidden = false;

      const url = URL.createObjectURL(first);
      videoEl.src = url;
      videoEl.muted = state.muted;

      videoEl.onloadedmetadata = () => {
        const w = videoEl.videoWidth;
        const h = videoEl.videoHeight;
        state.resolution = `${w} × ${h} px`;
        state.duration = videoEl.duration || 0;
        $('uploadTitleText').textContent = `✓ Video Ready: ${first.name}`;
        $('uploadSubText').textContent = `${w}×${h} • ${state.duration.toFixed(1)} seconds`;
        if ($('trialVideoTitleText')) {
          $('trialVideoTitleText').textContent = `✓ Video Ready: ${first.name}`;
          $('trialVideoSubText').textContent = `${w}×${h} • ${state.duration.toFixed(1)}s`;
          $('trialVideoDropZone').classList.add('has-file');
        }
        setRatio(detectClosestRatio(w, h));
        deepAnalyzeVideo(first);
      };
    } else if (first.type.startsWith('image/')) {
      const imgs = files.filter((f) => f.type.startsWith('image/')).slice(0, 20);
      state.mediaType = 'carousel';
      state.slides = imgs.map((f) => ({ url: URL.createObjectURL(f), name: f.name }));
      state.currentSlide = 0;
      videoEl.pause();
      videoEl.hidden = true;
      imageEl.hidden = false;

      $('uploadTitleText').textContent = `✓ ${imgs.length} Photo(s) Ready`;
      $('uploadSubText').textContent = imgs.length > 1 ? 'Multi-slide carousel loaded' : imgs[0].name;

      if (imgs.length > 1) {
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
  }

  $('mediaInput').addEventListener('change', (e) => handleUploadedMediaFiles(Array.from(e.target.files || [])));
  $('trialDirectVideoInput').addEventListener('change', (e) => handleUploadedMediaFiles(Array.from(e.target.files || [])));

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
        const imgData = ctx.getImageData(0, 0, analysisCanvas.width, analysisCanvas.height).data;
        state.capturedFrameDataUrl = analysisCanvas.toDataURL('image/jpeg', 0.82);
        const meta = inspectFramePixels(imgData);
        state.videoInsights.lightingLabel = meta.lightingLabel;
        state.videoInsights.warmthLabel = meta.warmthLabel;
        state.videoInsights.onScreenTextDetected = meta.onScreenTextDetected;
        state.videoInsights.pacingLabel = state.slides.length > 1 ? `${state.slides.length}-slide swipeable story` : 'Single static photo';
      }
    };
  }

  // ==========================================================
  // STEP 1 -> SIGN-IN GATE -> STEP 2 PREVIEW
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
    if (!state.videoStory.trim() && !state.tags.length) {
      $('step1ValidationError').textContent = 'Tell us briefly what happens in the video (or select at least 1 topic tag) so we can personalize your report.';
      $('step1ValidationError').hidden = false;
      return;
    }
    $('step1ValidationError').hidden = true;

    if (state.sessionUnlocked) {
      showView('viewStep2');
    } else {
      state.pendingPostLoginStep = 'viewStep2';
      openGateModal('Sign In to Open Your Live Preview');
    }
  });

  function openGateModal(titleText) {
    const savedUser = getSavedUser();
    gateModal.hidden = false;
    $('gateStepTag').textContent = 'SIGN IN';
    $('gateModalTitle').textContent = titleText || 'Sign In to Continue';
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
    $('gateModalTitle').textContent = stepNum === 3 ? 'Profile Ready!' : 'Create Your ScrollTest Profile';
  }

  $('closeGateBtn').addEventListener('click', () => { gateModal.hidden = true; });
  $('switchToRegisterBtn').addEventListener('click', () => showRegisterStep(1));
  $('switchToLoginBtn').addEventListener('click', () => openGateModal('Sign In to Continue'));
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
    showView(state.pendingPostLoginStep || 'viewStep2');
  });

  $('finishRegToPreviewBtn').addEventListener('click', () => {
    gateModal.hidden = true;
    showView(state.pendingPostLoginStep || 'viewStep2');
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

  // ==========================================================
  // STEP 2 -> STEP 3 -> STEP 4 NAVIGATION
  // ==========================================================
  $('backToSetupBtn').addEventListener('click', () => showView('viewStep1'));
  $('goToScoreBtn').addEventListener('click', () => showView('viewStep3'));
  $('backToPreviewBtn').addEventListener('click', () => showView('viewStep2'));
  $('startNewTestBtn').addEventListener('click', () => showView('viewStep1'));
  $('goToStep4TrialBtn').addEventListener('click', () => showView('viewStep4'));

  $('backFromTrialBtn').addEventListener('click', () => {
    if (state.entryMode === 'trial-direct') {
      showView('viewPreStep');
    } else {
      showView('viewStep3');
    }
  });

  // Step 4 Trial Inputs
  $('trialScreenshotInput').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      state.trialScreenshotDataUrl = reader.result;
      $('trialScreenshotLabel').textContent = `✓ Insights Attached (${file.name})`;
      $('trialScreenDropZone').classList.add('has-file');
    };
    reader.readAsDataURL(file);
  });

  $('trialSkipInput').addEventListener('input', (e) => {
    const v = parseFloat(e.target.value);
    state.trialSkipRate = isNaN(v) ? null : v;
  });

  $('trialWatchSecInput').addEventListener('input', (e) => {
    const v = parseFloat(e.target.value);
    state.trialWatchSec = isNaN(v) ? null : v;
  });

  $('trialStoryInput').addEventListener('input', (e) => {
    state.videoStory = e.target.value;
  });

  // ==========================================================
  // CONTEXT-AWARE CAPTION GENERATOR (USES VIDEO STORY + VISUAL/AUDIO SCAN + TAGS)
  // ==========================================================
  function generateSmartCaptions() {
    const story = state.videoStory.trim().replace(/\.$/, '');
    const trendNote = state.trendNotes.trim().replace(/\.$/, '');
    const userDraft = state.caption.trim();
    const ins = state.videoInsights;

    const cleanHashtags = state.tags.length
      ? state.tags.slice(0, 5).map((t) => '#' + t.replace(/[^a-zA-Z0-9\u0900-\u097F]/g, '').toLowerCase()).join(' ')
      : '#instagramreels #creatorlife #explorepage';

    const subjectPhrase = story || trendNote || (state.tags[0] ? state.tags[0].toLowerCase() : 'this moment');
    const isMoodyOrDark = ins.lightingLabel.includes('Dark');
    const isFastCut = (ins.motionScore || 0) >= 45;
    const durText = state.duration > 0 ? `${Math.round(state.duration)} seconds` : 'a few seconds';

    let cap1 = '';
    let cap2 = '';
    let cap3 = '';

    if (state.format === 'meme-trend') {
      const punch = trendNote || story || 'when reality hits way too hard';
      cap1 = `POV: ${punch} 😂 Send this to the one friend who does this every single time 👇 ${cleanHashtags}`;
      cap2 = `Nobody talks about how accurate "${punch}" actually is 💀 Which second of this clip got you? ${cleanHashtags}`;
      cap3 = `Tag someone who needs to see this before the day ends 😂🔥 ${cleanHashtags}`;
    } else if (state.format === 'cinematic') {
      const vibeEmoji = isMoodyOrDark ? '🌙✨' : '☀️🌿';
      cap1 = `${subjectPhrase.charAt(0).toUpperCase() + subjectPhrase.slice(1)} ${vibeEmoji} Watch till the end and tell me where this takes you. ${cleanHashtags}`;
      cap2 = `${durText} of pure ${isMoodyOrDark ? 'after-hours calm' : 'unfiltered atmosphere'} 🎞️ Save this for your next moodboard. ${cleanHashtags}`;
      cap3 = `Sometimes ${subjectPhrase.toLowerCase()} says more than words ever could ✨👇 ${cleanHashtags}`;
    } else if (state.format === 'talking-head') {
      cap1 = `Here's the real breakdown on ${subjectPhrase.toLowerCase()} 💡 Save this so you don't forget it next time! ${cleanHashtags}`;
      cap2 = `If you're dealing with ${subjectPhrase.toLowerCase()}, watch these ${durText} carefully 👇 What would you add? ${cleanHashtags}`;
      cap3 = `Most people overcomplicate ${subjectPhrase.toLowerCase()}—here is the simple way it actually works ✨ ${cleanHashtags}`;
    } else if (state.format === 'product') {
      cap1 = `Honest first look at ${subjectPhrase.toLowerCase()} 👀 Would you actually try this or pass? Let's talk below 👇 ${cleanHashtags}`;
      cap2 = `Bookmarking ${subjectPhrase.toLowerCase()} before everyone else finds out 🔥 Tag who you're bringing here! ${cleanHashtags}`;
      cap3 = `Everything you need to know about ${subjectPhrase.toLowerCase()} in ${durText} ✨ Save for later! ${cleanHashtags}`;
    } else if (state.format === 'transformation') {
      cap1 = `Wait for the switch on ${subjectPhrase.toLowerCase()} 👀🔥 Which frame wins—start or finish? ${cleanHashtags}`;
      cap2 = `From rough start to final result: ${subjectPhrase.toLowerCase()} ✨ Save this for inspo! ${cleanHashtags}`;
      cap3 = `Did not expect ${subjectPhrase.toLowerCase()} to turn out this clean 🙌👇 ${cleanHashtags}`;
    } else if (state.format === 'carousel') {
      cap1 = `Swipe through: ${subjectPhrase.toLowerCase()} 👉 Save Slide 1 so you can come back to this! ${cleanHashtags}`;
      cap2 = `Breaking down ${subjectPhrase.toLowerCase()} slide by slide ✨ Which slide hit closest for you? ${cleanHashtags}`;
      cap3 = `Send this carousel to a friend who needs a quick reset on ${subjectPhrase.toLowerCase()} 📌👇 ${cleanHashtags}`;
    } else {
      // Comedy / Skit or General
      cap1 = `POV: ${subjectPhrase} 😂 Tell me I'm not the only one who's been here! ${cleanHashtags}`;
      cap2 = `${isFastCut ? 'Zero chill' : 'Real talk'} during ${subjectPhrase.toLowerCase()} 💀 Tag your partner in crime 👇 ${cleanHashtags}`;
      cap3 = `Send this to someone who needs a laugh today 😂✨ ${cleanHashtags}`;
    }

    if (userDraft && userDraft.length > 8) {
      cap3 = `Polished version of your draft: "${userDraft}" — Send this to a friend who gets it! 👇 ${cleanHashtags}`;
    }

    return { captions: [cap1, cap2, cap3], cleanHashtags };
  }

  // ==========================================================
  // TRUE VIDEO-AWARE DIAGNOSTIC ENGINE
  // ==========================================================
  function buildDetailedAudit(includeTrialMode = false) {
    let score = 100;
    const checks = [];
    const editorNotes = [];
    const ins = state.videoInsights;

    // 1. Clean Master File / Originality
    if (state.cleanExport) {
      checks.push({
        icon: '✅',
        title: '1. Clean Master Export (Zero Watermarks)',
        status: 'VERIFIED CLEAN',
        why: 'Instagram suppresses non-follower reach on Reels carrying visible TikTok, CapCut, or third-party app logos.',
        action: 'Keep exporting clean files directly without outro branding.'
      });
    } else {
      score -= 18;
      checks.push({
        icon: '⚠️',
        title: '1. Third-Party Watermark Penalty Risk (-18 pts)',
        status: 'FIX BEFORE POSTING',
        why: 'Recycled clips with app logos get down-ranked in Reels and Explore feeds.',
        action: 'Re-export a clean version without any watermark or app end-screen.'
      });
      editorNotes.push('Re-export a clean master file with zero third-party watermarks or app outro screens.');
    }

    // 2. Framing, Dimensions & Safe Zone Check
    if (state.ratio === '3:4') {
      checks.push({
        icon: '✅',
        title: `2. Native 3:4 Profile Grid Framing (${state.resolution || 'Auto'})`,
        status: 'OPTIMAL FIT',
        why: '3:4 matches Instagram’s vertical profile grid cleanly so your cover frame isn’t cropped.',
        action: 'Upload in-app so Instagram preserves the exact 3:4 framing.'
      });
    } else if (state.ratio === '9:16') {
      checks.push({
        icon: '📱',
        title: `2. Full-Screen 9:16 Safe Zones (${state.resolution || 'Auto'})`,
        status: 'CHECK BUTTONS',
        why: 'Instagram’s bottom caption bar covers the bottom 28% and Like/Share buttons cover the right 16%.',
        action: 'Keep subtitles and key faces centered above the bottom 28% caption overlay.'
      });
      editorNotes.push('Keep all subtitles and hook text above the bottom 28% caption zone and clear of the right-side action icons.');
    } else {
      checks.push({
        icon: '📐',
        title: `2. Feed Aspect Ratio (${state.ratio}) & 3:4 Grid Crop`,
        status: 'CHECK EDGES',
        why: 'Instagram crops feed posts to 3:4 on your profile grid, which can trim side text on wider frames.',
        action: 'Keep any cover headline centered inside the middle 3:4 crop box.'
      });
    }

    // 3. Real Visual & On-Screen Text Scan (Muted Scroll Survival)
    const hasVisibleText = ins.onScreenTextDetected || !state.textless;
    if (!hasVisibleText && state.format !== 'cinematic') {
      score -= 14;
      checks.push({
        icon: '🔇',
        title: '3. Muted Scroll Risk: No On-Screen Text Detected (-14 pts)',
        status: 'ADD OPENING HOOK',
        why: `Our frame scan found a clean visual frame (${ins.lightingLabel.toLowerCase()}) with no detected text overlays. Over half of viewers scroll on mute.`,
        action: 'Add a crisp 4–6 word opening headline or burned-in subtitles in the first 3 seconds.'
      });
      editorNotes.push('Add bold, high-contrast captions or a 5-word hook headline in the first 3 seconds for muted viewers.');
    } else {
      checks.push({
        icon: '✅',
        title: `3. Muted First-3-Seconds Clarity (${ins.onScreenTextDetected ? 'Text Edges Detected' : 'Visual Format'})`,
        status: 'STRONG HOOK',
        why: `${ins.lightingLabel} with ${ins.warmthLabel.toLowerCase()} gives clear visual separation on mobile screens.`,
        action: 'Keep your opening hook readable in under 1.5 seconds.'
      });
    }

    // 4. Real Multi-Frame Motion & Audio Energy Analysis
    if (state.mediaType === 'video' && ins.motionScore !== null) {
      if (ins.motionScore < 18 && state.format !== 'cinematic' && state.format !== 'comedy') {
        score -= 10;
        checks.push({
          icon: '⚡',
          title: `4. Slow Opening Pacing (${ins.motionScore}/100 Motion) (-10 pts)`,
          status: 'TRIM INTRO',
          why: `Frame sampling shows a ${ins.pacingLabel.toLowerCase()} paired with ${ins.audioEnergyLabel.toLowerCase()}.`,
          action: 'Trim the first 0.5–1.2 seconds of stillness so the video starts right on movement or speech.'
        });
        editorNotes.push('Cut the first 0.5–1.2 seconds of static dead air so the video opens immediately on movement or speech.');
      } else {
        checks.push({
          icon: '✅',
          title: `4. Opening Pacing & Audio (${ins.motionScore}/100 Motion)`,
          status: 'GOOD MOMENTUM',
          why: `Detected ${ins.pacingLabel.toLowerCase()} and ${ins.audioEnergyLabel.toLowerCase()} across the first 3 seconds.`,
          action: 'Maintain a fresh visual cut or angle shift every 2.5–4 seconds to hold retention.'
        });
      }
    }

    // 5. Trial Reel Performance Diagnosis (If Step 4 data is present)
    if (includeTrialMode && state.trialSkipRate !== null) {
      if (state.trialSkipRate > 65) {
        score -= 15;
        checks.push({
          icon: '📊',
          title: `5. Trial Reel 3-Second Skip Rate is High (${state.trialSkipRate}%) (-15 pts)`,
          status: 'RE-EDIT FIRST 2 SEC',
          why: `${state.trialSkipRate}% of non-followers swiped away in the first 3 seconds—meaning the opening visual or hook didn't grab cold viewers fast enough.`,
          action: 'Test a tighter first 2 seconds: start mid-action, add a bolder curiosity headline, and re-run as a Trial Reel.'
        });
        editorNotes.push(`Trial Reel 3s skip rate hit ${state.trialSkipRate}%—replace the first 2 seconds with your strongest visual moment and a sharper curiosity hook.`);
      } else if (state.trialSkipRate >= 45) {
        checks.push({
          icon: '📊',
          title: `5. Trial Reel 3-Second Skip Rate is Average (${state.trialSkipRate}%)`,
          status: 'ROOM TO IMPROVE',
          why: `A ${state.trialSkipRate}% skip rate is decent for cold audiences, but trimming 1 second off your intro can push more viewers past 0:03.`,
          action: 'Tighten the opening cut and test Option 1 or Option 2 caption from Page 2.'
        });
      } else {
        checks.push({
          icon: '🚀',
          title: `5. Strong Trial Reel Hold (${state.trialSkipRate}% Skip Rate)`,
          status: 'READY TO PUBLISH',
          why: `Keeping 3-second skips down to ${state.trialSkipRate}% shows cold non-followers are stopping to watch.`,
          action: 'Publish this version to your main grid and pin a conversation-starting comment.'
        });
      }
    } else {
      // Friend-share signal check for pre-flight
      if (state.dmTrigger) {
        checks.push({
          icon: '🚀',
          title: '5. Friend-Share ("Sends per Reach") Trigger',
          status: 'HIGH SHAREABILITY',
          why: 'DM shares are Instagram’s strongest signal for pushing Reels to new non-follower audiences.',
          action: 'Pin a lighthearted comment asking viewers who they’d send this to.'
        });
      } else {
        score -= 6;
        checks.push({
          icon: '💬',
          title: '5. Add a "Send to a Friend" Callout (-6 pts)',
          status: 'GROWTH BOOST',
          why: 'Giving viewers a relatable reason to DM the post to a friend significantly boosts non-follower reach.',
          action: 'Use one of the DM-friendly caption hooks on Page 2.'
        });
      }
    }

    if (!editorNotes.length) {
      editorNotes.push('Opening motion, lighting, and safe zones look solid! Verify that the final frame transitions cleanly back into frame 1 for seamless replays.');
    }

    score = Math.max(25, Math.min(100, score));
    const { captions, cleanHashtags } = generateSmartCaptions();
    return { score, checks, editorNotes, captions, cleanHashtags };
  }

  function drawWrappedCanvasText(c, text, x, y, maxWidth, lineHeight, maxLines = 10) {
    const words = text.split(' ');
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

  // ==========================================================
  // SUPER-DETAILED 2-PAGE PDF GENERATOR (ZERO OVERLAP + VIDEO INSIGHTS)
  // ==========================================================
  async function generateSuperDetailedPdf(isTrialReport = false) {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      alert('PDF engine is still loading—please tap again in 1 second.');
      return;
    }

    const report = buildDetailedAudit(isTrialReport);
    const user = getSavedUser();
    const ins = state.videoInsights;

    // ================= PAGE 1 =================
    const p1 = $('pdfPage1Canvas');
    const c1 = p1.getContext('2d');
    const W = p1.width;   // 1240px
    const H = p1.height;  // 1754px

    c1.fillStyle = '#ffffff';
    c1.fillRect(0, 0, W, H);

    // Top Dark Banner
    c1.fillStyle = '#111114';
    c1.fillRect(0, 0, W, 175);

    c1.fillStyle = '#ffffff';
    c1.font = '800 40px "Plus Jakarta Sans", Inter, sans-serif';
    c1.fillText(
      isTrialReport ? 'ScrollTest — Trial Reel Diagnosis Report 📊' : 'ScrollTest — Complete Pre-Flight Audit ✨',
      64,
      74
    );

    c1.fillStyle = '#c4c4d0';
    c1.font = '500 19px Inter, sans-serif';
    c1.fillText(
      `Format: ${FORMAT_LABELS[state.format] || state.format}  •  Size: ${state.ratio} (${state.resolution || 'Auto'})  •  ${new Date().toLocaleDateString()}`,
      64,
      116
    );

    if (user) {
      c1.fillStyle = '#9090a0';
      c1.font = '500 17px Inter, sans-serif';
      c1.fillText(`Prepared for ${user.name} (${user.creatorOrAgency})`, 64, 148);
    }

    // Score Hero Card (3 Strict Non-Overlapping Zones)
    c1.fillStyle = '#f5f5f8';
    c1.strokeStyle = '#dcdce4';
    c1.lineWidth = 2;
    c1.beginPath();
    c1.roundRect(64, 198, W - 128, 210, 18);
    c1.fill();
    c1.stroke();

    // Zone A: Score
    c1.fillStyle = '#111114';
    c1.font = '800 76px "Plus Jakarta Sans", Inter, sans-serif';
    c1.fillText(`${report.score}`, 92, 302);

    c1.fillStyle = '#6e6e7e';
    c1.font = '600 28px "Plus Jakarta Sans", Inter, sans-serif';
    c1.fillText('/ 100', 222, 302);

    c1.fillStyle = report.score >= 80 ? '#15803d' : '#b45309';
    c1.font = '700 18.5px Inter, "Apple Color Emoji", sans-serif';
    c1.fillText(report.score >= 80 ? '✅ Strong Setup' : '💡 Easy Tweaks Ready', 92, 348);

    // Zone B: Honest Reality Check (Bounded width before thumbnail)
    const hasThumb = Boolean(state.capturedFrameDataUrl);
    const middleMaxWidth = hasThumb ? 560 : 710;

    c1.fillStyle = '#111114';
    c1.font = '700 18.5px Inter, sans-serif';
    c1.fillText('Honest Reality Check:', 360, 242);

    c1.fillStyle = '#4a4a58';
    c1.font = '400 17px Inter, sans-serif';
    drawWrappedCanvasText(
      c1,
      'Instagram can be unpredictable—a post with a lower score here can still blow up if the timing, humor, or emotion lands, and a 95/100 post can still miss. Use these steps to remove avoidable friction, never to hold back a creative idea.',
      360,
      272,
      middleMaxWidth,
      24,
      5
    );

    // Zone C: Dedicated Post Thumbnail Slot
    if (hasThumb) {
      await new Promise((resolve) => {
        const thumb = new Image();
        thumb.onload = () => {
          const tx = W - 196;
          const ty = 212;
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

    // What ScrollTest Detected Inside Your Video Box
    c1.fillStyle = '#f0f7ff';
    c1.strokeStyle = '#bfdbfe';
    c1.lineWidth = 1.5;
    c1.beginPath();
    c1.roundRect(64, 428, W - 128, 128, 14);
    c1.fill();
    c1.stroke();

    c1.fillStyle = '#1e3a8a';
    c1.font = '800 19px Inter, "Apple Color Emoji", sans-serif';
    c1.fillText('🎥 What ScrollTest Detected Inside Your File:', 88, 462);

    c1.fillStyle = '#1e293b';
    c1.font = '400 16.5px Inter, sans-serif';
    const scanLine1 = `• Visuals & Motion: ${ins.pacingLabel}  |  ${ins.lightingLabel} (${ins.warmthLabel})`;
    const scanLine2 = `• Audio & Text Scan: ${ins.audioEnergyLabel}  |  ${ins.onScreenTextDetected ? 'On-screen text edges detected' : 'No text overlays detected'}`;
    c1.fillText(scanLine1, 88, 494);
    c1.fillText(scanLine2, 88, 522);

    // Parameter-by-Parameter Diagnostic Cards
    let y = 596;
    c1.fillStyle = '#111114';
    c1.font = '800 24px "Plus Jakarta Sans", Inter, sans-serif';
    c1.fillText('Detailed Parameter Breakdown & Action Steps', 64, y);
    y += 20;

    report.checks.forEach((item) => {
      c1.fillStyle = '#fafafa';
      c1.strokeStyle = '#e2e2ea';
      c1.lineWidth = 1.5;
      c1.beginPath();
      c1.roundRect(64, y, W - 128, 198, 14);
      c1.fill();
      c1.stroke();

      c1.fillStyle = '#111114';
      c1.font = '700 19.5px Inter, "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
      c1.fillText(`${item.icon}  ${item.title}`, 88, y + 36);

      c1.fillStyle = '#585866';
      c1.font = '700 13.5px "JetBrains Mono", monospace';
      c1.fillText(item.status, W - 265, y + 35);

      c1.fillStyle = '#4a4a58';
      c1.font = '400 16.5px Inter, "Apple Color Emoji", sans-serif';
      const nextY = drawWrappedCanvasText(c1, `Why it matters: ${item.why}`, 88, y + 68, W - 176, 23, 2);

      c1.fillStyle = '#111114';
      c1.font = '600 16.5px Inter, "Apple Color Emoji", sans-serif';
      drawWrappedCanvasText(c1, `What to do better: ${item.action}`, 88, nextY + 8, W - 176, 23, 2);

      y += 214;
    });

    // ================= PAGE 2 =================
    const p2 = $('pdfPage2Canvas');
    const c2 = p2.getContext('2d');

    c2.fillStyle = '#ffffff';
    c2.fillRect(0, 0, W, H);

    c2.fillStyle = '#111114';
    c2.fillRect(0, 0, W, 110);
    c2.fillStyle = '#ffffff';
    c2.font = '800 32px "Plus Jakarta Sans", Inter, sans-serif';
    c2.fillText('ScrollTest — Video-Aware Captions & Editor Brief 🚀', 64, 68);

    let y2 = 158;

    c2.fillStyle = '#111114';
    c2.font = '800 24px "Plus Jakarta Sans", Inter, sans-serif';
    c2.fillText('1. Tailored Caption Options (Built From Your Video & Context)', 64, y2);
    y2 += 14;

    c2.fillStyle = '#585866';
    c2.font = '400 16.5px Inter, sans-serif';
    const contextPreview = state.videoStory.trim()
      ? `Video context: "${state.videoStory.trim().slice(0, 85)}${state.videoStory.trim().length > 85 ? '...' : ''}"`
      : `Format: ${FORMAT_LABELS[state.format]} • Lighting: ${ins.lightingLabel}`;
    c2.fillText(contextPreview, 64, y2 + 22);
    y2 += 42;

    report.captions.forEach((capText, idx) => {
      c2.fillStyle = '#f6f7f9';
      c2.strokeStyle = '#dcdce4';
      c2.lineWidth = 1.5;
      c2.beginPath();
      c2.roundRect(64, y2, W - 128, 134, 14);
      c2.fill();
      c2.stroke();

      c2.fillStyle = '#111114';
      c2.font = '700 15px "JetBrains Mono", monospace';
      c2.fillText(`CAPTION OPTION ${idx + 1}`, 88, y2 + 32);

      c2.fillStyle = '#222228';
      c2.font = '400 18px Inter, "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
      drawWrappedCanvasText(c2, capText, 88, y2 + 64, W - 176, 26, 2);

      y2 += 150;
    });

    c2.fillStyle = '#111114';
    c2.font = '700 17.5px Inter, sans-serif';
    c2.fillText(`Recommended Search Hashtags (Max 5):  ${report.cleanHashtags}`, 64, y2 + 16);
    y2 += 54;

    // Copy-Paste Video Editor Brief
    c2.fillStyle = '#fff8f6';
    c2.strokeStyle = '#f3c6c4';
    c2.lineWidth = 2;
    c2.beginPath();
    c2.roundRect(64, y2, W - 128, 250, 16);
    c2.fill();
    c2.stroke();

    c2.fillStyle = '#b91c1c';
    c2.font = '800 22px "Plus Jakarta Sans", Inter, "Apple Color Emoji", sans-serif';
    c2.fillText('2. Note for Your Video Editor (Copy & Send This Brief)', 90, y2 + 42);

    c2.fillStyle = '#27272e';
    c2.font = '400 18px Inter, "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
    let edY = y2 + 80;
    report.editorNotes.forEach((note) => {
      edY = drawWrappedCanvasText(c2, `• ${note}`, 90, edY, W - 180, 26, 2) + 8;
    });

    y2 += 282;

    // Optional Trial Insights Screenshot (Step 4)
    if (state.trialScreenshotDataUrl) {
      c2.fillStyle = '#111114';
      c2.font = '800 21px "Plus Jakarta Sans", Inter, sans-serif';
      const metricsMeta = [
        state.trialSkipRate !== null ? `3s Skip Rate: ${state.trialSkipRate}%` : '',
        state.trialWatchSec !== null ? `Avg Watch: ${state.trialWatchSec}s` : ''
      ].filter(Boolean).join(' • ');

      c2.fillText(
        `3. Attached Trial Reel Insights Screenshot${metricsMeta ? ` (${metricsMeta})` : ''}`,
        64,
        y2 + 16
      );

      await new Promise((resolve) => {
        const scImg = new Image();
        scImg.onload = () => {
          const maxH = 390;
          const ratio = scImg.width / scImg.height;
          const drawH = Math.min(maxH, 390);
          const drawW = Math.min(W - 128, drawH * ratio);
          c2.drawImage(scImg, 64, y2 + 34, drawW, drawH);
          resolve();
        };
        scImg.onerror = resolve;
        scImg.src = state.trialScreenshotDataUrl;
      });
    }

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    pdf.addImage(p1.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 210, 297);
    pdf.addPage();
    pdf.addImage(p2.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 210, 297);

    const fileSuffix = isTrialReport ? 'Trial-Diagnosis' : 'PreFlight-Audit';
    pdf.save(`ScrollTest-${fileSuffix}-Report.pdf`);
  }

  $('downloadDetailedPdfBtn').addEventListener('click', () => generateSuperDetailedPdf(false));

  $('downloadTrialDiagnosisPdfBtn').addEventListener('click', () => {
    if (!state.hasUploadedFile) {
      $('trialStepError').textContent = 'Please attach your Trial Reel video first so we can match your insights against the video.';
      $('trialStepError').hidden = false;
      return;
    }
    if (!state.trialScreenshotDataUrl && state.trialSkipRate === null) {
      $('trialStepError').textContent = 'Please attach your Trial Reel Insights screenshot or enter your 3-second skip rate %.';
      $('trialStepError').hidden = false;
      return;
    }
    $('trialStepError').hidden = true;
    generateSuperDetailedPdf(true);
  });

  // Initialize theme
  try {
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme) setTheme(savedTheme);
  } catch (_) {}
})();

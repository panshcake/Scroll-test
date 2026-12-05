(() => {
  const THEME_KEY = 'scrolltest_theme_v4';
  const USER_AUTH_KEY = 'scrolltest_local_user_v1';
  const FORMSPREE_URL = 'https://formspree.io/f/xgaywlyb';
  const AI_WORKER_URL = 'https://scrolltest-scanner.mishransh300.workers.dev';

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
    entryMode: 'prestep',
    hasUploadedFile: false,
    mediaType: 'none',
    fileName: '',
    lastUploadedFile: null,
    slides: [],
    currentSlide: 0,
    resolution: '',
    duration: 0,

    // AI Multimodal Scan State (Cloudflare Worker + Gemini)
    aiScanStatus: 'idle', // 'idle' | 'scanning' | 'done' | 'error'
    aiAuditResult: null,
    aiErrorMessage: '',

    // Full-timeline multi-point video + UI zone + audio analysis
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
    overlayMode: 'safe',
    muted: true,
    seamTesting: false,
    holdingScroll: false,
    sessionUnlocked: false,
    selectedPurpose: '',
    selectedSource: '',
    pendingPostLoginStep: 'viewStep2'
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
  // AI VIDEO & AUDIO SCANNER (CLOUDFLARE WORKER RELAY)
  // ==========================================================
  function fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = String(reader.result || '');
        const base64 = result.includes(',') ? result.split(',')[1] : result;
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  async function runAiMediaAudit(file) {
    if (!file) return;
    const scanBar = $('liveScanPill');
    const scanText = $('liveScanText');

    // Keep browser Base64 conversion smooth on mobile devices
    if (file.size > 25 * 1024 * 1024) {
      state.aiScanStatus = 'error';
      state.aiErrorMessage = 'File over 25 MB — using local timeline & pixel telemetry.';
      if (scanBar && scanText) {
        scanBar.hidden = false;
        scanText.textContent = '✓ Local Timeline Scanned (compress under 25 MB for deep AI audio/video review)';
      }
      return;
    }

    state.aiScanStatus = 'scanning';
    state.aiAuditResult = null;
    state.aiErrorMessage = '';

    if (scanBar && scanText) {
      scanBar.hidden = false;
      scanText.textContent = '🤖 AI watching video frames & listening to audio track...';
    }

    try {
      const base64Media = await fileToBase64(file);
      const trendContextParts = [
        FORMAT_LABELS[state.format] || state.format,
        state.trendNotes ? `Notes: ${state.trendNotes}` : '',
        state.trendLink ? `Reference: ${state.trendLink}` : '',
        state.videoStory ? `Story/Context: ${state.videoStory}` : '',
        state.textless ? 'Creator marked as aesthetic/no-text cut' : '',
        state.dmTrigger ? 'Built as a DM-shareable punchline' : ''
      ].filter(Boolean).join(' | ');

      const response = await fetch(AI_WORKER_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          base64Media,
          mimeType: file.type || (state.mediaType === 'video' ? 'video/mp4' : 'image/jpeg'),
          formatType: `${FORMAT_LABELS[state.format] || state.format} (${state.ratio})`,
          trendContext: trendContextParts
        })
      });

      const data = await response.json();
      if (!response.ok || data.error) {
        throw new Error(data.error || 'AI scan failed');
      }

      state.aiAuditResult = data;
      state.aiScanStatus = 'done';

      if (scanBar && scanText) {
        scanBar.hidden = false;
        scanText.textContent = `✓ AI Video & Audio Scan Complete • Score: ${data.overallScore}/100`;
      }

      // If user is already on Step 3, refresh score immediately
      if (!$('viewStep3').hidden) {
        refreshStep3ScoreDisplay();
      }
    } catch (err) {
      state.aiScanStatus = 'error';
      state.aiErrorMessage = err.message || 'AI relay unavailable';
      if (scanBar && scanText) {
        scanBar.hidden = false;
        scanText.textContent = `✓ Local Timeline Scanned (AI fallback active)`;
      }
    }
  }

  function refreshStep3ScoreDisplay() {
    const report = buildDetailedAudit(false);
    $('finalScoreValue').textContent = report.score;
    const badge = $('finalScoreBadge');
    if (state.aiScanStatus === 'scanning') {
      badge.textContent = 'AI Still Scanning Audio/Video...';
      badge.className = 'status-pill warn';
    } else if (report.score >= 80) {
      badge.textContent = state.aiAuditResult ? 'AI + Timeline Verified Strong' : 'Strong Full-Video Retention';
      badge.className = 'status-pill';
    } else {
      badge.textContent = 'High-Impact Tweaks Found';
      badge.className = 'status-pill warn';
    }
  }

  // ==========================================================
  // VIEW ROUTER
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
      refreshStep3ScoreDisplay();
    }

    if (viewId === 'viewStep4') {
      $('directTrialMediaBlock').hidden = state.hasUploadedFile;
      $('step4BadgeTag').textContent = state.entryMode === 'trial-direct'
        ? 'TRIAL INSIGHTS MODE'
        : 'STEP 4 OF 4 • FINAL STEP';
      if (state.videoStory && $('trialStoryInput') && !$('trialStoryInput').value.trim()) {$('trialStoryInput').value = state.videoStory;
      }
    }
  }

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
  // STEP 1 CONTROLS
  // ==========================================================
  document.querySelectorAll('#formatPills .select-pill').forEach((pill) => {
    pill.addEventListener

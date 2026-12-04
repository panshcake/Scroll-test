(() => {
  const STORAGE_KEY = 'scrolltest_studio_v1';

  const FORMAT_LABELS = {
    'talking-head': 'Talking Head / Educational',
    'cinematic': 'Cinematic / Textless B-Roll',
    'comedy': 'Comedy / POV Skit',
    'transformation': 'Before & After / Transformation',
    'product': 'Product / Local Spot',
    'trend': 'Audio Sync / Trend',
    'carousel': 'Carousel (Multi-Slide)'
  };

  const RATIO_SPECS = {
    '9:16':   { cls: 'ratio-9-16',  rec: '1080 × 1920 px' },
    '4:5':    { cls: 'ratio-4-5',   rec: '1080 × 1350 px' },
    '3:4':    { cls: 'ratio-3-4',   rec: '1080 × 1440 px' },
    '1:1':    { cls: 'ratio-1-1',   rec: '1080 × 1080 px' },
    '16:9':   { cls: 'ratio-16-9',  rec: '1920 × 1080 px' },
    '1.91:1': { cls: 'ratio-191-1', rec: '1080 × 566 px' }
  };

  const state = {
    theme: 'light',
    activeWorkspaceId: 'default',
    workspaces: {
      default: { name: 'Main Account', runs: [] }
    },
    format: 'talking-head',
    ratio: '9:16',
    mediaType: 'none', // 'video' | 'carousel' | 'none'
    slides: [],
    currentSlide: 0,
    resolution: null,
    duration: 0,
    motionScore: null, // 0 - 100
    brightnessScore: null,
    capturedFrameDataUrl: null,
    textless: false,
    dialogue: true,
    cleanExport: true,
    dmTrigger: false,
    targetKeyword: '',
    caption: '',
    overlayMode: 'safe', // 'safe' | 'grid' | 'clean'
    muted: true,
    auditionLooping: true,
    seamTesting: false,
    holdingScroll: false,
    lastAudit: null
  };

  // DOM References
  const $ = (id) => document.getElementById(id);
  const videoEl = $('previewVideo');
  const imageEl = $('previewImage');
  const sampleEl = $('samplePlaceholder');
  const deviceShell = $('deviceShell');
  const analysisCanvas = $('analysisCanvas');
  const ctx = analysisCanvas.getContext('2d', { willReadFrequently: true });

  // Load saved workspaces from localStorage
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

  // Mobile Tab Switching
  document.querySelectorAll('.m-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.m-tab').forEach((t) => t.classList.remove('active'));
      document.querySelectorAll('.pane').forEach((p) => p.classList.remove('active-pane'));
      tab.classList.add('active');
      $(tab.dataset.pane).classList.add('active-pane');
    });
  });

  // Theme Switcher
  document.querySelectorAll('.theme-btn').forEach((btn) => {
    btn.addEventListener('click', () => setTheme(btn.dataset.themeVal));
  });

  // Workspace Controls
  $('workspaceSelect').addEventListener('change', (e) => {
    state.activeWorkspaceId = e.target.value;
    persistState();
    updateBenchmarkUI();
  });

  $('addWorkspaceBtn').addEventListener('click', () => {
    const name = prompt('Enter new client or brand profile name:');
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
      if (state.format === 'carousel' && state.ratio === '9:16') {
        setRatio('4:5');
      }
      runAudit();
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
    $('ratioDimensionHint').textContent = spec.rec;

    // Auto-show 3:4 grid crop guide on 4:5 or 1:1
    if ((ratio === '4:5' || ratio === '1:1') && state.overlayMode === 'safe') {
      $('gridCropGuide').hidden = false;
    } else if (state.overlayMode !== 'grid') {
      $('gridCropGuide').hidden = true;
    }
    runAudit();
  }

  document.querySelectorAll('#ratioPills .ratio-pill').forEach((pill) => {
    pill.addEventListener('click', () => setRatio(pill.dataset.ratio));
  });

  // Toggles
  $('textlessToggle').addEventListener('change', (e) => { state.textless = e.target.checked; runAudit(); });
  $('dialogueToggle').addEventListener('change', (e) => { state.dialogue = e.target.checked; runAudit(); });
  $('cleanExportToggle').addEventListener('change', (e) => { state.cleanExport = e.target.checked; runAudit(); });
  $('dmTriggerToggle').addEventListener('change', (e) => { state.dmTrigger = e.target.checked; runAudit(); });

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

  // Press & Hold 3.0s Muted Scroll Simulation (Touch + Mouse)
  const holdBtn = $('holdScrollBtn');
  function startHoldTest(e) {
    e.preventDefault();
    state.holdingScroll = true;
    holdBtn.classList.add('holding');
    $('holdBtnLabel').textContent = 'Simulating Muted Feed Scroll...';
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
    $('holdBtnLabel').textContent = 'Hold for 3.0s Muted Scroll Test';
    if (state.mediaType === 'video') {
      videoEl.muted = state.muted;
    }
  }

  holdBtn.addEventListener('mousedown', startHoldTest);
  holdBtn.addEventListener('touchstart', startHoldTest, { passive: false });
  window.addEventListener('mouseup', endHoldTest);
  window.addEventListener('touchend', endHoldTest);

  // Detect closest Instagram ratio from natural pixel dimensions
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

  // Handle Video or Carousel Upload
  $('mediaInput').addEventListener('change', async (e) => {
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
      state.resolution = `${w} × ${h} px`;
      state.duration = videoEl.duration || 0;
      $('detectedSpecTag').textContent = `${w}×${h} • ${state.duration.toFixed(1)}s`;

      const matchedRatio = detectClosestRatio(w, h);
      setRatio(matchedRatio);
      analyzeVideoFrames();
      videoEl.play().catch(() => {});
    };
  }

  function analyzeVideoFrames() {
    // Sample frame at 0.1s and 2.2s to compute brightness + motion variance & PDF thumbnail
    const captureAt = (timeSec) => new Promise((resolve) => {
      const target = Math.min(timeSec, Math.max(0, (videoEl.duration || 1) - 0.1));
      videoEl.currentTime = target;
      videoEl.onseeked = () => {
        ctx.drawImage(videoEl, 0, 0, analysisCanvas.width, analysisCanvas.height);
        const imgData = ctx.getImageData(0, 0, analysisCanvas.width, analysisCanvas.height).data;
        const dataUrl = analysisCanvas.toDataURL('image/jpeg', 0.72);
        resolve({ imgData, dataUrl });
      };
    });

    (async () => {
      try {
        const f1 = await captureAt(0.15);
        state.capturedFrameDataUrl = f1.dataUrl;

        // Calculate average brightness on frame 1
        let lumSum = 0;
        for (let i = 0; i < f1.imgData.length; i += 16) {
          lumSum += (0.299 * f1.imgData[i] + 0.587 * f1.imgData[i + 1] + 0.114 * f1.imgData[i + 2]);
        }
        const avgLum = lumSum / (f1.imgData.length / 16);
        state.brightnessScore = Math.round((avgLum / 255) * 100);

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

        $('visualMotionTag').textContent = `Motion: ${state.motionScore}/100`;
        videoEl.currentTime = 0;
        videoEl.play().catch(() => {});
        runAudit();
      } catch (_) {
        runAudit();
      }
    })();
  }

  function loadImageSlides(files) {
    state.mediaType = 'carousel';
    state.slides = files.map((f) => ({
      url: URL.createObjectURL(f),
      name: f.name
    }));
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
        state.resolution = `${w} × ${h} px`;
        $('detectedSpecTag').textContent = `${w}×${h} • ${state.slides.length} slide(s)`;
        setRatio(detectClosestRatio(w, h));

        ctx.drawImage(imageEl, 0, 0, analysisCanvas.width, analysisCanvas.height);
        state.capturedFrameDataUrl = analysisCanvas.toDataURL('image/jpeg', 0.75);
      }
      runAudit();
    };
  }

  $('prevSlideBtn').addEventListener('click', () => showSlide(state.currentSlide - 1));
  $('nextSlideBtn').addEventListener('click', () => showSlide(state.currentSlide + 1));
  $('swipeTestBtn').addEventListener('click', () => {
    showSlide(0);
    setTimeout(() => showSlide(1), 1100);
  });

  // 3.0s Audition Timer Loop
  setInterval(() => {
    if (state.mediaType !== 'video' || videoEl.paused) return;
    const t = videoEl.currentTime || 0;

    if (state.seamTesting && videoEl.duration > 3) {
      if (t >= videoEl.duration - 0.08) {
        videoEl.currentTime = 0;
      } else if (t > 2.0 && t < videoEl.duration - 2.1) {
        videoEl.currentTime = videoEl.duration - 2.0;
      }
      $('auditionTimerText').textContent = `SEAM LOOP (${t.toFixed(1)}s)`;
      return;
    }

    if (state.auditionLooping && t >= 3.0) {
      videoEl.currentTime = 0;
    }
    const clamped = Math.min(3.0, t);
    $('auditionBarFill').style.width = `${(clamped / 3.0) * 100}%`;
    $('auditionTimerText').textContent = `${clamped.toFixed(1)}s / 3.0s AUDITION WINDOW`;
  }, 80);

  // Sample Demo Loader
  $('loadSampleBtn').addEventListener('click', () => {
    state.mediaType = 'sample';
    state.resolution = '1080 × 1920 px (Demo)';
    state.duration = 14.0;
    state.motionScore = 74;
    state.brightnessScore = 68;
    $('detectedSpecTag').textContent = '1080×1920 • Demo';
    $('visualMotionTag').textContent = 'Motion: 74/100';
    sampleEl.hidden = false;
    sampleEl.querySelector('h2').textContent = '3 mistakes killing your Reel reach in the first 3 seconds.';
    sampleEl.querySelector('p').textContent = 'Notice how the bottom 28% and right icons stay clear of the headline.';
    setRatio('9:16');
    runAudit();
  });

  $('clearMediaBtn').addEventListener('click', () => {
    state.mediaType = 'none';
    state.slides = [];
    state.resolution = null;
    state.motionScore = null;
    state.capturedFrameDataUrl = null;
    videoEl.pause();
    videoEl.hidden = true;
    imageEl.hidden = true;
    sampleEl.hidden = false;
    $('carouselHud').hidden = true;
    $('swipeTestBtn').hidden = true;
    $('detectedSpecTag').textContent = 'No file loaded';
    $('visualMotionTag').textContent = 'Motion: —';
    runAudit();
  });

  // Caption & SEO Live Listeners
  $('targetKeywordInput').addEventListener('input', (e) => {
    state.targetKeyword = e.target.value;
    runAudit();
  });

  $('captionInput').addEventListener('input', (e) => {
    state.caption = e.target.value;
    $('liveCaptionOverlay').textContent = state.caption.trim() || 'Your opening hook line appears right here before "...more"';
    runAudit();
  });

  $('copyCaptionBtn').addEventListener('click', () => {
    if (!state.caption.trim()) return;
    navigator.clipboard.writeText(state.caption).then(() => {
      $('copyCaptionBtn').textContent = 'Copied!';
      setTimeout(() => { $('copyCaptionBtn').textContent = 'Copy Caption'; }, 1400);
    });
  });

  // CORE OBJECTIVE + CONTEXT-AWARE AUDIT ENGINE
  function runAudit() {
    let score = 100;
    const checks = [];

    const caption = state.caption.trim();
    const keyword = state.targetKeyword.trim().toLowerCase();
    const first125 = caption.slice(0, 125).toLowerCase();
    const hashtags = caption.match(/#[\w\u0900-\u097F]+/g) || [];

    $('foldCountBadge').textContent = `Opening hook: ${Math.min(125, caption.length)}/125 chars`;
    $('hashtagCountBadge').textContent = `Hashtags: ${hashtags.length}/5 max`;

    // 1. Originality / Watermark Hard Check
    if (state.cleanExport) {
      checks.push({
        type: 'pass',
        title: 'Clean File Metadata & Originality',
        detail: 'No third-party watermark flags. Avoids Instagram’s aggregator downranking.'
      });
    } else {
      score -= 18;
      checks.push({
        type: 'warn',
        title: 'Third-Party Watermark / Repost Risk',
        detail: 'Instagram downranks visible TikTok/CapCut logos or recycled files in non-follower feeds.'
      });
    }

    // 2. Aspect Ratio & Profile Grid Check
    if (state.ratio === '3:4') {
      checks.push({
        type: 'pass',
        title: '3:4 Grid-Native Ratio',
        detail: 'Matches Instagram’s vertical profile grid 1:1 with zero edge cropping (post in-app).'
      });
    } else if (state.ratio === '4:5' || state.ratio === '1:1') {
      checks.push({
        type: 'info',
        title: `${state.ratio} Feed Ratio + 3:4 Grid Crop`,
        detail: 'Toggle "3:4 Grid Crop" on the canvas to verify cover text isn’t trimmed on your profile grid.'
      });
    } else if (state.ratio === '9:16') {
      checks.push({
        type: 'pass',
        title: '9:16 Full-Screen Reels Safe Zones',
        detail: 'Keep key text clear of the bottom 28% caption bar and right-side engagement buttons.'
      });
    } else {
      score -= 6;
      checks.push({
        type: 'info',
        title: `Widescreen (${state.ratio}) Framing`,
        detail: 'Horizontal frames occupy less vertical screen space during fast mobile scrolling.'
      });
    }

    // 3. Format-Specific & Textless Handling (Prevents False Negatives)
    if (state.textless) {
      if (state.dialogue && state.format !== 'cinematic') {
        score -= 12;
        checks.push({
          type: 'warn',
          title: 'Spoken Audio Without Captions',
          detail: '~50% of feed scrollers watch on mute. Adding burned-in captions protects 3-second retention.'
        });
      } else {
        checks.push({
          type: 'pass',
          title: 'Textless Visual-First Mode Active',
          detail: 'No penalty for missing text. Ensure line 1 of your caption states the topic for search indexing.'
        });
      }
    } else {
      checks.push({
        type: 'pass',
        title: 'On-Screen Hook Text Enabled',
        detail: 'On-screen text helps Instagram classify your topic and hooks muted viewers before 0:03.'
      });
    }

    // 4. Visual Motion & Brightness Check (when video analyzed)
    if (state.motionScore !== null) {
      if (state.motionScore < 18 && state.format !== 'cinematic' && state.format !== 'comedy') {
        score -= 10;
        checks.push({
          type: 'warn',
          title: `Low Opening Motion (${state.motionScore}/100)`,
          detail: 'Minimal visual change in 0.0s–2.2s. Consider cutting earlier into the action.'
        });
      } else {
        checks.push({
          type: 'pass',
          title: `Visual Pacing (${state.motionScore}/100)`,
          detail: state.format === 'cinematic'
            ? 'Context-adjusted for cinematic pacing; verify contrast pops on mobile screens.'
            : 'Healthy frame movement detected inside the 3-second audition window.'
        });
      }
    }

    // 5. Duration Check (> 3 min non-follower limit)
    if (state.duration > 180) {
      score -= 14;
      checks.push({
        type: 'warn',
        title: 'Reel Exceeds 3-Minute Recommendation Cap',
        detail: 'Instagram does not recommend Reels longer than 3 minutes to non-followers.'
      });
    }

    // 6. Social & Google Search Indexing (Caption + 5-Hashtag Cap)
    if (hashtags.length > 5) {
      score -= 10;
      checks.push({
        type: 'warn',
        title: `Hashtag Limit Exceeded (${hashtags.length}/5)`,
        detail: 'Instagram caps hashtags at 5 per post. Trim broad tags and keep only niche search tags.'
      });
    } else if (hashtags.length > 0) {
      checks.push({
        type: 'pass',
        title: `Hashtag Hygiene (${hashtags.length}/5 used)`,
        detail: 'Within Instagram’s 5-tag cap.'
      });
    }

    if (keyword) {
      if (first125.includes(keyword)) {
        checks.push({
          type: 'pass',
          title: 'Search Keyword Anchored Before Fold',
          detail: `"${state.targetKeyword}" appears in the first 125 characters for Instagram & Google indexing.`
        });
      } else {
        score -= 8;
        checks.push({
          type: 'warn',
          title: 'Target Keyword Missing in First 125 Chars',
          detail: `Place "${state.targetKeyword}" in your opening sentence so search crawlers index it immediately.`
        });
      }
    } else {
      score -= 5;
      checks.push({
        type: 'info',
        title: 'No Target Search Phrase Set',
        detail: 'Add a search phrase (e.g., "budget skincare routine") to check in-app & Google SEO readiness.'
      });
    }

    // 7. Sends per Reach (DM Shareability)
    if (state.dmTrigger) {
      checks.push({
        type: 'pass',
        title: 'DM Share Trigger ("Sends per Reach")',
        detail: 'Built-in shareability cue aligns with Instagram’s strongest non-follower ranking signal.'
      });
    } else {
      score -= 6;
      checks.push({
        type: 'info',
        title: 'Optional: Add a "Send to a Friend" Hook',
        detail: 'Sends per Reach is Instagram’s #1 signal for unconnected reach. Ask who a viewer would DM this to.'
      });
    }

    score = Math.max(15, Math.min(100, score));
    state.lastAudit = { score, checks };

    $('readinessScore').textContent = score;
    const verdict = $('readinessVerdict');
    if (score >= 80) {
      verdict.textContent = 'Low Friction';
      verdict.className = 'status-pill';
    } else {
      verdict.textContent = 'Needs Tweaks';
      verdict.className = 'status-pill warn';
    }

    const listEl = $('auditChecklist');
    listEl.innerHTML = checks.map((c) => `
      <li class="audit-item">
        <div class="audit-item-head">
          <span>${c.title}</span>
          <span class="badge-tag badge-${c.type}">${c.type.toUpperCase()}</span>
        </div>
        <p>${c.detail}</p>
      </li>
    `).join('');
  }

  // POST-TRIAL / LIVE INSIGHTS LOCAL LOG
  $('saveTrialBtn').addEventListener('click', () => {
    const skip = parseFloat($('trialSkipInput').value);
    const reach = parseFloat($('trialReachInput').value);
    const shares = parseFloat($('trialSharesInput').value);

    if (isNaN(reach) || reach <= 0) {
      alert('Enter at least your Reach number to log this run.');
      return;
    }

    const sendsRate = !isNaN(shares) ? ((shares / reach) * 100).toFixed(2) : null;
    const ws = state.workspaces[state.activeWorkspaceId];
    ws.runs.push({
      date: new Date().toLocaleDateString(),
      format: state.format,
      ratio: state.ratio,
      score: state.lastAudit ? state.lastAudit.score : 0,
      skipRate: isNaN(skip) ? null : skip,
      reach,
      shares: isNaN(shares) ? 0 : shares,
      sendsRate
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
      $('benchmarkSummary').textContent = `Avg Sends/Reach: ${avg}%`;
    } else {
      $('benchmarkSummary').textContent = 'Avg Sends/Reach: —';
    }
  }

  // JSON BACKUP & RESTORE
  $('exportJsonBtn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify({
      workspaces: state.workspaces,
      activeWorkspaceId: state.activeWorkspaceId
    }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'scrolltest-workspace-backup.json';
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
          alert('Workspace restored successfully.');
        }
      } catch (_) {
        alert('Invalid backup file.');
      }
    };
    reader.readAsText(file);
  });

  // DIRECT .PDF REPORT GENERATOR (WORKS ON MOBILE & DESKTOP)
  function generateDirectPdf() {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      alert('PDF engine is still loading—please tap Export PDF again in a second.');
      return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const ws = state.workspaces[state.activeWorkspaceId];
    const audit = state.lastAudit || { score: 78, checks: [] };

    let y = 16;
    const margin = 16;
    const pageWidth = 210;
    const contentWidth = pageWidth - margin * 2;

    // Header
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(17, 17, 20);
    doc.text('ScrollTest — Instagram Pre-Flight Audit', margin, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(95, 95, 108);
    y += 6;
    doc.text(`Workspace: ${ws.name}   |   Generated: ${new Date().toLocaleDateString()}`, margin, y);

    // Upfront Reality Check Disclaimer Box
    y += 7;
    doc.setFillColor(245, 245, 247);
    doc.setDrawColor(215, 215, 222);
    doc.roundedRect(margin, y, contentWidth, 24, 2, 2, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(17, 17, 20);
    doc.text('REALITY CHECK — HOW TO READ THIS REPORT', margin + 4, y + 6);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(70, 70, 80);
    const disclaimerLines = doc.splitTextToSize(
      'Instagram can be unpredictable: a post with a lower score here can still perform well if the timing, joke, or emotion resonates, and a 95/100 post can still miss. This report only flags preventable technical & structural friction (UI overlaps, ratio crops, missing search keywords)—never creative taste.',
      contentWidth - 8
    );
    doc.text(disclaimerLines, margin + 4, y + 11.5);

    // Score & Specs Summary
    y += 32;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.setTextColor(17, 17, 20);
    doc.text(`${audit.score} / 100`, margin, y);

    doc.setFontSize(10);
    doc.setTextColor(85, 85, 95);
    doc.text('Technical & Structural Readiness', margin + 36, y - 1);

    y += 7;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(40, 40, 48);
    doc.text(`Format Preset: ${FORMAT_LABELS[state.format] || state.format}`, margin, y);
    y += 5;
    doc.text(`Aspect Ratio: ${state.ratio}   |   Resolution: ${state.resolution || RATIO_SPECS[state.ratio].rec}`, margin, y);
    if (state.motionScore !== null) {
      y += 5;
      doc.text(`Opening Visual Motion Score (0.0s–2.2s): ${state.motionScore}/100`, margin, y);
    }

    // Optional Frame Thumbnail
    if (state.capturedFrameDataUrl) {
      try {
        doc.addImage(state.capturedFrameDataUrl, 'JPEG', pageWidth - margin - 26, y - 18, 26, 44);
      } catch (_) {}
    }

    // Pre-Flight Audit Breakdown
    y += 14;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(17, 17, 20);
    doc.text('Pre-Flight Friction & Context Breakdown', margin, y);
    y += 6;

    audit.checks.forEach((item) => {
      if (y > 265) {
        doc.addPage();
        y = 18;
      }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(17, 17, 20);
      doc.text(`[${item.type.toUpperCase()}] ${item.title}`, margin, y);
      y += 4.5;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.8);
      doc.setTextColor(75, 75, 85);
      const wrapped = doc.splitTextToSize(item.detail, contentWidth);
      doc.text(wrapped, margin, y);
      y += wrapped.length * 4.3 + 3.5;
    });

    // Caption & SEO Snapshot
    if (state.caption.trim()) {
      if (y > 245) { doc.addPage(); y = 18; }
      y += 3;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(17, 17, 20);
      doc.text('Draft Caption Snapshot', margin, y);
      y += 5;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.8);
      doc.setTextColor(60, 60, 70);
      const capLines = doc.splitTextToSize(state.caption.trim(), contentWidth);
      doc.text(capLines.slice(0, 8), margin, y);
      y += Math.min(8, capLines.length) * 4.3 + 4;
    }

    // Saved Trial Runs Summary (if any exist)
    if (ws.runs && ws.runs.length) {
      if (y > 245) { doc.addPage(); y = 18; }
      y += 3;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(17, 17, 20);
      doc.text('Logged Trial Reel / Insights History', margin, y);
      y += 5.5;
      ws.runs.slice(-5).forEach((r) => {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.8);
        doc.setTextColor(65, 65, 75);
        doc.text(
          `${r.date} — ${FORMAT_LABELS[r.format] || r.format} (${r.ratio}) | Reach: ${r.reach} | Shares: ${r.shares} (${r.sendsRate || '—'}%) | 3s Skip: ${r.skipRate !== null ? r.skipRate + '%' : '—'}`,
          margin,
          y
        );
        y += 5;
      });
    }

    doc.save(`ScrollTest-${ws.name.replace(/\s+/g, '-')}-Audit.pdf`);
  }

  $('exportPdfBtn').addEventListener('click', generateDirectPdf);
  $('exportPdfBottomBtn').addEventListener('click', generateDirectPdf);

  // Initialize
  loadState();
  runAudit();
})();
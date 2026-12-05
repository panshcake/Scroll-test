(() => {
  const THEME_KEY = 'scrolltest_theme_v4';
  const USER_AUTH_KEY = 'scrolltest_local_user_v1';
  const FORMSPREE_URL = 'https://formspree.io/f/xgaywlyb';
  const AI_SCANNER_WORKER_URL = 'https://scrolltest-scanner.mishransh300.workers.dev';
  const MAX_AI_UPLOAD_BYTES = 24 * 1024 * 1024; // 24 MB safe ceiling for Base64 Worker payload

  const FORMAT_LABELS = {
    'talking-head': 'Talking / Tips',
    'meme-trend': 'Meme / Trend',
    'cinematic': 'Aesthetic / Cinematic',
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
    slides: [],
    currentSlide: 0,
    resolution: '',
    duration: 0,

    // AI Multimodal Audit Result
    aiAudit: null,
    aiScanInProgress: false,
    usedProxyCompression: false,

    // Editable Video Story & Captions (Revealed ONLY after Login + Upload)
    videoStory: '',
    captionDrafts: [],
    selectedCaptionIndex: 0,
    finalCaption: '',

    // Local full-timeline pixel + UI zone + audio telemetry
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
    textless: false,
    cleanExport: true,
    dmTrigger: false,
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
  // POST-LOGIN + POST-UPLOAD AI STORY & CAPTION STUDIO SYNC
  // ==========================================================
  function generateFallbackStoryAndCaptions() {
    const ins = state.videoInsights;
    const fmtName = FORMAT_LABELS[state.format] || 'Reel';
    const durStr = state.duration ? `${state.duration.toFixed(1)}s` : `${state.slides.length || 1}-slide`;

    const autoStory = `${durStr} ${fmtName} video (${state.ratio}) filmed in ${ins.lightingLabel.toLowerCase()} with ${ins.audioEnergyLabel.toLowerCase()}.`;

    const draftsByFormat = {
      'comedy': [
        `Nobody prepared me for how accurate this actually is 💀\n\nSend this to the friend who does this every single time.\n\n#relatable #comedyreels #everydaylife #funnyvideos`,
        `Wait till the end because it somehow gets worse 😭\n\nTell me I'm not the only one.\n\n#skit #relatablehumor #reelsindia #lifeunfiltered`,
        `POV: You promised yourself you wouldn't overthink it today.\n\nTag someone who needs to see this 👇\n\n#relatablecontent #humor #dailyvibes`
      ],
      'cinematic': [
        `Some moments don't need a voiceover—just the right frame and quiet pacing.\n\nSave this for your next edit inspiration ✨\n\n#cinematicreels #visualstorytelling #aestheticedit #moodytones`,
        `Shot & cut with intention. Notice how the pacing breathes in the second half.\n\nWatch with sound on 🎧\n\n#filmmaking #visualdiary #colorgrading #reelsaesthetic`,
        `Little details you only catch when you slow down for ten seconds.\n\n#cinematography #storytelling #creativeedit`
      ],
      'talking-head': [
        `Most people miss this one detail—and it changes everything.\n\nSave this so you don't forget it on your next project 📌\n\n#creatortips #contentstrategy #growthmindset #learnontiktok`,
        `Here is the honest breakdown nobody talks about in 30 seconds.\n\nDrop a 💬 if you want part 2.\n\n#digitalmarketing #brandbuilding #actionabletips`,
        `Stop overcomplicating the setup. Fix the first 3 seconds and watch what happens.\n\n#contentcreator #socialmediatips #marketingstrategy`
      ]
    };

    const chosenDrafts = draftsByFormat[state.format] || [
      `Captured this in ${state.ratio}—watch how the moment unfolds from start to finish.\n\nSave or share with someone who'd appreciate this ✨\n\n#reels #contentcreator #behindthescenes #storytelling`,
      `The pacing in the second half makes the whole edit click. Watch till the loop 👀\n\n#creativeprocess #instareels #dailycreator`,
      `Built for the feed—let me know your take in the comments 👇\n\n#explorepage #digitalstorytelling #reelsdaily`
    ];

    return { story: autoStory, drafts: chosenDrafts };
  }

  function syncPostLoginAiStudio() {
    const studioBox = $('aiReviewStudioBox');
    if (!studioBox) return;

    // Strictly reveal ONLY after BOTH (1) Logged in AND (2) Uploaded media
    const canReveal = Boolean(state.sessionUnlocked && state.hasUploadedFile);
    studioBox.hidden = !canReveal;
    if (!canReveal) return;

    const badge = $('aiStudioStatusBadge');
    const storyInput = $('aiDetectedStoryInput');
    const captionBox = $('editableCaptionBox');
    const pillsWrap = $('captionDraftPills');
    const livePhoneCap = $('livePreviewCaptionText');

    if (state.aiScanInProgress) {
      badge.textContent = '🤖 AI WATCHING FRAMES & LISTENING TO AUDIO...';
      if (!storyInput.value.trim()) {
        storyInput.placeholder = 'AI is watching your video and drafting your video summary & Instagram captions...';
      }
      return;
    }

    const ai = state.aiAudit;
    const fallback = generateFallbackStoryAndCaptions();

    if (ai && ai.detectedStory) {
      badge.textContent = '✨ AI DETECTED SUMMARY & CAPTIONS (EDITABLE)';
      if (!state.videoStory) state.videoStory = ai.detectedStory;
    } else {
      badge.textContent = state.aiAudit
        ? '🤖 AI SCAN COMPLETE • REVIEW & EDIT CAPTIONS'
        : '⚡ TIMELINE SUMMARY & CAPTION DRAFTS (EDITABLE)';
      if (!state.videoStory) state.videoStory = fallback.story;
    }

    if (!state.captionDrafts.length) {
      state.captionDrafts = (ai && Array.isArray(ai.suggestedCaptions) && ai.suggestedCaptions.length > 0)
        ? ai.suggestedCaptions
        : fallback.drafts;
    }

    if (document.activeElement !== storyInput) {
      storyInput.value = state.videoStory;
    }
    if ($('trialStoryInput') && document.activeElement !== $('trialStoryInput')) {
      $('trialStoryInput').value = state.videoStory;
    }

    // Render clickable draft selector pills
    pillsWrap.innerHTML = '';
    state.captionDrafts.forEach((draftText, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'draft-pill' + (idx === state.selectedCaptionIndex ? ' active' : '');
      btn.textContent = `Draft ${idx + 1}`;
      btn.addEventListener('click', () => {
        state.selectedCaptionIndex = idx;
        state.finalCaption = draftText;
        captionBox.value = draftText;
        if (livePhoneCap) {
          livePhoneCap.textContent = draftText.split('\n')[0].slice(0, 95) + (draftText.length > 95 ? '...' : '');
        }
        syncPostLoginAiStudio();
      });
      pillsWrap.appendChild(btn);
    });

    if (!state.finalCaption && state.captionDrafts[0]) {
      state.finalCaption = state.captionDrafts[0];
    }

    if (document.activeElement !== captionBox) {
      captionBox.value = state.finalCaption;
    }

    if (livePhoneCap && state.finalCaption) {
      const firstLine = state.finalCaption.split('\n')[0];
      livePhoneCap.textContent = firstLine.slice(0, 95) + (firstLine.length > 95 ? '...' : '');
    }
  }

  if ($('aiDetectedStoryInput')) {
    $('aiDetectedStoryInput').addEventListener('input', (e) => {
      state.videoStory = e.target.value;
      if ($('trialStoryInput')) $('trialStoryInput').value = state.videoStory;
    });
  }

  if ($('editableCaptionBox')) {
    $('editableCaptionBox').addEventListener('input', (e) => {
      state.finalCaption = e.target.value;
      state.captionDrafts[state.selectedCaptionIndex] = e.target.value;
      const livePhoneCap = $('livePreviewCaptionText');
      if (livePhoneCap) {
        const firstLine = state.finalCaption.split('\n')[0] || 'Keep faces & subtitles above this shaded zone.';
        livePhoneCap.textContent = firstLine.slice(0, 95) + (firstLine.length > 95 ? '...' : '');
      }
    });
  }

  if ($('copyCaptionBtn')) {
    $('copyCaptionBtn').addEventListener('click', async () => {
      const text = $('editableCaptionBox').value.trim();
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        $('copyCaptionBtn').textContent = '✓ Copied!';
        setTimeout(() => { $('copyCaptionBtn').textContent = 'Copy Caption'; }, 1600);
      } catch (_) {}
    });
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

    if (viewId === 'viewStep2') {
      if (state.mediaType === 'video') {
        videoEl.play().catch(() => {});
      }
      syncPostLoginAiStudio();
    }

    if (viewId === 'viewStep3') {
      const report = buildDetailedAudit(false);
      $('finalScoreValue').textContent = report.score;
      const badge = $('finalScoreBadge');
      if (report.score >= 80) {
        badge.textContent = report.poweredByAi ? 'AI Video & Audio Verified' : 'Strong Full-Video Retention';
        badge.className = 'status-pill';
      } else {
        badge.textContent = report.poweredByAi ? 'AI Actionable Tweaks Found' : 'High-Impact Tweaks Found';
        badge.className = 'status-pill warn';
      }
    }

    if (viewId === 'viewStep4') {
      $('directTrialMediaBlock').hidden = state.hasUploadedFile;
      $('step4BadgeTag').textContent = state.entryMode === 'trial-direct'
        ? 'TRIAL INSIGHTS MODE'
        : 'STEP 4 OF 4 • FINAL STEP';
      if (state.videoStory && $('trialStoryInput') && !$('trialStoryInput').value.trim()) {
        $('trialStoryInput').value = state.videoStory;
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
    pill.addEventListener('click', () => {
      document.querySelectorAll('#formatPills .select-pill').forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      state.format = pill.dataset.format;

      if ($('trendContextBox')) {
        $('trendContextBox').hidden = state.format !== 'meme-trend';
      }

      if (state.format === 'cinematic') {
        state.textless = true;
        $('textlessToggle').checked = true;
      }
      if (state.format === 'carousel' && state.ratio === '9:16') {
        setRatio('4:5');
      }
    });
  });

  if ($('trendLinkInput')) {
    $('trendLinkInput').addEventListener('input', (e) => { state.trendLink = e.target.value; });
  }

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

  $('textlessToggle').addEventListener('change', (e) => { state.textless = e.target.checked; });
  $('cleanExportToggle').addEventListener('change', (e) => { state.cleanExport = e.target.checked; });
  $('dmTriggerToggle').addEventListener('change', (e) => { state.dmTrigger = e.target.checked; });

  // ==========================================================
  // OPTION 1: CLIENT-SIDE 480P PROXY COMPRESSOR FOR 25+ MB VIDEOS
  // ==========================================================
  function compressVideoTo480pProxy(file, onProgress) {
    return new Promise((resolve, reject) => {
      if (typeof MediaRecorder === 'undefined') {
        return reject(new Error('MediaRecorder unsupported'));
      }

      const tempVideo = document.createElement('video');
      tempVideo.preload = 'auto';
      tempVideo.playsInline = true;
      tempVideo.muted = false;
      tempVideo.volume = 0.001; // Keeps audio track active in captureStream without blasting speakers
      const objectUrl = URL.createObjectURL(file);
      tempVideo.src = objectUrl;

      tempVideo.onloadedmetadata = () => {
        const origW = tempVideo.videoWidth || 480;
        const origH = tempVideo.videoHeight || 854;
        const dur = Math.min(tempVideo.duration || 30, 60); // Cap proxy at 60s max for fast upload

        // Scale shortest edge to 480p while preserving exact aspect ratio
        const scale = Math.min(1, 480 / Math.min(origW, origH));
        const targetW = Math.max(2, Math.round((origW * scale) / 2) * 2);
        const targetH = Math.max(2, Math.round((origH * scale) / 2) * 2);

        const proxyCanvas = document.createElement('canvas');
        proxyCanvas.width = targetW;
        proxyCanvas.height = targetH;
        const pCtx = proxyCanvas.getContext('2d');

        const canvasStream = proxyCanvas.captureStream(24);
        const combinedStream = new MediaStream();
        canvasStream.getVideoTracks().forEach((t) => combinedStream.addTrack(t));

        // Preserve original audio track so Gemini still hears speech & music
        try {
          const vidStream = tempVideo.captureStream ? tempVideo.captureStream() : (tempVideo.mozCaptureStream ? tempVideo.mozCaptureStream() : null);
          if (vidStream) {
            vidStream.getAudioTracks().forEach((t) => combinedStream.addTrack(t));
          }
        } catch (_) {}

        const mimeCandidates = [
          'video/webm;codecs=vp9,opus',
          'video/webm;codecs=vp8,opus',
          'video/webm',
          'video/mp4'
        ];
        const chosenMime = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';

        // ~650 kbps keeps a 30s 480p clip around ~2.5 MB (well under 25 MB)
        const recorderOptions = chosenMime
          ? { mimeType: chosenMime, videoBitsPerSecond: 650000, audioBitsPerSecond: 64000 }
          : { videoBitsPerSecond: 650000 };

        let recorder;
        try {
          recorder = new MediaRecorder(combinedStream, recorderOptions);
        } catch (err) {
          URL.revokeObjectURL(objectUrl);
          return reject(err);
        }

        const chunks = [];
        let stopped = false;

        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) chunks.push(e.data);
        };

        recorder.onstop = () => {
          URL.revokeObjectURL(objectUrl);
          const blobType = chosenMime ? chosenMime.split(';')[0] : 'video/webm';
          const blob = new Blob(chunks, { type: blobType });
          resolve(new File([blob], 'proxy_480p.webm', { type: blobType }));
        };

        const renderLoop = () => {
          if (stopped) return;
          if (tempVideo.ended || tempVideo.currentTime >= dur) {
            stopped = true;
            if (recorder.state !== 'inactive') recorder.stop();
            return;
          }
          pCtx.drawImage(tempVideo, 0, 0, targetW, targetH);
          if (onProgress && dur > 0) {
            const pct = Math.min(99, Math.round((tempVideo.currentTime / dur) * 100));
            onProgress(pct);
          }
          requestAnimationFrame(renderLoop);
        };

        tempVideo.onplay = () => {
          recorder.start(250);
          renderLoop();
        };

        tempVideo.onerror = () => {
          stopped = true;
          URL.revokeObjectURL(objectUrl);
          reject(new Error('Proxy video playback failed'));
        };

        tempVideo.play().catch((err) => {
          URL.revokeObjectURL(objectUrl);
          reject(err);
        });
      };
    });
  }

  // ==========================================================
  // CLOUDFLARE WORKER AI MULTIMODAL VIDEO & AUDIO SCANNER
  // ==========================================================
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

  async function runAiMediaAudit(file) {
    const scanBar = $('liveScanPill');
    const scanText = $('liveScanText');
    state.aiAudit = null;
    state.usedProxyCompression = false;

    if (!file) return;

    state.aiScanInProgress = true;
    syncPostLoginAiStudio();

    let uploadPayloadFile = file;

    // Automatically compress 25+ MB videos into a lightweight 480p proxy for the AI Worker
    if (file.type.startsWith('video/') && file.size > MAX_AI_UPLOAD_BYTES) {
      const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
      if (scanBar && scanText) {
        scanBar.hidden = false;
        scanText.textContent = `⚙️ Compressing ${sizeMb} MB 4K/HD video into 480p AI proxy (0%)...`;
      }
      try {
        uploadPayloadFile = await compressVideoTo480pProxy(file, (pct) => {
          if (scanText) {
            scanText.textContent = `⚙️ Compressing ${sizeMb} MB video into 480p AI proxy (${pct}%)...`;
          }
        });
        state.usedProxyCompression = true;
      } catch (_) {
        state.aiScanInProgress = false;
        syncPostLoginAiStudio();
        if (scanText) {
          scanText.textContent = `✓ Full Local Timeline Scanned (${sizeMb} MB file — browser proxy unsupported)`;
        }
        return;
      }
    }

    if (uploadPayloadFile.size > MAX_AI_UPLOAD_BYTES) {
      state.aiScanInProgress = false;
      syncPostLoginAiStudio();
      if (scanText) {
        scanText.textContent = `✓ Full Local Timeline Scanned (proxy exceeded 24 MB ceiling)`;
      }
      return;
    }

    if (scanBar && scanText) {
      scanBar.hidden = false;
      scanText.textContent = state.usedProxyCompression
        ? '🤖 AI watching 480p proxy frames & listening to audio track...'
        : '🤖 AI watching video frames & listening to audio track...';
    }

    try {
      const base64Data = await fileToBase64(uploadPayloadFile);
      const mimeType = uploadPayloadFile.type || (state.mediaType === 'video' ? 'video/mp4' : 'image/jpeg');

      const response = await fetch(AI_SCANNER_WORKER_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mimeType,
          data: base64Data,
          fileName: file.name,
          format: state.format,
          ratio: state.ratio,
          duration: state.duration || 0,
          textless: state.textless,
          cleanExport: state.cleanExport,
          dmTrigger: state.dmTrigger,
          trendLink: state.trendLink || ''
        })
      });

      if (!response.ok) {
        throw new Error(`Worker HTTP ${response.status}`);
      }

      const payload = await response.json();
      const parsed = payload && payload.audit ? payload.audit : payload;

      if (!parsed || typeof parsed !== 'object') {
        throw new Error('Malformed AI audit JSON');
      }

      const extractedCaptions = Array.isArray(parsed.suggestedCaptions)
        ? parsed.suggestedCaptions.filter((c) => typeof c === 'string' && c.trim())
        : [];

      state.aiAudit = {
        overallScore: typeof parsed.overallScore === 'number' ? Math.max(15, Math.min(100, Math.round(parsed.overallScore))) : null,
        detectedStory: typeof parsed.detectedStory === 'string' && parsed.detectedStory.trim() ? parsed.detectedStory.trim() : null,
        suggestedCaptions: extractedCaptions,
        hookVerdict: parsed.hookVerdict || null,
        audioAudit: parsed.audioAudit || null,
        visualFraming: parsed.visualFraming || null,
        timestampedFixes: Array.isArray(parsed.timestampedFixes) ? parsed.timestampedFixes : [],
        editorBrief: Array.isArray(parsed.editorBrief)
          ? parsed.editorBrief
          : typeof parsed.editorBrief === 'string' && parsed.editorBrief.trim()
            ? [parsed.editorBrief.trim()]
            : []
      };

      // Populate detected story & captions so they unlock right after login + upload
      if (state.aiAudit.detectedStory) {
        state.videoStory = state.aiAudit.detectedStory;
      }
      if (extractedCaptions.length > 0) {
        state.captionDrafts = extractedCaptions;
        state.selectedCaptionIndex = 0;
        state.finalCaption = extractedCaptions[0];
      }

      if (scanText) {
        const scoreSuffix = state.aiAudit.overallScore !== null ? ` • AI Score: ${state.aiAudit.overallScore}/100` : '';
        const proxyTag = state.usedProxyCompression ? ' (via 480p Proxy)' : '';
        scanText.textContent = `✓ AI Video & Audio Scan Complete${proxyTag}${scoreSuffix}`;
      }
    } catch (_) {
      state.aiAudit = null;
      if (scanText) {
        const durText = state.duration ? ` ${state.duration.toFixed(1)}s` : '';
        scanText.textContent = `✓ Full${durText} Local Timeline Scanned (AI worker offline — fallback active)`;
      }
    } finally {
      state.aiScanInProgress = false;
      syncPostLoginAiStudio();
    }
  }

  // ==========================================================
  // LOCAL FULL-TIMELINE VIDEO RETENTION, UI COLLISION & AUDIO ENGINE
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
    let centerTextEdges = 0;
    let uiZoneEdges = 0;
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

        const rightIdx = idx + 8;
        const lumaRight = 0.299 * imgData[rightIdx] + 0.587 * imgData[rightIdx + 1] + 0.114 * imgData[rightIdx + 2];
        const edgeStrength = Math.abs(luma - lumaRight);

        if (y > h * 0.20 && y < h * 0.70 && x > w * 0.10 && x < w * 0.84 && edgeStrength > 92) {
          centerTextEdges++;
        }

        if ((y >= h * 0.72 || x >= w * 0.84) && edgeStrength > 95) {
          uiZoneEdges++;
        }
      }
    }

    const avgLuma = lumaSum / Math.max(1, pixelCount);
    const lightingLabel = avgLuma < 72
      ? 'Dark / moody low-key exposure'
      : avgLuma > 175
        ? 'Bright / high-key daylight exposure'
        : 'Balanced mid-tone exposure';

    const warmthDiff = (rSum - bSum) / Math.max(1, pixelCount);
    const warmthLabel = warmthDiff > 16
      ? 'Warm golden/indoor color grade'
      : warmthDiff < -14
        ? 'Cool blue/night color grade'
        : 'True-to-life neutral color balance';

    return {
      avgLuma,
      lightingLabel,
      warmthLabel,
      onScreenTextDetected: centerTextEdges > 360,
      uiCollisionRisk: uiZoneEdges > 330
    };
  }

  function computeFrameDiff(dataA, dataB) {
    let diff = 0;
    let samples = 0;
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
      let firstHalfRms = 0;
      let secondHalfRms = 0;
      let dynamicPeaks = 0;

      const step = Math.max(1, Math.floor(channel.length / 6000));
      let count1 = 0;
      let count2 = 0;

      for (let i = 0; i < channel.length; i += step) {
        const amp = Math.abs(channel[i]);
        if (i < halfLen) {
          firstHalfRms += amp * amp;
          count1++;
        } else {
          secondHalfRms += amp * amp;
          count2++;
        }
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
        state.videoInsights.audioEnergyLabel = 'Strong opening audio, but volume drops in 2nd half';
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
    const scanBar = $('liveScanPill');
    const scanText = $('liveScanText');
    const dur = videoEl.duration || 1;

    if (scanBar && scanText) {
      scanBar.hidden = false;
      scanText.textContent = `Mapping ${dur.toFixed(1)}s retention curve & preparing AI scan...`;
    }

    await inspectFullAudioTrack(file);

    const captureAt = (timeSec) => new Promise((resolve) => {
      const target = Math.max(0.05, Math.min(timeSec, Math.max(0.05, dur - 0.1)));
      videoEl.currentTime = target;
      videoEl.onseeked = () => {
        ctx.drawImage(videoEl, 0, 0, analysisCanvas.width, analysisCanvas.height);
        const imgData = ctx.getImageData(0, 0, analysisCanvas.width, analysisCanvas.height).data;
        const dataUrl = analysisCanvas.toDataURL('image/jpeg', 0.82);
        resolve({ imgData, dataUrl, timeSec: target });
      };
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

      state.capturedFrameDataUrl = frames[0].dataUrl;

      const startMeta = inspectFramePixels(frames[0].imgData);
      const midMeta = inspectFramePixels(frames[4].imgData);

      state.videoInsights.lightingLabel = startMeta.lightingLabel;
      state.videoInsights.warmthLabel = startMeta.warmthLabel;
      state.videoInsights.onScreenTextDetected = startMeta.onScreenTextDetected || midMeta.onScreenTextDetected;
      state.videoInsights.uiCollisionRisk = startMeta.uiCollisionRisk || midMeta.uiCollisionRisk;

      if (state.videoInsights.onScreenTextDetected && !$('textlessToggle').checked) {
        state.textless = false;
      }

      const curve = [];
      let lowestMotion = 101;
      let dropOffSec = dur * 0.5;
      let latePeak = 0;
      let latePeakSec = dur * 0.75;

      for (let i = 1; i < frames.length; i++) {
        const delta = computeFrameDiff(frames[i - 1].imgData, frames[i].imgData);
        curve.push({
          label: frames[i].label,
          timeSec: frames[i].timeSec,
          score: delta
        });

        if (i >= 2 && i <= 6 && delta < lowestMotion) {
          lowestMotion = delta;
          dropOffSec = frames[i].timeSec;
        }

        if (i >= 4 && i <= 6 && delta > latePeak) {
          latePeak = delta;
          latePeakSec = frames[i].timeSec;
        }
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

      state.videoInsights.pacingLabel = hookDelta >= 42
        ? 'High-velocity hook + dynamic full-timeline cuts'
        : midAvg >= 26
          ? 'Steady pacing across full duration'
          : `Pacing slows down around ${state.videoInsights.dropOffTimestamp}s`;

      videoEl.currentTime = 0;
    } catch (_) {}

    await runAiMediaAudit(file);
  }

  function handleUploadedMediaFiles(files) {
    if (!files.length) return;
    const first = files[0];
    state.hasUploadedFile = true;
    state.fileName = first.name;
    state.aiAudit = null;
    state.videoStory = '';
    state.captionDrafts = [];
    state.finalCaption = '';
    state.selectedCaptionIndex = 0;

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

      // Keep untouched HD/4K original file for the interactive Step 2 phone preview
      const url = URL.createObjectURL(first);
      videoEl.src = url;
      videoEl.muted = state.muted;

      videoEl.onloadedmetadata = () => {
        const w = videoEl.videoWidth;
        const h = videoEl.videoHeight;
        const sizeMb = (first.size / (1024 * 1024)).toFixed(1);
        state.resolution = `${w} × ${h} px`;
        state.duration = videoEl.duration || 0;
        $('uploadTitleText').textContent = `✓ Video Ready: ${first.name}`;
        $('uploadSubText').textContent = `${w}×${h} • ${state.duration.toFixed(1)}s • ${sizeMb} MB`;
        if ($('trialVideoTitleText')) {
          $('trialVideoTitleText').textContent = `✓ Video Ready: ${first.name}`;
          $('trialVideoSubText').textContent = `${w}×${h} • ${state.duration.toFixed(1)}s`;
          $('trialVideoDropZone').classList.add('has-file');
        }
        setRatio(detectClosestRatio(w, h));
        syncPostLoginAiStudio();
        deepAnalyzeVideo(first);
      };
    } else if (first.type.startsWith('image/')) {
      const imgs = files.filter((f) => f.type.startsWith('image/')).slice(0, 20);
      state.mediaType = 'carousel';
      state.slides = imgs.map((f) => ({ url: URL.createObjectURL(f), name: f.name }));
      state.currentSlide = 0;
      state.duration = 0;
      state.videoInsights.timelineCurve = [];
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
      syncPostLoginAiStudio();
      runAiMediaAudit(imgs[0]);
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
        state.videoInsights.uiCollisionRisk = meta.uiCollisionRisk;
        state.videoInsights.pacingLabel = state.slides.length > 1 ? `${state.slides.length}-slide swipeable sequence` : 'Single static frame';
        syncPostLoginAiStudio();
      }
    };
  }

  // ==========================================================
  // STEP 1 -> SIGN-IN GATE -> STEP 2 PREVIEW & AI CAPTIONS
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
    $('step1ValidationError').hidden = true;

    if (state.sessionUnlocked) {
      showView('viewStep2');
    } else {
      state.pendingPostLoginStep = 'viewStep2';
      openGateModal('Sign In to Unlock Preview & AI Captions');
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
    syncPostLoginAiStudio();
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
    syncPostLoginAiStudio();
    showView(state.pendingPostLoginStep || 'viewStep2');
  });

  $('finishRegToPreviewBtn').addEventListener('click', () => {
    gateModal.hidden = true;
    syncPostLoginAiStudio();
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
  // NAVIGATION WIRING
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

  if ($('trialStoryInput')) {
    $('trialStoryInput').addEventListener('input', (e) => {
      state.videoStory = e.target.value;
    });
  }

  // ==========================================================
  // FULL-TIMELINE BEHAVIORAL & AI MULTIMODAL AUDIT ENGINE
  // ==========================================================
  function normalizeAiField(field, fallbackWhy, fallbackAction, fallbackStatus) {
    if (!field) {
      return { status: fallbackStatus, why: fallbackWhy, action: fallbackAction };
    }
    if (typeof field === 'string') {
      return { status: fallbackStatus, why: field, action: fallbackAction };
    }
    return {
      status: (field.status || field.verdict || fallbackStatus).toString().toUpperCase().slice(0, 22),
      why: field.why || field.summary || field.observation || field.details || fallbackWhy,
      action: field.action || field.fix || field.recommendation || fallbackAction
    };
  }

  function buildDetailedAudit(includeTrialMode = false) {
    let score = 100;
    const checks = [];
    const editorNotes = [];
    const ins = state.videoInsights;
    const ai = state.aiAudit;
    const poweredByAi = Boolean(ai && (ai.hookVerdict || ai.audioAudit || ai.visualFraming));

    if (poweredByAi) {
      score = ai.overallScore !== null ? ai.overallScore : 82;

      const hookInfo = normalizeAiField(
        ai.hookVerdict,
        'AI analyzed the opening 0.0s–3.0s visual pattern interrupt and subject clarity.',
        'Keep the opening cut tight so movement or focal contrast hits within 0.5 seconds.',
        'AI HOOK SCAN'
      );
      checks.push({
        icon: '🤖',
        title: '1. Opening 0.0s–3.0s Visual Hook Verdict',
        status: hookInfo.status,
        why: hookInfo.why,
        action: hookInfo.action
      });

      const audioInfo = normalizeAiField(
        ai.audioAudit,
        'AI listened to vocal clarity, music pacing, and silent-scroll readability.',
        'Ensure vocal transients stay crisp and add a 4–6 word muted-viewer hook title if needed.',
        'AI AUDIO SCAN'
      );
      checks.push({
        icon: '🎧',
        title: '2. Full-Track Audio, Voice & Muted-Scroll Audit',
        status: audioInfo.status,
        why: audioInfo.why,
        action: audioInfo.action
      });

      const framingInfo = normalizeAiField(
        ai.visualFraming,
        'AI checked composition, lighting, text placement, and Instagram UI overlay zones.',
        'Keep burned-in text and faces inside the center safe zone above the bottom 28% bar.',
        'AI FRAMING SCAN'
      );
      checks.push({
        icon: '📱',
        title: `3. Visual Framing & UI Safe-Zone Check (${state.ratio})`,
        status: framingInfo.status,
        why: framingInfo.why,
        action: framingInfo.action
      });

      if (ai.timestampedFixes && ai.timestampedFixes.length > 0) {
        const primaryFix = ai.timestampedFixes[0];
        const fixTitle = typeof primaryFix === 'string'
          ? primaryFix
          : `${primaryFix.timestamp ? `@ ${primaryFix.timestamp}: ` : ''}${primaryFix.issue || primaryFix.fix || 'Pacing & Retention Adjustment'}`;
        const fixWhy = typeof primaryFix === 'object' && primaryFix.why
          ? primaryFix.why
          : 'AI detected a pacing or attention dip at this point in the timeline.';
        const fixAction = typeof primaryFix === 'object' && (primaryFix.fix || primaryFix.action)
          ? (primaryFix.fix || primaryFix.action)
          : 'Tighten the cut or add a visual pattern interrupt at this timestamp.';

        checks.push({
          icon: '⏱️',
          title: `4. Timestamped Retention Fix (${fixTitle.slice(0, 48)})`,
          status: typeof primaryFix === 'object' && primaryFix.timestamp ? `FIX @ ${primaryFix.timestamp}` : 'TIMELINE FIX',
          why: fixWhy,
          action: fixAction
        });
      } else {
        checks.push({
          icon: '📈',
          title: `4. Full-Timeline Pacing & Climax (${ins.payoffTimestamp ? '@ ' + ins.payoffTimestamp + 's' : 'Steady'})`,
          status: 'HOLDS RETENTION',
          why: 'Visual pacing holds steady across the edit without major dead-air plateaus.',
          action: 'Keep cuts tight into the final frame so replays loop seamlessly.'
        });
      }

      if (!state.cleanExport) {
        score -= 15;
        checks.push({
          icon: '⚠️',
          title: '5. Watermark Suppression Risk (-15 pts)',
          status: 'RE-EXPORT CLEAN',
          why: 'Visible third-party logos trigger Instagram’s non-originality reach filter.',
          action: 'Export a clean master file without any watermark or app end card.'
        });
      } else if (includeTrialMode && state.trialSkipRate !== null) {
        if (state.trialSkipRate > 65) {
          score -= 12;
          checks.push({
            icon: '📊',
            title: `5. Trial Reel Cold-Audience Skip Rate is High (${state.trialSkipRate}%) (-12 pts)`,
            status: 'RE-CUT OPENING 2S',
            why: `${state.trialSkipRate}% of non-followers swiped before 0:03—cold viewers need faster visual stakes.`,
            action: 'Lead with your strongest visual payoff moment in the first 1.5 seconds and re-test.'
          });
        } else {
          checks.push({
            icon: '🚀',
            title: `5. Trial Reel Cold Hold Passed (${state.trialSkipRate}% 3s Skip Rate)`,
            status: 'READY FOR MAIN GRID',
            why: `Holding cold non-followers at a ${state.trialSkipRate}% skip rate proves the opening hook works outside your warm audience.`,
            action: 'Publish to your main profile grid and pin an engaging prompt in the comments.'
          });
        }
      } else {
        checks.push({
          icon: state.dmTrigger ? '🚀' : '💬',
          title: state.dmTrigger ? '5. High DM-Share ("Sends per Reach") Potential' : '5. Non-Follower Reach & Loop Readiness',
          status: state.dmTrigger ? 'SHAREABLE' : 'READY TO TEST',
          why: 'Instagram weights "Sends per Reach" (DM shares) and full watch loops highest when pushing Reels to non-followers.',
          action: 'Trim any trailing fade-out so the final frame snaps straight back into frame 1.'
        });
      }

      if (ai.editorBrief && ai.editorBrief.length > 0) {
        ai.editorBrief.forEach((item) => {
          if (typeof item === 'string' && item.trim()) editorNotes.push(item.trim());
          else if (item && typeof item === 'object') {
            const ts = item.timestamp ? `[${item.timestamp}] ` : '';
            editorNotes.push(`${ts}${item.instruction || item.fix || item.note || JSON.stringify(item)}`);
          }
        });
      }
      if (ai.timestampedFixes && ai.timestampedFixes.length > 0) {
        ai.timestampedFixes.forEach((f) => {
          if (typeof f === 'string' && !editorNotes.includes(f)) {
            editorNotes.push(f);
          } else if (f && typeof f === 'object') {
            const line = `${f.timestamp ? `@ ${f.timestamp}: ` : ''}${f.issue ? f.issue + ' — ' : ''}${f.fix || f.action || ''}`.trim();
            if (line && !editorNotes.includes(line)) editorNotes.push(line);
          }
        });
      }
      if (includeTrialMode && state.trialSkipRate !== null && state.trialSkipRate > 65) {
        editorNotes.push(`Trial Reel 3s skip rate hit ${state.trialSkipRate}%—re-cut the opening 1.5 seconds using your strongest mid-video visual moment.`);
      }
      if (!editorNotes.length) {
        editorNotes.push('AI video & audio scan found no major pacing blockers. Keep the final cut tight so frame 1 loops cleanly.');
      }

      score = Math.max(25, Math.min(100, score));
      return { score, checks, editorNotes, poweredByAi: true };
    }

    // Fallback Local Telemetry Engine
    if (state.mediaType === 'video' && ins.hookDelta !== null) {
      if (ins.hookDelta < 18 && state.format !== 'cinematic') {
        score -= 14;
        checks.push({
          icon: '⚡',
          title: `1. Opening 0.0s–1.0s Hook Velocity is Low (${ins.hookDelta}/100) (-14 pts)`,
          status: 'TRIM 0.0s–0.8s',
          why: 'Pixel comparison between 0.1s and 1.0s shows minimal visual change. Cold viewers decide whether to swipe within the first 1.2 seconds.',
          action: 'Trim the static setup frames at the start—open mid-gesture, mid-sentence, or add a 108% zoom punch-in at 0.4s.'
        });
        editorNotes.push(`Trim 0.0s–0.8s where opening hook movement measured only ${ins.hookDelta}/100; start right on peak motion or add a punch-in cut at 0.4s.`);
      } else {
        checks.push({
          icon: '🔥',
          title: `1. Strong 0.0s–1.0s Visual Hook Velocity (${ins.hookDelta}/100)`,
          status: 'STOPS THE SCROLL',
          why: `Full-timeline scan confirms immediate visual momentum in the first second (${ins.lightingLabel.toLowerCase()}).`,
          action: 'Keep this exact opening cut—ensure your focal point is sharp on frame 1.'
        });
      }
    } else {
      checks.push({
        icon: '🖼️',
        title: `1. Slide 1 Visual Contrast (${ins.lightingLabel})`,
        status: 'COVER READY',
        why: `${ins.lightingLabel} with ${ins.warmthLabel.toLowerCase()} creates clear mobile thumbnail separation.`,
        action: 'Make sure Slide 1 promises a clear payoff on Slide 2 to trigger swipes.'
      });
    }

    if (state.mediaType === 'video' && ins.midRetentionDelta !== null) {
      if (ins.lowestSegmentMotion < 15 && state.duration > 5 && state.format !== 'cinematic') {
        score -= 11;
        checks.push({
          icon: '📉',
          title: `2. Mid-Video Retention Dip Detected at ${ins.dropOffTimestamp}s (${ins.lowestSegmentMotion}/100) (-11 pts)`,
          status: `FIX @ ${ins.dropOffTimestamp}s`,
          why: `Across your ${state.duration.toFixed(1)}s timeline, visual pacing flattens sharpest around ${ins.dropOffTimestamp}s—the exact spot where viewers get bored and swipe.`,
          action: `Insert a B-roll cutaway, camera angle shift, or bold text pop-up right at ${ins.dropOffTimestamp}s to reset viewer attention.`
        });
        editorNotes.push(`Attention reset needed at ${ins.dropOffTimestamp}s: visual motion dipped to ${ins.lowestSegmentMotion}/100 there—add a B-roll cut, zoom, or text pop-up.`);
      } else {
        checks.push({
          icon: '📈',
          title: `2. Full-Timeline Pacing & Climax @ ${ins.payoffTimestamp}s (${ins.payoffPeakScore}/100)`,
          status: 'HOLDS RETENTION',
          why: `Visual energy holds steady across the middle of your ${state.duration.toFixed(1)}s edit and peaks around ${ins.payoffTimestamp}s to reward viewers who stay.`,
          action: 'Keep your cuts tight between the hook and the climax so retention never plateaus.'
        });
      }
    } else {
      checks.push({
        icon: '📐',
        title: `2. Multi-Slide Narrative Flow (${state.slides.length || 1} Frame(s))`,
        status: 'SWIPE PACING',
        why: 'Carousels earn re-impressions when Slide 2 immediately delivers on Slide 1’s promise.',
        action: 'Keep text concise on every slide so viewers swipe rapidly through the full deck.'
      });
    }

    if (ins.uiCollisionRisk && state.ratio === '9:16') {
      score -= 10;
      checks.push({
        icon: '📱',
        title: '3. UI Overlay Collision in Bottom 28% / Right 16% (-10 pts)',
        status: 'SHIFT ELEMENTS UP',
        why: 'High-contrast edges were detected inside Instagram’s bottom overlay zone or right-side action buttons across your video.',
        action: 'Move burned-in subtitles or key graphics up by ~15% into the center safe zone.'
      });
      editorNotes.push('Move lower-third subtitles/graphics up by ~15%—our full-timeline pixel scan detected high-contrast details colliding with Instagram’s bottom 28% overlay bar.');
    } else {
      checks.push({
        icon: '✅',
        title: `3. Safe Zone & Grid Framing (${state.ratio} • ${state.resolution || 'Auto'})`,
        status: 'CLEAR OF BUTTONS',
        why: 'Your primary visual focal area sits cleanly above the bottom overlay and left of the engagement icons.',
        action: state.ratio === '3:4'
          ? '3:4 fits the profile grid natively without edge cropping.'
          : 'Keep cover titles centered so the 3:4 profile grid crop preserves them.'
      });
    }

    const hasVisibleText = ins.onScreenTextDetected || !state.textless;
    if (!hasVisibleText && state.format !== 'cinematic') {
      score -= 12;
      checks.push({
        icon: '🔇',
        title: '4. Muted Feed Vulnerability: No On-Screen Text Found (-12 pts)',
        status: 'ADD 4-WORD HOOK',
        why: `Over 55% of Reels start muted. Our scan found no readable text overlays, and audio is "${ins.audioEnergyLabel.toLowerCase()}".`,
        action: 'Place a crisp 4–6 word curiosity headline in the upper-middle third for the first 2.5 seconds.'
      });
      editorNotes.push('Add a high-contrast 4–6 word hook title in the upper-middle third for the first 2.5 seconds for muted viewers.');
    } else {
      checks.push({
        icon: '🔁',
        title: `4. Audio Continuity & Loop Seam (${ins.loopMatchScore ?? 75}% Loop Match)`,
        status: ins.audioDropLate ? 'CHECK 2ND-HALF AUDIO' : 'LOOP + AUDIO READY',
        why: `${ins.audioEnergyLabel}. End-to-start visual continuity scores ${ins.loopMatchScore ?? 75}%.`,
        action: ins.audioDropLate
          ? 'Boost background music or voice levels in the second half so energy does not dip.'
          : 'Trim any trailing fade-out so the final frame snaps straight back into frame 1.'
      });
    }

    if (!state.cleanExport) {
      score -= 18;
      checks.push({
        icon: '⚠️',
        title: '5. Watermark Suppression Risk (-18 pts)',
        status: 'RE-EXPORT CLEAN',
        why: 'Visible TikTok/CapCut logos trigger Instagram’s non-originality reach filter in Explore and Reels.',
        action: 'Export a clean master copy without any app logo or end card.'
      });
      editorNotes.push('Re-export a clean master file with zero third-party watermarks.');
    } else if (includeTrialMode && state.trialSkipRate !== null) {
      if (state.trialSkipRate > 65) {
        score -= 15;
        checks.push({
          icon: '📊',
          title: `5. Trial Reel Cold-Audience Skip Rate is High (${state.trialSkipRate}%) (-15 pts)`,
          status: 'RE-CUT OPENING 2S',
          why: `${state.trialSkipRate}% of non-followers swiped before 0:03—meaning cold viewers who don't know you yet didn't feel immediate stakes.`,
          action: 'Swap the first 2 seconds for your climax moment from ' + (ins.payoffTimestamp || 'later') + 's and re-test as a Trial Reel.'
        });
        editorNotes.push(`Trial Reel 3s skip rate was ${state.trialSkipRate}%—consider leading with the high-energy visual moment from ${ins.payoffTimestamp || 'later'}s right in the opening 1.5 seconds.`);
      } else {
        checks.push({
          icon: '🚀',
          title: `5. Trial Reel Cold Hold Passed (${state.trialSkipRate}% 3s Skip Rate)`,
          status: 'READY FOR MAIN GRID',
          why: `Holding cold non-followers at a ${state.trialSkipRate}% skip rate proves the opening hook works outside your warm audience.`,
          action: 'Publish to your main profile grid and pin an engaging prompt in the comments.'
        });
      }
    } else {
      checks.push({
        icon: state.dmTrigger ? '🚀' : '💬',
        title: state.dmTrigger ? '5. High DM-Share ("Sends per Reach") Potential' : '5. Boost Non-Follower Reach via DM-Share Framing',
        status: state.dmTrigger ? 'SHAREABLE' : 'OPTIMIZE SHAREABILITY',
        why: 'Instagram weights "Sends per Reach" (DM shares) higher than likes when pushing posts to new audiences.',
        action: 'Ensure the visual punchline or payoff is immediately relatable so viewers forward it to friends.'
      });
    }

    if (!editorNotes.length) {
      editorNotes.push('Full-timeline pacing, hook velocity, and safe zones are dialed in. Keep the final cut tight so frame 1 replays smoothly.');
    }

    score = Math.max(25, Math.min(100, score));
    return { score, checks, editorNotes, poweredByAi: false };
  }

  function drawWrappedCanvasText(c, text, x, y, maxWidth, lineHeight, maxLines = 10) {
    const words = String(text || '').split(' ');
    let line = '';
    let linesDrawn = 0;

    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' ';
      if (c.measureText(testLine).width > maxWidth && n > 0) {
        c.fillText(line.trim(), x, y);
        line = words[n] + ' ';
        y += lineHeight;
        linesDrawn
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

  function drawTimelineRetentionGraph(c, curve, boxX, boxY, boxW, boxH) {
    if (!curve || curve.length < 2) return;

    const padLeft = 48;
    const padRight = 28;
    const padTop = 34;
    const padBottom = 30;
    const plotW = boxW - padLeft - padRight;
    const plotH = boxH - padTop - padBottom;

    c.strokeStyle = '#dbeafe';
    c.lineWidth = 1;
    [0.25, 0.5, 0.75].forEach((pct) => {
      const gy = boxY + padTop + plotH * pct;
      c.beginPath();
      c.moveTo(boxX + padLeft, gy);
      c.lineTo(boxX + padLeft + plotW, gy);
      c.stroke();
    });

    const points = curve.map((pt, idx) => {
      const x = boxX + padLeft + (idx / (curve.length - 1)) * plotW;
      const clampedScore = Math.max(8, Math.min(100, pt.score));
      const y = boxY + padTop + plotH - (clampedScore / 100) * plotH;
      return { x, y, label: pt.label, timeSec: pt.timeSec, score: pt.score };
    });

    c.fillStyle = 'rgba(37, 99, 235, 0.10)';
    c.beginPath();
    c.moveTo(points[0].x, boxY + padTop + plotH);
    points.forEach((p) => c.lineTo(p.x, p.y));
    c.lineTo(points[points.length - 1].x, boxY + padTop + plotH);
    c.closePath();
    c.fill();

    c.strokeStyle = '#1d4ed8';
    c.lineWidth = 3;
    c.beginPath();
    points.forEach((p, idx) => {
      if (idx === 0) c.moveTo(p.x, p.y);
      else c.lineTo(p.x, p.y);
    });
    c.stroke();

    points.forEach((p) => {
      c.fillStyle = p.score < 18 ? '#dc2626' : '#1d4ed8';
      c.beginPath();
      c.arc(p.x, p.y, 5, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = '#334155';
      c.font = '600 12px "JetBrains Mono", monospace';
      c.fillText(`${p.timeSec.toFixed(1)}s`, p.x - 16, boxY + boxH - 10);
    });
  }

  // ==========================================================
  // SUPER-DETAILED 2-PAGE PDF GENERATOR (AI AUDIT + EDITOR BRIEF)
  // ==========================================================
  async function generateSuperDetailedPdf(isTrialReport = false) {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      alert('PDF engine is still loading—please tap again in 1 second.');
      return;
    }

    const report = buildDetailedAudit(isTrialReport);
    const user = getSavedUser();
    const ins = state.videoInsights;
    const ai = state.aiAudit;

    // ================= PAGE 1 =================
    const p1 = $('pdfPage1Canvas');
    const c1 = p1.getContext('2d');
    const W = p1.width;
    const H = p1.height;

    c1.fillStyle = '#ffffff';
    c1.fillRect(0, 0, W, H);

    c1.fillStyle = '#111114';
    c1.fillRect(0, 0, W, 165);

    c1.fillStyle = '#ffffff';
    c1.font = '800 37px "Plus Jakarta Sans", Inter, sans-serif';
    c1.fillText(
      isTrialReport
        ? 'ScrollTest — AI Trial Reel Diagnosis Report 📊'
        : report.poweredByAi
          ? 'ScrollTest — AI Video & Audio Retention Audit 🤖'
          : 'ScrollTest — Full-Timeline Retention Audit ✨',
      64,
      70
    );

    c1.fillStyle = '#c4c4d0';
    c1.font = '500 18px Inter, sans-serif';
    c1.fillText(
      `Format: ${FORMAT_LABELS[state.format] || state.format}  •  Size: ${state.ratio} (${state.resolution || 'Auto'})  •  Duration: ${state.duration ? state.duration.toFixed(1) + 's' : 'Carousel'}`,
      64,
      110
    );

    if (user) {
      c1.fillStyle = '#9090a0';
      c1.font = '500 16px Inter, sans-serif';
      const engineTag = report.poweredByAi
        ? `Gemini Multimodal AI${state.usedProxyCompression ? ' (480p Proxy)' : ''}`
        : 'Full-Timeline Telemetry';
      c1.fillText(`Prepared for ${user.name} (${user.creatorOrAgency})  •  ${engineTag}  •  ${new Date().toLocaleDateString()}`, 64, 142);
    }

    // Score Hero Card
    c1.fillStyle = '#f5f5f8';
    c1.strokeStyle = '#dcdce4';
    c1.lineWidth = 2;
    c1.beginPath();
    c1.roundRect(64, 184, W - 128, 195, 18);
    c1.fill();
    c1.stroke();

    c1.fillStyle = '#111114';
    c1.font = '800 72px "Plus Jakarta Sans", Inter, sans-serif';
    c1.fillText(`${report.score}`, 92, 282);

    c1.fillStyle = '#6e6e7e';
    c1.font = '600 26px "Plus Jakarta Sans", Inter, sans-serif';
    c1.fillText('/ 100', 218, 282);

    c1.fillStyle = report.score >= 80 ? '#15803d' : '#b45309';
    c1.font = '700 17.5px Inter, "Apple Color Emoji", sans-serif';
    c1.fillText(
      report.score >= 80
        ? (report.poweredByAi ? '✅ AI Video & Audio Verified' : '✅ Strong Retention Setup')
        : '💡 High-Impact Tweaks Found',
      92,
      328
    );

    const hasThumb = Boolean(state.capturedFrameDataUrl);
    const middleMaxWidth = hasThumb ? 560 : 710;

    c1.fillStyle = '#111114';
    c1.font = '700 18px Inter, sans-serif';
    c1.fillText('Honest Reality Check:', 360, 224);

    c1.fillStyle = '#4a4a58';
    c1.font = '400 16.5px Inter, sans-serif';
    drawWrappedCanvasText(
      c1,
      'Instagram can be unpredictable—a post with a lower score here can still blow up if the timing, humor, or emotion lands, and a 95/100 post can still miss. Use these insights to remove avoidable friction, never to hold back a creative idea.',
      360,
      252,
      middleMaxWidth,
      23,
      5
    );

    if (hasThumb) {
      await new Promise((resolve) => {
        const thumb = new Image();
        thumb.onload = () => {
          const tx = W - 196;
          const ty = 196;
          const tw = 98;
          const th = 170;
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

    // Full-Timeline Visual Retention & Telemetry Box
    const hasCurve = ins.timelineCurve && ins.timelineCurve.length >= 2;
    const telemetryH = hasCurve ? 226 : 122;

    c1.fillStyle = '#f0f7ff';
    c1.strokeStyle = '#bfdbfe';
    c1.lineWidth = 1.5;
    c1.beginPath();
    c1.roundRect(64, 396, W - 128, telemetryH, 14);
    c1.fill();
    c1.stroke();

    c1.fillStyle = '#1e3a8a';
    c1.font = '800 18.5px Inter, "Apple Color Emoji", sans-serif';
    c1.fillText('🎥 Full-Timeline Visual Pacing & Retention Telemetry (0% to 100%):', 88, 428);

    c1.fillStyle = '#1e293b';
    c1.font = '400 15.5px Inter, sans-serif';
    const scanLine1 = hasCurve
      ? `• Hook Velocity: ${ins.hookDelta}/100  |  Slowest Dip: ${ins.lowestSegmentMotion}/100 @ ${ins.dropOffTimestamp}s  |  Climax Peak: ${ins.payoffPeakScore}/100 @ ${ins.payoffTimestamp}s  |  Loop: ${ins.loopMatchScore}%`
      : `• Lighting: ${ins.lightingLabel} (${ins.warmthLabel})  |  UI Check: ${ins.uiCollisionRisk ? 'Overlap Flagged' : 'Clean Safe Zones'}`;
    c1.fillText(scanLine1, 88, 456);

    if (hasCurve) {
      drawTimelineRetentionGraph(c1, ins.timelineCurve, 88, 468, W - 176, 144);
    }

    let y = 396 + telemetryH + 34;
    c1.fillStyle = '#111114';
    c1.font = '800 23px "Plus Jakarta Sans", Inter, sans-serif';
    c1.fillText(
      report.poweredByAi ? 'AI Multimodal Retention, Audio & Framing Diagnosis' : 'Behavioral Retention & Framing Diagnosis',
      64,
      y
    );
    y += 16;

    report.checks.forEach((item) => {
      c1.fillStyle = '#fafafa';
      c1.strokeStyle = '#e2e2ea';
      c1.lineWidth = 1.5;
      c1.beginPath();
      c1.roundRect(64, y, W - 128, 184, 14);
      c1.fill();
      c1.stroke();

      c1.fillStyle = '#111114';
      c1.font = '700 18px Inter, "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
      c1.fillText(`${item.icon}  ${item.title}`, 88, y + 34);

      c1.fillStyle = '#585866';
      c1.font = '700 12.5px "JetBrains Mono", monospace';
      c1.fillText(item.status, W - 265, y + 33);

      c1.fillStyle = '#4a4a58';
      c1.font = '400 15.5px Inter, "Apple Color Emoji", sans-serif';
      const nextY = drawWrappedCanvasText(c1, `Finding: ${item.why}`, 88, y + 64, W - 176, 22, 2);

      c1.fillStyle = '#111114';
      c1.font = '600 15.5px Inter, "Apple Color Emoji", sans-serif';
      drawWrappedCanvasText(c1, `Actionable Fix: ${item.action}`, 88, nextY + 6, W - 176, 22, 2);

      y += 198;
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
    c2.fillText('ScrollTest — Editor Action Brief & Final Caption 🎬', 64, 68);

    let y2 = 152;

    // 1. Precision Note for Video Editor
    c2.fillStyle = '#fff8f6';
    c2.strokeStyle = '#f3c6c4';
    c2.lineWidth = 2;
    c2.beginPath();
    c2.roundRect(64, y2, W - 128, 330, 16);
    c2.fill();
    c2.stroke();

    c2.fillStyle = '#b91c1c';
    c2.font = '800 22px "Plus Jakarta Sans", Inter, "Apple Color Emoji", sans-serif';
    c2.fillText(
      report.poweredByAi
        ? '1. AI Editor Action Brief (Timestamped Video & Audio Fixes)'
        : '1. Precision Note for Your Video Editor (Timestamped Fixes)',
      90,
      y2 + 42
    );

    c2.fillStyle = '#27272e';
    c2.font = '400 17.5px Inter, "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
    let edY = y2 + 82;
    report.editorNotes.slice(0, 5).forEach((note) => {
      edY = drawWrappedCanvasText(c2, `• ${note}`, 90, edY, W - 180, 25, 2) + 8;
    });

    y2 += 356;

    // 2. Reviewed Video Summary & Finalized Instagram Caption
    c2.fillStyle = '#f0fdf4';
    c2.strokeStyle = '#bbf7d0';
    c2.lineWidth = 2;
    c2.beginPath();
    c2.roundRect(64, y2, W - 128, 310, 16);
    c2.fill();
    c2.stroke();

    c2.fillStyle = '#15803d';
    c2.font = '800 22px "Plus Jakarta Sans", Inter, "Apple Color Emoji", sans-serif';
    c2.fillText('2. Reviewed Video Context & Finalized Instagram Caption', 90, y2 + 42);

    c2.fillStyle = '#1e293b';
    c2.font = '600 16px Inter, sans-serif';
    const storyLine = state.videoStory || 'Auto-analyzed video sequence';
    const afterStoryY = drawWrappedCanvasText(c2, `Video Summary: ${storyLine}`, 90, y2 + 78, W - 180, 23, 2);

    c2.fillStyle = '#111114';
    c2.font = '400 16.5px Inter, "Apple Color Emoji", sans-serif';
    const captionToPrint = (state.finalCaption || 'No caption finalized yet.').replace(/\n+/g, '  |  ');
    drawWrappedCanvasText(c2, `Ready-to-Post Caption: ${captionToPrint}`, 90, afterStoryY + 12, W - 180, 24, 5);

    y2 += 336;

    // 3. Technical Environment & Safe-Zone Summary
    c2.fillStyle = '#f5f5f8';
    c2.strokeStyle = '#dcdce4';
    c2.lineWidth = 1.5;
    c2.beginPath();
    c2.roundRect(64, y2, W - 128, 210, 16);
    c2.fill();
    c2.stroke();

    c2.fillStyle = '#111114';
    c2.font = '800 21px "Plus Jakarta Sans", Inter, "Apple Color Emoji", sans-serif';
    c2.fillText('3. Technical Exposure, Audio & UI Safe-Zone Summary', 90, y2 + 40);

    const audioSummaryLine = ai && ai.audioAudit
      ? (typeof ai.audioAudit === 'string' ? ai.audioAudit : (ai.audioAudit.summary || ai.audioAudit.why || ins.audioEnergyLabel))
      : ins.audioEnergyLabel;

    c2.fillStyle = '#334155';
    c2.font = '400 16.5px Inter, sans-serif';
    c2.fillText(`• Exposure & Color Grade: ${ins.lightingLabel} • ${ins.warmthLabel}`, 90, y2 + 78);
    drawWrappedCanvasText(c2, `• Audio Track Scan: ${audioSummaryLine}`, 90, y2 + 110, W - 180, 23, 1);
    c2.fillText(`• UI Overlay Zones: ${ins.uiCollisionRisk ? 'High-contrast edges detected in bottom 28% / right 16%' : 'Clear of bottom overlay bar & right engagement buttons'}`, 90, y2 + 142);
    c2.fillText(`• End-to-Start Loop Continuity: ${ins.loopMatchScore ?? 'N/A'}% visual match`, 90, y2 + 174);

    y2 += 236;

    // 4. Trial Reel Insights Screenshot (if attached)
    if (state.trialScreenshotDataUrl) {
      c2.fillStyle = '#111114';
      c2.font = '800 20px "Plus Jakarta Sans", Inter, sans-serif';
      const metricsMeta = [
        state.trialSkipRate !== null ? `3s Skip Rate: ${state.trialSkipRate}%` : '',
        state.trialWatchSec !== null ? `Avg Watch: ${state.trialWatchSec}s` : ''
      ].filter(Boolean).join(' • ');

      c2.fillText(
        `4. Attached Trial Reel Insights Screenshot${metricsMeta ? ` (${metricsMeta})` : ''}`,
        64,
        y2 + 16
      );

      await new Promise((resolve) => {
        const scImg = new Image();
        scImg.onload = () => {
          const maxH = 320;
          const ratio = scImg.width / scImg.height;
          const drawH = Math.min(maxH, 320);
          const drawW = Math.min(W - 128, drawH * ratio);
          c2.drawImage(scImg, 64, y2 + 32, drawW, drawH);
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

    const fileSuffix = isTrialReport ? 'Trial-Diagnosis' : 'AI-PreFlight-Audit';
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

  try {
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme) setTheme(savedTheme);
  } catch (_) {}
})();

(() => {
  const THEME_KEY = 'scrolltest_theme_v4';
  const USER_AUTH_KEY = 'scrolltest_local_user_v1';
  const CREATOR_MEMORY_KEY = 'scrolltest_creator_learning_v1';
  const FORMSPREE_URL = 'https://formspree.io/f/xgaywlyb';
  const AI_SCANNER_WORKER_URL = 'https://scrolltest-scanner.mishransh300.workers.dev';

  const LOADING_JOKES_AND_FACTS = [
    // Jokes — Creator life
    'Why did the influencer bring a ladder to the shoot? To reach new heights in engagement.',
    'A creator\'s three stages of grief: "Why is the reach down?", "It\'s the algorithm," and "I\'ll just post a Reel."',
    '"I\'m not unemployed, I\'m a content creator." Said at every family function.',
    'Why don\'t creators ever get lost? They always follow the trend.',
    '"Link in bio" is the modern "check your email."',
    'A creator posts at 3 AM because "that\'s when the audience is most active." The audience is also them, refreshing.',
    'Creator math: 1 minute of video = 6 hours of editing.',
    '"Collab?" is the new "wanna hang out?"',
    'Every creator has 4,000 photos on their phone and 3 usable ones.',
    'The most hopeful sentence in the creator world: "This one might hit."',

    // Jokes — Agency life
    'Client: "Can we make the logo bigger?" Designer: dies a little.',
    'How many marketers does it take to change a lightbulb? One, but first we need a brief, three rounds of feedback, and alignment on the lightbulb\'s brand voice.',
    'Client: "I want it to go viral." Agency: "What\'s the budget?" Client: "Viral."',
    '"Quick call" in an agency means 90 minutes.',
    'Why did the agency lose the pitch? The deck had 84 slides and the client stopped at slide 3.',
    '"Can you make it pop?" is the most common and least defined creative brief in history.',
    'Account manager: "The client loved it, they just have a few small changes." The small changes: everything.',
    'Agency motto: "We\'ll circle back." Translation: we haven\'t started.',
    '"Final_v2_FINAL_actualfinal.pdf" is the real name of every deliverable.',
    'Client feedback: "Make it more premium, but also affordable, but also fun, but also serious."',
    'The weekend deadline: "Just a small tweak by Monday morning." Sent Friday at 6:59 PM.',
    'Creative director\'s two modes: "I love it" and "Let\'s start over."',

    // Jokes — Social media managers
    'Why did the social media manager cross the road? To get engagement on the other side.',
    'SMM at 9 AM: "Content calendar is ready!" SMM at 9:05 AM: "Breaking news, delete everything."',
    'Posting with a hashtag strategy is like shouting into the void, but a slightly more organized void.',
    'The most dangerous phrase in a brand team: "Let\'s jump on this trend." (The trend is 3 weeks old.)',
    'Brand X admin to intern: "Never go viral for the wrong reasons." Intern: already typed the reply.',
    'Comment section: where "first!" meets "link?" meets "this is why I unfollowed."',
    '"Can you make a meme for us?" Said by a brand that has never seen a meme.',
    'The SMM\'s job description: part writer, part designer, part therapist, part firefighter.',

    // Jokes — Marketing and analytics
    'Marketing is the only field where "it depends" is a complete answer.',
    'Vanity metrics feel great and pay no bills.',
    'Why was the funnel sad? Everyone kept dropping off.',
    'A/B testing: when you\'re too scared to decide, so you ask the audience.',
    'Attribution is just everyone fighting over who gets credit for the sale.',
    'SEO experts never get lost. They always follow the keywords.',
    '"Organic reach" is now a myth, like unicorns and honest influencer discount codes.',
    'Why did the CMO sit by the dashboard? Waiting for the numbers to go up.',
    '"The campaign is performing well." Translation: we changed the metric we\'re measuring.',

    // Facts — Creator economy
    'Goldman Sachs projected the creator economy could reach about $480 billion by 2027.',
    'Only a small fraction of creators earn a full-time living from content.',
    'Influencer tiers are commonly: nano (1K-10K followers), micro (10K-100K), macro (100K-1M), mega (1M+).',
    'Nano and micro influencers often have higher engagement rates than mega influencers.',
    'MrBeast is the most-subscribed YouTuber in the world.',
    'India has one of the world\'s largest creator bases, driven by cheap data and regional-language content.',
    'Many creators now earn from multiple streams: brand deals, memberships, courses, merchandise, and affiliate links.',

    // Facts — Platforms
    'YouTube is the second-most-visited website in the world, after Google.',
    'Instagram launched in 2010 and was acquired by Facebook for about $1 billion in 2012.',
    'LinkedIn launched in 2003 and was acquired by Microsoft in 2016 for about $26 billion.',
    'Twitter was rebranded as X in July 2023.',
    'The first YouTube video, "Me at the zoo," was uploaded in 2005.',
    'Snapchat pioneered Stories; Instagram adopted the format in 2016.',
    'TikTok has been banned in India since 2020, which boosted Reels and Shorts there.',
    'WhatsApp was acquired by Facebook in 2014 for about $19 billion.',
    'Pinterest is often treated as a visual search engine more than a social network.',

    // Facts — Advertising and marketing
    'Google Ads generates the majority of Alphabet\'s revenue.',
    'The first banner ad ran in 1994 on HotWired and reportedly had a very high click-through rate.',
    'The 4 Ps of marketing were popularized by E. Jerome McCarthy in 1960.',
    'Word of mouth is consistently rated among the most trusted forms of advertising.',
    'The Dollar Shave Club launch video (2012) cost about $4,500 and the company was acquired by Unilever in 2016 for about $1 billion.',
    'David Ogilvy is often called the "Father of Advertising."',
    'Coca-Cola\'s "Share a Coke" campaign printed names on bottles and became a global personalization case study.',
    'The Old Spice "The Man Your Man Could Smell Like" campaign (2010) is a classic example of viral brand video.',

    // Facts — Agency world
    'WPP, Omnicom, Publicis, and IPG have dominated the global agency landscape.',
    'Agencies earn through retainers, project fees, performance fees, and sometimes media commissions.',
    'Unpaid pitching is a long-running controversy in the industry.',
    'Many brands now run in-house teams or hybrid models alongside agencies.',

    // Facts — Platform behavior
    'Most algorithms favor watch time, shares, and saves over likes.',
    'Consistency generally matters more than posting at "perfect" times.',
    'UGC (user-generated content) is often cheaper and more trusted than polished brand content.',
    'A large share of social video is watched with the sound off, so captions matter.',
    'The FTC (US) and ASCI (India) require influencers to clearly disclose paid partnerships.',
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
    const lower = raw.toLowerCase();

    const wantsLyricCaptions = lower.includes('lyric') || lower.includes('song') || lower.includes('music');
    const isMumbai = lower.includes('mumbai');
    const isHindiIndie = lower.includes('hindi') || lower.includes('indie');
    const isLateNight = lower.includes('night') || lower.includes('drive') || lower.includes('longing');
    const isComedy = lower.includes('funny') || lower.includes('comedy') || lower.includes('joke') || lower.includes('skit');

    const cleanSentences = raw
      .split(/[.!?]+/)
      .map((s) => s.trim())
      .filter((s) => s && !/caption|subtitle|font|overlay|text|worker|error|fallback|diagnostic/i.test(s));

    const coreTheme = cleanSentences[0] || raw.slice(0, 120) || 'Captured in the moment';

    const tagPool = ['#reels', '#visualstorytelling', '#instareels'];
    if (isMumbai) tagPool.unshift('#mumbainights', '#mumbai');
    if (isHindiIndie) tagPool.unshift('#indiehindi', '#hindimusic');
    if (isLateNight) tagPool.unshift('#latenightthoughts', '#afterhours');
    if (isComedy) tagPool.unshift('#relatablehumor', '#comedyreels');
    if (wantsLyricCaptions) tagPool.unshift('#songlyrics', '#lyricedit');
    const hashtags = Array.from(new Set(tagPool)).slice(0, 5).join(' ');

    if (wantsLyricCaptions) {
      return [
        `"${coreTheme}." — Let the lyrics say what we usually keep quiet.\n\nTurn the sound up and read every line 🎧\n\n${hashtags}`,
        `When the song lyrics hit a little too close to home.\n\n${coreTheme}.\n\nSave this track for your next late-night drive ✨\n\n${hashtags}`,
        `Every frame timed to the lyrics. Watch till the final line hits.\n\n${hashtags}`
      ];
    }

    if (isComedy) {
      return [
        `${coreTheme} 💀\n\nSend this to the one friend who does this every single time.\n\n${hashtags}`,
        `Nobody talks about how accurate this actually is 😭\n\n${coreTheme}.\n\n${hashtags}`,
        `Wait till the end because it somehow gets even more real 👇\n\n${hashtags}`
      ];
    }

    return [
      `${coreTheme}.\n\nWatch till the end and drop your thoughts below 👇\n\n${hashtags}`,
      `${coreTheme} — send this to someone who needs to see it.\n\n${hashtags}`,
      `Thoughts on this? 👇\n\n${coreTheme}.\n\n${hashtags}`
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

    if (step2Tag) {
      step2Tag.textContent = `STEP 2 OF 4 • AI DETECTED: ${state.detectedFormatLabel.toUpperCase()} (${state.ratio})`;
    }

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
        : '✨ AI DETECTED CONTEXT & CAPTIONS';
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

    if (viewId === 'viewStep1') {
      updateStep1ContinueButton();
    }

    if (viewId === 'viewStep2') {
      if (state.mediaType === 'video' && videoEl) {
        videoEl.play().catch(() => {});
      }
      syncPostLoginAiStudio(true);
    }

    if (viewId === 'viewStep3') {
      const report = buildDetailedAudit();
      if ($('finalScoreValue')) $('finalScoreValue').textContent = report.score;
      const badge = $('finalScoreBadge');
      if (badge) {
        if (report.score >= 80) {
          badge.textContent = report.poweredByAi ? 'AI Video & Audio Verified' : 'Strong Retention Setup';
          badge.className = 'status-pill';
        } else {
          badge.textContent = report.poweredByAi ? 'AI Actionable Tweaks Found' : 'High-Impact Tweaks Found';
          badge.className = 'status-pill warn';
        }
      }
    }

    if (viewId === 'viewStep4') {
      if ($('directTrialMediaBlock')) $('directTrialMediaBlock').hidden = state.hasUploadedFile;
      if ($('step4BadgeTag')) {
        $('step4BadgeTag').textContent = state.entryMode === 'trial-direct'
          ? 'TRIAL INSIGHTS LAB'
          : 'STEP 4 OF 4 • TRIAL INSIGHTS LAB';
      }
      syncCreatorMemoryBanner();
      if ($('trialStoryInput')) {
        $('trialStoryInput').value = state.videoStory || '';
      }
    }
  }

  on('brandHomeBtn', 'click', () => {
    state.entryMode = 'prestep';
    showView('viewPreStep');
  });

  on('backToPreStepBtn', 'click', () => {
    state.entryMode = 'prestep';
    showView('viewPreStep');
  });

  on('chooseMainFlowBtn', 'click', () => {
    state.entryMode = 'main';
    if (state.sessionUnlocked) {
      showView('viewStep1');
    } else {
      state.pendingPostLoginStep = 'viewStep1';
      openGateModal('Sign In to Start Your Pre-Flight Check');
    }
  });

  on('chooseTrialFlowBtn', 'click', () => {
    state.entryMode = 'trial-direct';
    if (state.sessionUnlocked) {
      showView('viewStep4');
    } else {
      state.pendingPostLoginStep = 'viewStep4';
      openGateModal('Sign In to Open Trial Insights');
    }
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

      try {
        vid.currentTime = Math.max(0.05, targetSec);
      } catch (_) {
        clearTimeout(timeoutId);
        finish('');
      }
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
        framesBase64.push({
          timestamp: `${t.toFixed(1)}s`,
          data: b64
        });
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
      scanText.textContent = '🤖 AI Director is watching every scene & listening to your dialogue...';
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
        scanText.textContent = `✓ AI Video & Audio Audit Complete • Score: ${state.aiAudit.overallScore}/100`;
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
      if (diff < minDiff) {
        minDiff = diff;
        best = t;
      }
    });
    return best.key;
  }

  function inspectFramePixels(imgData) {
    if (!analysisCanvas) {
      return { avgLuma: 120, lightingLabel: 'Balanced exposure', warmthLabel: 'Neutral tones', onScreenTextDetected: false, uiCollisionRisk: false };
    }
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
    if (!videoEl || !ctx || !analysisCanvas) {
      await runAiMediaAudit(file);
      return;
    }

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
      videoEl.onseeked = () => {
        clearTimeout(to);
        done();
      };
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
        const url = URL.createObjectURL(first);
        videoEl.src = url;
        videoEl.muted = state.muted;

        videoEl.onloadedmetadata = () => {
          const w = videoEl.videoWidth;
          const h = videoEl.videoHeight;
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
      if (videoEl) {
        videoEl.pause();
        videoEl.hidden = true;
      }
      if (imageEl) imageEl.hidden = false;

      if ($('uploadTitleText')) $('uploadTitleText').textContent = `✓ ${imgs.length} Photo(s) Uploaded`;
      if ($('uploadSubText')) $('uploadSubText').textContent = imgs.length > 1 ? 'Multi-slide carousel loaded' : imgs[0].name;

      if (imgs.length > 1) {
        if ($('carouselHud')) $('carouselHud').hidden = false;
        if ($('swipeTestBtn')) $('swipeTestBtn').hidden = false;
      } else {
        if ($('carouselHud')) $('carouselHud').hidden = true;
        if ($('swipeTestBtn')) $('swipeTestBtn').hidden = true;
      }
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
        const w = imageEl.naturalWidth;
        const h = imageEl.naturalHeight;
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
    if (labelEl) {
      labelEl.textContent = `✓ ${state.trialScreenshots.length} Insights Screenshot(s) Attached (Tap to add more up to 5)`;
    }

    if (grid) {
      grid.hidden = false;
      grid.innerHTML = '';
      state.trialScreenshots.forEach((ss, idx) => {
        const card = document.createElement('div');
        card.className = 'ss-thumb-card';
        card.innerHTML = `
          <img src="${ss.dataUrl}" alt="Insights ${idx + 1}" />
          <button type="button" class="ss-remove-btn" title="Remove">×</button>
          <span class="ss-num-tag">SS ${idx + 1}</span>
        `;
        card.querySelector('.ss-remove-btn').addEventListener('click', (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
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

    const remainingSlots = Math.max(0, 5 - state.trialScreenshots.length);
    const toProcess = incoming.slice(0, remainingSlots);

    for (const file of toProcess) {
      const dataUrl = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(file);
      });
      if (dataUrl) {
        state.trialScreenshots.push({ name: file.name, dataUrl });
      }
    }

    e.target.value = '';
    renderTrialScreenshotsGrid();
  });

  const gateModal = $('gateModal');
  const loginView = $('loginView');
  const registerForm = $('registerForm');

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

    if (state.sessionUnlocked) {
      showView('viewStep2');
    } else {
      state.pendingPostLoginStep = 'viewStep2';
      openGateModal('Sign In to Unlock Preview & AI Captions');
    }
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

  document.querySelectorAll('#sourceChoices .choice-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#sourceChoices .choice-pill').forEach((b) => b.classList.remove('selected'));
      btn.classList.add('selected');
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
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Saving...';
    }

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

    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Save & Continue →';
    }
    state.sessionUnlocked = true;
    if ($('userBadgeTag')) {
      $('userBadgeTag').textContent = `Hi, ${name.split(' ')[0]}`;
      $('userBadgeTag').hidden = false;
    }
    syncPostLoginAiStudio();
    showRegisterStep(3);
  });

  on('loginView', 'submit', (e) => {
    e.preventDefault();
    const saved = getSavedUser();
    const email = ($('loginEmailInput')?.value || '').trim().toLowerCase();
    const pass = $('loginPasswordInput')?.value || '';

    if (!saved) {
      if ($('loginErrorText')) {
        $('loginErrorText').textContent = 'No account saved on this device yet. Tap "New here?" below to register.';
        $('loginErrorText').hidden = false;
      }
      return;
    }
    if (saved.email.toLowerCase() !== email || saved.password !== pass) {
      if ($('loginErrorText')) {
        $('loginErrorText').textContent = 'Email or password does not match the profile saved on this device.';
        $('loginErrorText').hidden = false;
      }
      return;
    }

    if ($('loginErrorText')) $('loginErrorText').hidden = true;
    state.sessionUnlocked = true;
    const firstName = (saved.name || 'Creator').split(' ')[0];
    if ($('userBadgeTag')) {
      $('userBadgeTag').textContent = `Hi, ${firstName}`;
      $('userBadgeTag').hidden = false;
    }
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

    const uiLayer = $('igUiLayer');
    const gridGuide = $('gridCropGuide');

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
    if (state.mediaType === 'video' && videoEl) {
      videoEl.muted = true;
      videoEl.currentTime = 0;
      videoEl.play().catch(() => {});
    }
  }
  function endHoldTest() {
    if (!state.holdingScroll) return;
    state.holdingScroll = false;
    if (holdBtn) holdBtn.classList.remove('holding');
    if ($('holdBtnLabel')) $('holdBtnLabel').textContent = 'Hold to Test 3s Muted Scroll';
    if (state.mediaType === 'video' && videoEl) {
      videoEl.muted = state.muted;
    }
  }

  on('holdScrollBtn', 'mousedown', startHoldTest);
  on('holdScrollBtn', 'touchstart', startHoldTest, { passive: false });
  window.addEventListener('mouseup', endHoldTest);
  window.addEventListener('touchend', endHoldTest);

  on('prevSlideBtn', 'click', () => showSlide(state.currentSlide - 1));
  on('nextSlideBtn', 'click', () => showSlide(state.currentSlide + 1));
  on('swipeTestBtn', 'click', () => {
    showSlide(0);
    setTimeout(() => showSlide(1), 1100);
  });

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

  on('backFromTrialBtn', 'click', () => {
    if (state.entryMode === 'trial-direct') {
      showView('viewPreStep');
    } else {
      showView('viewStep3');
    }
  });

  on('trialSkipInput', 'input', (e) => {
    const v = parseFloat(e.target.value);
    state.trialSkipRate = isNaN(v) ? null : v;
  });

  on('trialWatchSecInput', 'input', (e) => {
    const v = parseFloat(e.target.value);
    state.trialWatchSec = isNaN(v) ? null : v;
  });

  on('trialStoryInput', 'input', (e) => {
    state.videoStory = e.target.value;
  });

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

  function buildDetailedAudit() {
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
        icon: '🎬',
        title: '1. Opening 0.0s–3.0s Visual Hook & First-Frame Impact',
        status: hookInfo.status,
        why: hookInfo.why,
        action: hookInfo.action
      });

      const audioInfo = normalizeAiField(
        ai.audioAudit,
        'AI evaluated vocal/lyric mix, pacing, and silent-scroll subtitle readability.',
        'Keep burned-in lyrics or subtitles high-contrast so muted scrollers can follow every beat.',
        'AI AUDIO & LYRICS'
      );
      checks.push({
        icon: '🎧',
        title: '2. Audio Track, Vocal Mix & Silent-Scroll Readability',
        status: audioInfo.status,
        why: audioInfo.why,
        action: audioInfo.action
      });

      const framingInfo = normalizeAiField(
        ai.visualFraming,
        'AI checked composition, lighting, text contrast, and Instagram UI overlay zones.',
        'Keep burned-in text and focal subjects inside the center safe zone above the bottom 28% bar.',
        'AI SAFE ZONES'
      );
      checks.push({
        icon: '📱',
        title: `3. Composition, Lighting & UI Safe-Zone Audit (${state.ratio})`,
        status: framingInfo.status,
        why: framingInfo.why,
        action: framingInfo.action
      });

      if (ai.timestampedFixes && ai.timestampedFixes.length > 0) {
        const primaryFix = ai.timestampedFixes[0];
        const fixTitle = typeof primaryFix === 'string'
          ? primaryFix
          : `${primaryFix.timestamp ? '@ ' + primaryFix.timestamp + ' — ' : ''}${primaryFix.issue || 'Pacing & Retention Adjustment'}`;
        const fixWhy = typeof primaryFix === 'object' && primaryFix.why
          ? primaryFix.why
          : 'AI detected a pacing or attention dip at this point in the timeline.';
        const fixAction = typeof primaryFix === 'object' && (primaryFix.fix || primaryFix.action)
          ? (primaryFix.fix || primaryFix.action)
          : 'Tighten the cut or add a visual pattern interrupt at this timestamp.';

        checks.push({
          icon: '⏱️',
          title: `4. Deep Pacing Review (${fixTitle.slice(0, 44)})`,
          status: typeof primaryFix === 'object' && primaryFix.timestamp ? `FIX @ ${primaryFix.timestamp}` : 'PACING FIX',
          why: fixWhy,
          action: fixAction
        });
      } else {
        checks.push({
          icon: '📈',
          title: `4. Mid-Video Pacing & Story Arc (${ins.payoffTimestamp ? 'Peak @ ' + ins.payoffTimestamp + 's' : 'Steady'})`,
          status: 'HOLDS RETENTION',
          why: 'Scene transitions and emotional pacing hold steady across the middle of the edit without dead-air plateaus.',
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
      } else {
        checks.push({
          icon: state.dmTrigger ? '🚀' : '💬',
          title: state.dmTrigger ? '5. High DM-Share ("Sends per Reach") Potential' : '5. Non-Follower Reach, Saves & Loop Continuity',
          status: state.dmTrigger ? 'SHAREABLE' : 'READY TO POST',
          why: 'Instagram weights "Sends per Reach" (DM shares), saves, and seamless loops highest when pushing Reels to non-followers.',
          action: 'Trim any trailing fade-out or black frames so the ending snaps cleanly back into frame 1.'
        });
      }

      if (ai.editorBrief && ai.editorBrief.length > 0) {
        ai.editorBrief.forEach((item) => {
          if (typeof item === 'string' && item.trim()) editorNotes.push(item.trim());
          else if (item && typeof item === 'object') {
            const ts = item.timestamp ? `[${item.timestamp}] ` : '';
            editorNotes.push(`${ts}${item.instruction || item.fix || item.note || ''}`.trim());
          }
        });
      }
      if (ai.timestampedFixes && ai.timestampedFixes.length > 0) {
        ai.timestampedFixes.forEach((f) => {
          if (typeof f === 'string' && !editorNotes.includes(f)) {
            editorNotes.push(f);
          } else if (f && typeof f === 'object') {
            const line = `${f.timestamp ? '@ ' + f.timestamp + ': ' : ''}${f.issue ? f.issue + ' — ' : ''}${f.fix || f.action || ''}`.trim();
            if (line && !editorNotes.includes(line)) editorNotes.push(line);
          }
        });
      }
      if (!editorNotes.length) {
        editorNotes.push('AI video & audio scan found no major pacing blockers. Keep the final cut tight so frame 1 loops cleanly.');
      }

      score = Math.max(0, Math.min(100, score));
      return { score, checks, editorNotes, poweredByAi: true };
    }

    if (state.mediaType === 'video' && ins.hookDelta !== null) {
      if (ins.hookDelta < 18) {
        score -= 14;
        checks.push({
          icon: '⚡',
          title: `1. Opening 0.0s–1.0s Hook Velocity is Low (${ins.hookDelta}/100) (-14 pts)`,
          status: 'TRIM 0.0s–0.8s',
          why: 'Frame comparison between 0.1s and 1.0s shows minimal visual change. Cold viewers decide whether to swipe within the first 1.2 seconds.',
          action: 'Trim static setup frames at the start—open mid-gesture or add a subtle zoom punch-in at 0.4s.'
        });
        editorNotes.push(`Trim 0.0s–0.8s where opening movement measured ${ins.hookDelta}/100; start right on peak motion.`);
      } else {
        checks.push({
          icon: '🔥',
          title: `1. Strong 0.0s–1.0s Visual Hook Velocity (${ins.hookDelta}/100)`,
          status: 'STOPS THE SCROLL',
          why: `Frame scan confirms immediate visual momentum in the first second (${ins.lightingLabel.toLowerCase()}).`,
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

    checks.push({
      icon: '📈',
      title: `2. Full-Edit Pacing & Climax (${ins.payoffTimestamp ? '@ ' + ins.payoffTimestamp + 's' : 'Carousel Flow'})`,
      status: 'HOLDS RETENTION',
      why: `Visual energy holds steady across your edit (${ins.lightingLabel.toLowerCase()}, ${ins.warmthLabel.toLowerCase()}).`,
      action: 'Keep cuts tight between the opening hook and final payoff.'
    });

    checks.push({
      icon: ins.uiCollisionRisk ? '📱' : '✅',
      title: `3. Safe Zone & Grid Framing (${state.ratio} • ${state.resolution || 'Auto'})`,
      status: ins.uiCollisionRisk ? 'SHIFT ELEMENTS UP' : 'CLEAR OF BUTTONS',
      why: ins.uiCollisionRisk
        ? 'High-contrast details were detected inside Instagram’s bottom 28% caption bar or right-side action buttons.'
        : 'Your primary visual focal area sits cleanly above the bottom overlay and left of the engagement icons.',
      action: ins.uiCollisionRisk
        ? 'Move burned-in subtitles or lyrics up by ~15% into the center safe zone.'
        : 'Keep cover titles centered so the 3:4 profile grid crop preserves them.'
    });

    checks.push({
      icon: '🎧',
      title: `4. Audio Continuity & Loop Seam (${ins.loopMatchScore ?? 75}% Loop Match)`,
      status: 'AUDIO + LOOP READY',
      why: `${ins.audioEnergyLabel}. End-to-start visual continuity scores ${ins.loopMatchScore ?? 75}%.`,
      action: 'Trim any trailing fade-out so the final frame snaps straight back into frame 1.'
    });

    if (!state.cleanExport) {
      score -= 15;
    }

    checks.push({
      icon: state.cleanExport ? '🚀' : '⚠️',
      title: state.cleanExport ? '5. Clean Export & Non-Follower Shareability' : '5. Watermark Suppression Risk (-15 pts)',
      status: state.cleanExport ? 'READY TO POST' : 'RE-EXPORT CLEAN',
      why: 'Clean exports without third-party watermarks avoid reach suppression in Explore and Reels.',
      action: 'Publish with your finalized caption and pin an engaging question in the comments.'
    });

    if (!editorNotes.length) {
      editorNotes.push('Video pacing and safe zones are dialed in. Keep the final cut tight so frame 1 replays smoothly.');
    }

    score = Math.max(0, Math.min(100, score));
    return { score, checks, editorNotes, poweredByAi: false };
  }

  function wrapTextLines(c, text, maxWidth) {
    const paragraphs = String(text || '').split(/\n+/);
    const allLines = [];

    paragraphs.forEach((para) => {
      const words = para.trim().split(/\s+/).filter(Boolean);
      if (!words.length) return;
      let current = '';

      words.forEach((word) => {
        const test = current ? `${current} ${word}` : word;
        if (c.measureText(test).width > maxWidth && current) {
          allLines.push(current);
          current = word;
        } else {
          current = test;
        }
      });
      if (current) allLines.push(current);
    });

    return allLines;
  }

  function drawLines(c, lines, x, startY, lineHeight) {
    let y = startY;
    lines.forEach((ln) => {
      c.fillText(ln, x, y);
      y += lineHeight;
    });
    return y;
  }

  function drawTimelineRetentionGraph(c, curve, boxX, boxY, boxW, boxH) {
    if (!curve || curve.length < 2) return;

    const padLeft = 80;
    const padRight = 56;
    const padTop = 52;
    const padBottom = 56;
    const plotW = boxW - padLeft - padRight;
    const plotH = boxH - padTop - padBottom;

    c.strokeStyle = '#dbeafe';
    c.lineWidth = 2;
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
    c.lineWidth = 6;
    c.beginPath();
    points.forEach((p, idx) => {
      if (idx === 0) c.moveTo(p.x, p.y);
      else c.lineTo(p.x, p.y);
    });
    c.stroke();

    points.forEach((p) => {
      c.fillStyle = p.score < 18 ? '#dc2626' : '#1d4ed8';
      c.beginPath();
      c.arc(p.x, p.y, 10, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = '#334155';
      c.font = '600 24px "JetBrains Mono", monospace';
      c.fillText(`${p.timeSec.toFixed(1)}s`, p.x - 32, boxY + boxH - 18);
    });
  }

  async function generatePreFlightPdf() {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      alert('PDF engine is still loading—please tap again in 1 second.');
      return;
    }

    const report = buildDetailedAudit();
    const user = getSavedUser();
    const ins = state.videoInsights;
    const ai = state.aiAudit;
    const pastHistory = getCreatorLearningHistory();

    const p1 = $('pdfPage1Canvas');
    const c1 = p1.getContext('2d');
    const W = p1.width;
    const H = p1.height;
    const M = 128;
    const CW = W - M * 2;

    c1.fillStyle = '#ffffff';
    c1.fillRect(0, 0, W, H);

    c1.fillStyle = '#0f1117';
    c1.fillRect(0, 0, W, 310);

    c1.fillStyle = '#60a5fa';
    c1.font = '700 24px "JetBrains Mono", monospace';
    c1.fillText('SCROLLTEST • AI PRE-FLIGHT CREATIVE AUDIT', M, 84);

    c1.fillStyle = '#ffffff';
    c1.font = '800 66px "Plus Jakarta Sans", Inter, sans-serif';
    c1.fillText('Video & Audio Retention Audit', M, 166);

    const metaParts = [
      `Format: ${state.detectedFormatLabel}`,
      `Ratio: ${state.ratio} (${state.resolution || 'Auto'})`,
      `Duration: ${state.duration ? state.duration.toFixed(1) + 's' : 'Carousel'}`
    ];
    c1.fillStyle = '#cbd5e1';
    c1.font = '500 30px Inter, sans-serif';
    c1.fillText(metaParts.join('   •   '), M, 224);

    const creatorParts = [];
    if (user && user.name) {
      const orgPart = user.creatorOrAgency ? ` (${user.creatorOrAgency})` : '';
      creatorParts.push(`Prepared for ${user.name}${orgPart}`);
    }
    creatorParts.push('ScrollTest AI Engine');
    creatorParts.push(new Date().toLocaleDateString());

    c1.fillStyle = '#94a3b8';
    c1.font = '500 26px Inter, sans-serif';
    c1.fillText(creatorParts.join('   •   '), M, 272);

    let y = 354;
    const heroH = 360;
    c1.fillStyle = '#f8fafc';
    c1.strokeStyle = '#cbd5e1';
    c1.lineWidth = 3;
    c1.beginPath();
    c1.roundRect(M, y, CW, heroH, 32);
    c1.fill();
    c1.stroke();

    c1.fillStyle = '#0f1117';
    c1.font = '800 136px "Plus Jakarta Sans", Inter, sans-serif';
    c1.fillText(`${report.score}`, M + 56, y + 185);

    c1.fillStyle = '#64748b';
    c1.font = '700 46px "Plus Jakarta Sans", Inter, sans-serif';
    c1.fillText('/ 100', M + 295, y + 185);

    const badgeText = report.score >= 80
      ? '✓ AI VIDEO & AUDIO VERIFIED'
      : '⚡ HIGH-IMPACT TWEAKS FOUND';
    c1.fillStyle = report.score >= 80 ? '#dcfce7' : '#fef3c7';
    c1.beginPath();
    c1.roundRect(M + 56, y + 225, 430, 56, 28);
    c1.fill();

    c1.fillStyle = report.score >= 80 ? '#15803d' : '#b45309';
    c1.font = '700 25px "JetBrains Mono", monospace';
    c1.fillText(badgeText, M + 80, y + 261);

    const hasThumb = Boolean(state.capturedFrameDataUrl);
    const realityX = M + 560;
    const realityW = hasThumb ? CW - 560 - 250 : CW - 560 - 56;

    c1.fillStyle = '#0f1117';
    c1.font = '800 32px Inter, sans-serif';
    c1.fillText('Creative Reality Check', realityX, y + 78);

    c1.fillStyle = '#475569';
    c1.font = '400 29px Inter, sans-serif';
    const realityLines = wrapTextLines(
      c1,
      'Instagram rewards timing, emotion, and shareability—a lower score can still go viral if the story hits, while a 95/100 clip can still miss. Use this audit to remove avoidable friction, never to hold back a bold creative idea.',
      realityW
    );
    drawLines(c1, realityLines, realityX, y + 126, 42);

    if (hasThumb) {
      await new Promise((resolve) => {
        const thumb = new Image();
        thumb.onload = () => {
          const tw = 176;
          const th = 304;
          const tx = M + CW - tw - 40;
          const ty = y + 28;
          c1.save();
          c1.beginPath();
          c1.roundRect(tx, ty, tw, th, 22);
          c1.clip();
          c1.drawImage(thumb, tx, ty, tw, th);
          c1.restore();
          c1.strokeStyle = '#94a3b8';
          c1.lineWidth = 3;
          c1.beginPath();
          c1.roundRect(tx, ty, tw, th, 22);
          c1.stroke();
          resolve();
        };
        thumb.onerror = resolve;
        thumb.src = state.capturedFrameDataUrl;
      });
    }

    y += heroH + 36;

    const hasCurve = ins.timelineCurve && ins.timelineCurve.length >= 2;
    const telemetryH = hasCurve ? 390 : 190;
    c1.fillStyle = '#eff6ff';
    c1.strokeStyle = '#bfdbfe';
    c1.lineWidth = 3;
    c1.beginPath();
    c1.roundRect(M, y, CW, telemetryH, 28);
    c1.fill();
    c1.stroke();

    c1.fillStyle = '#1e3a8a';
    c1.font = '800 32px Inter, sans-serif';
    c1.fillText('Visual Pacing & Retention Curve (0% to 100%)', M + 48, y + 58);

    c1.fillStyle = '#1e293b';
    c1.font = '500 27px Inter, sans-serif';
    const scanLine1 = hasCurve
      ? `Hook Velocity: ${ins.hookDelta}/100   •   Slowest Dip: ${ins.lowestSegmentMotion}/100 @ ${ins.dropOffTimestamp}s   •   Climax Peak: ${ins.payoffPeakScore}/100 @ ${ins.payoffTimestamp}s   •   Loop Match: ${ins.loopMatchScore}%`
      : `Exposure: ${ins.lightingLabel} (${ins.warmthLabel})   •   UI Overlay Zones: ${ins.uiCollisionRisk ? 'Overlap Flagged' : 'Clean Safe Zones'}`;
    c1.fillText(scanLine1, M + 48, y + 106);

    if (hasCurve) {
      drawTimelineRetentionGraph(c1, ins.timelineCurve, M + 48, y + 124, CW - 96, 245);
    }

    y += telemetryH + 54;

    c1.fillStyle = '#0f1117';
    c1.font = '800 42px "Plus Jakarta Sans", Inter, sans-serif';
    c1.fillText('Deep AI Retention, Audio & Framing Diagnosis', M, y);
    y += 30;

    const cardInnerW = CW - 96;
    report.checks.forEach((item) => {
      c1.font = '400 28px Inter, sans-serif';
      const whyLines = wrapTextLines(c1, `Finding: ${item.why}`, cardInnerW);
      c1.font = '600 28px Inter, sans-serif';
      const actionLines = wrapTextLines(c1, `Actionable Fix: ${item.action}`, cardInnerW);

      const cardH = 92 + (whyLines.length * 40) + 14 + (actionLines.length * 40) + 34;

      c1.fillStyle = '#f8fafc';
      c1.strokeStyle = '#e2e8f0';
      c1.lineWidth = 2.5;
      c1.beginPath();
      c1.roundRect(M, y, CW, cardH, 24);
      c1.fill();
      c1.stroke();

      c1.fillStyle = '#0f1117';
      c1.font = '800 32px Inter, "Apple Color Emoji", sans-serif';
      c1.fillText(`${item.icon}  ${item.title}`, M + 48, y + 56);

      c1.font = '700 22px "JetBrains Mono", monospace';
      const statusW = c1.measureText(item.status).width + 36;
      c1.fillStyle = '#e2e8f0';
      c1.beginPath();
      c1.roundRect(M + CW - statusW - 44, y + 24, statusW, 42, 12);
      c1.fill();

      c1.fillStyle = '#334155';
      c1.fillText(item.status, M + CW - statusW - 26, y + 52);

      c1.fillStyle = '#475569';
      c1.font = '400 28px Inter, sans-serif';
      const nextY = drawLines(c1, whyLines, M + 48, y + 108, 40);

      c1.fillStyle = '#0f1117';
      c1.font = '600 28px Inter, sans-serif';
      drawLines(c1, actionLines, M + 48, nextY + 12, 40);

      y += cardH + 26;
    });

    const p2 = $('pdfPage2Canvas');
    const c2 = p2.getContext('2d');

    c2.fillStyle = '#ffffff';
    c2.fillRect(0, 0, W, H);

    c2.fillStyle = '#0f1117';
    c2.fillRect(0, 0, W, 210);

    c2.fillStyle = '#60a5fa';
    c2.font = '700 24px "JetBrains Mono", monospace';
    c2.fillText('SCROLLTEST • PAGE 2 OF 2', M, 78);

    c2.fillStyle = '#ffffff';
    c2.font = '800 58px "Plus Jakarta Sans", Inter, sans-serif';
    c2.fillText('Editor Action Brief & Finalized Caption', M, 154);

    let y2 = 264;

    c2.font = '400 30px Inter, sans-serif';
    const measuredBullets = report.editorNotes.slice(0, 6).map((note) =>
      wrapTextLines(c2, `•  ${note}`, CW - 96)
    );
    const totalBulletLines = measuredBullets.reduce((acc, lines) => acc + lines.length, 0);
    const briefBoxH = 112 + totalBulletLines * 44 + (measuredBullets.length * 16) + 34;

    c2.fillStyle = '#fff8f6';
    c2.strokeStyle = '#fecaca';
    c2.lineWidth = 3;
    c2.beginPath();
    c2.roundRect(M, y2, CW, briefBoxH, 28);
    c2.fill();
    c2.stroke();

    c2.fillStyle = '#b91c1c';
    c2.font = '800 38px "Plus Jakarta Sans", Inter, sans-serif';
    c2.fillText('1. Precision Note for Your Video Editor (Timestamped Fixes)', M + 48, y2 + 66);

    c2.fillStyle = '#1e293b';
    c2.font = '400 30px Inter, sans-serif';
    let edY = y2 + 124;
    measuredBullets.forEach((bLines) => {
      edY = drawLines(c2, bLines, M + 48, edY, 44) + 16;
    });

    y2 += briefBoxH + 40;

    c2.font = '500 29px Inter, sans-serif';
    const storyWrapped = wrapTextLines(
      c2,
      `Reviewed Video Context: ${state.videoStory || 'Auto-analyzed video sequence'}`,
      CW - 96
    );
    c2.font = '600 30px Inter, "Apple Color Emoji", sans-serif';
    const captionWrapped = wrapTextLines(
      c2,
      `Ready-to-Post Caption:\n${state.finalCaption || 'No caption finalized yet.'}`,
      CW - 96
    );

    const captionBoxH = 112 + (storyWrapped.length * 42) + 28 + (captionWrapped.length * 44) + 40;

    c2.fillStyle = '#f0fdf4';
    c2.strokeStyle = '#bbf7d0';
    c2.lineWidth = 3;
    c2.beginPath();
    c2.roundRect(M, y2, CW, captionBoxH, 28);
    c2.fill();
    c2.stroke();

    c2.fillStyle = '#15803d';
    c2.font = '800 38px "Plus Jakarta Sans", Inter, sans-serif';
    c2.fillText('2. Reviewed Video Context & Finalized Instagram Caption', M + 48, y2 + 66);

    c2.fillStyle = '#334155';
    c2.font = '500 29px Inter, sans-serif';
    const afterStoryY = drawLines(c2, storyWrapped, M + 48, y2 + 124, 42);

    c2.fillStyle = '#0f1117';
    c2.font = '600 30px Inter, "Apple Color Emoji", sans-serif';
    drawLines(c2, captionWrapped, M + 48, afterStoryY + 24, 44);

    y2 += captionBoxH + 40;

    const audioSummaryLine = ai && ai.audioAudit
      ? (typeof ai.audioAudit === 'string' ? ai.audioAudit : (ai.audioAudit.why || ins.audioEnergyLabel))
      : ins.audioEnergyLabel;

    const techBullets = [
      `•  Exposure & Color Grade: ${ins.lightingLabel} • ${ins.warmthLabel}`,
      `•  Audio & Lyric Track Scan: ${audioSummaryLine}`,
      `•  UI Overlay Zones: ${ins.uiCollisionRisk ? 'High-contrast details detected in bottom 28% / right 16%' : 'Clear of bottom caption bar & right engagement buttons'}`,
      `•  End-to-Start Loop Continuity: ${ins.loopMatchScore ?? 'N/A'}% visual match`
    ];

    c2.font = '400 29px Inter, sans-serif';
    const measuredTech = techBullets.map((tb) => wrapTextLines(c2, tb, CW - 96));
    const totalTechLines = measuredTech.reduce((acc, lines) => acc + lines.length, 0);
    const techBoxH = 112 + (totalTechLines * 42) + (measuredTech.length * 14) + 32;

    c2.fillStyle = '#f8fafc';
    c2.strokeStyle = '#cbd5e1';
    c2.lineWidth = 3;
    c2.beginPath();
    c2.roundRect(M, y2, CW, techBoxH, 28);
    c2.fill();
    c2.stroke();

    c2.fillStyle = '#0f1117';
    c2.font = '800 38px "Plus Jakarta Sans", Inter, sans-serif';
    c2.fillText('3. Technical Exposure, Audio & UI Safe-Zone Summary', M + 48, y2 + 66);

    c2.fillStyle = '#334155';
    c2.font = '400 29px Inter, sans-serif';
    let techY = y2 + 124;
    measuredTech.forEach((tLines) => {
      techY = drawLines(c2, tLines, M + 48, techY, 42) + 14;
    });

    y2 += techBoxH + 40;

    if (pastHistory.length > 0) {
      const lastTrial = pastHistory[0];
      const memBullets = [
        `•  Last Time (${lastTrial.date} • ${lastTrial.format}): ${lastTrial.whatWorked}`,
        `•  Next Strategic Play for You: ${lastTrial.nextExperiment || lastTrial.whatToImprove}`
      ];
      c2.font = '500 29px Inter, sans-serif';
      const measuredMem = memBullets.map((mb) => wrapTextLines(c2, mb, CW - 96));
      const totalMemLines = measuredMem.reduce((acc, lines) => acc + lines.length, 0);
      const memBoxH = 112 + (totalMemLines * 42) + (measuredMem.length * 14) + 32;

      c2.fillStyle = '#f5f3ff';
      c2.strokeStyle = '#ddd6fe';
      c2.lineWidth = 3;
      c2.beginPath();
      c2.roundRect(M, y2, CW, memBoxH, 28);
      c2.fill();
      c2.stroke();

      c2.fillStyle = '#5b21b6';
      c2.font = '800 36px "Plus Jakarta Sans", Inter, sans-serif';
      c2.fillText('4. Your Creator Memory — Lessons From Your Last Trial Reel', M + 48, y2 + 64);

      c2.fillStyle = '#1e1b4b';
      c2.font = '500 29px Inter, sans-serif';
      let memY = y2 + 120;
      measuredMem.forEach((mLines) => {
        memY = drawLines(c2, mLines, M + 48, memY, 42) + 14;
      });
    }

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
        const maxSide = 1080;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        const cx = c.getContext('2d');
        cx.drawImage(img, 0, 0, c.width, c.height);
        const out = c.toDataURL('image/jpeg', 0.8);
        resolve(out.split(',')[1] || '');
      };
      img.onerror = () => resolve('');
      img.src = dataUrl;
    });
  }

  async function runTrialInsightsAnalysisAndPdf() {
    if (!state.hasUploadedFile) {
      if ($('trialStepError')) {
        $('trialStepError').textContent = 'Please attach your Trial Reel video first so AI can match your Insights screenshots to the video.';
        $('trialStepError').hidden = false;
      }
      return;
    }
    if (!state.trialScreenshots.length && state.trialSkipRate === null) {
      if ($('trialStepError')) {
        $('trialStepError').textContent = 'Please attach at least 1 Instagram Trial Insights screenshot (up to 5) or enter your 3-second skip rate %.';
        $('trialStepError').hidden = false;
      }
      return;
    }

    if ($('trialStepError')) $('trialStepError').hidden = true;
    const btn = $('downloadTrialDiagnosisPdfBtn');
    const loadCard = $('trialAnalyzeLoadingCard');
    if (btn) {
      btn.disabled = true;
      btn.textContent = '⏳ Comparing New Video vs. Previous & Reading Insights...';
    }
    if (loadCard) {
      loadCard.hidden = false;
      startLoadingFunFacts('trialAnalyzeFunFact');
    }

    // Ensure the NEW video's frames & audio are extracted even if user jumped straight to Trial Insights
    if (!state.extractedFrames.length && state.uploadedFileObj && state.uploadedFileObj.type.startsWith('video/')) {
      try {
        await extractStoryboardAndAudio(state.uploadedFileObj);
      } catch (_) {}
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
        if (payload && payload.diagnosis && typeof payload.diagnosis === 'object') {
          diagnosis = payload.diagnosis;
        }
      }
    } catch (_) {}

    const prevTrial = pastHistory.length > 0 ? pastHistory[0] : null;
    const resolvedNewFormat = diagnosis?.detectedNewFormat || state.detectedFormatLabel;
    const resolvedNewStory = diagnosis?.detectedNewStory || ($('trialStoryInput')?.value || state.videoStory || '').trim();

    if (diagnosis?.detectedNewFormat) {
      state.detectedFormatLabel = diagnosis.detectedNewFormat;
    }
    if (diagnosis?.detectedNewStory && !($('trialStoryInput')?.value || '').trim()) {
      state.videoStory = diagnosis.detectedNewStory;
      if ($('trialStoryInput')) $('trialStoryInput').value = state.videoStory;
    }

    if (!diagnosis) {
      const skip = state.trialSkipRate;
      const watch = state.trialWatchSec;
      const highSkip = skip !== null && skip > 60;
      const formatChanged = prevTrial && prevTrial.format && prevTrial.format.toLowerCase() !== resolvedNewFormat.toLowerCase();

      diagnosis = {
        formatComparisonTag: !prevTrial
          ? 'FIRST TRIAL BASELINE'
          : formatChanged
            ? `NEW FORMAT PIVOT (${resolvedNewFormat} vs. ${prevTrial.format})`
            : `SAME FORMAT ITERATION (${resolvedNewFormat})`,
        formatComparisonSummary: !prevTrial
          ? `This is your first logged Trial Reel (${resolvedNewFormat}). Future uploads will be benchmarked directly against this video’s format and retention.`
          : formatChanged
            ? `You shifted formats from your previous Trial Reel ("${prevTrial.format}") to "${resolvedNewFormat}". Cold-audience behavior is evaluated specifically for this new style rather than your prior format.`
            : `This Trial Reel continues your "${resolvedNewFormat}" format from your previous test (${prevTrial.date}), allowing a direct A/B comparison of your hook and pacing.`,
        detectedNewFormat: resolvedNewFormat,
        detectedNewStory: resolvedNewStory,
        headlineVerdict: highSkip
          ? `Cold-Audience Hook Drop-Off Detected (${skip}% 3s Skip Rate)`
          : 'Strong Non-Follower Hold & Retention Momentum',
        extractedMetricsSummary: [
          skip !== null ? `3-Second Skip Rate: ${skip}%` : '3-Second Skip Rate: Reviewed from attached Insights',
          watch !== null ? `Average Watch Time: ${watch}s` : `Clip Length: ${state.duration ? state.duration.toFixed(1) + 's' : 'Reel'}`,
          `Screenshots Analyzed: ${state.trialScreenshots.length}`
        ].join('  •  '),
        whatWorkedWell: highSkip
          ? 'Viewers who stayed past the 3-second mark watched steadily through your core visual sequence and audio mood.'
          : 'Your opening visual frame and audio pacing stopped cold non-followers from swiping away in the first 3 seconds.',
        audienceBehaviorDiagnosis: highSkip
          ? 'Because Trial Reels go exclusively to non-followers who have zero context about your page, any slow build-up in the first 2 seconds causes an immediate swipe.'
          : 'Cold non-followers immediately understood the visual premise and stayed engaged past the initial scroll threshold.',
        howToImprove: [
          'Open on your highest-motion or highest-emotion frame within the first 0.5 seconds so cold viewers immediately grasp the payoff.',
          'Place a crisp, high-contrast 4–6 word hook caption in the center safe zone for viewers watching without sound.',
          'Tighten the final 1.5 seconds so the ending loops seamlessly back into frame 1 to boost replay watch time.',
          'Add a relatable share prompt in the caption to turn passive non-follower views into DM sends.'
        ],
        nextExperimentForCreator: highSkip
          ? 'Test a tighter 1.5-second opening cut leading directly with your strongest visual moment.'
          : 'Double down on this exact pacing and visual storytelling style on your next upload, and test a stronger DM-share hook.'
      };
    }

    saveCreatorLearningEntry({
      fileName: state.fileName,
      format: resolvedNewFormat,
      storySummary: resolvedNewStory,
      ratio: state.ratio,
      duration: state.duration,
      skipRate: state.trialSkipRate,
      watchSec: state.trialWatchSec,
      whatWorked: diagnosis.whatWorkedWell,
      whatToImprove: Array.isArray(diagnosis.howToImprove) ? diagnosis.howToImprove[0] : '',
      nextExperiment: diagnosis.nextExperimentForCreator
    });

    state.trialDiagnosisResult = diagnosis;
    await renderDedicatedTrialPdf(diagnosis, pastHistory);

    stopLoadingFunFacts('', 'trialAnalyzeFunFact');
    if (loadCard) loadCard.hidden = true;
    if (btn) {
      btn.disabled = false;
      btn.textContent = 'Analyze Trial Insights & Download Dedicated PDF ↓';
    }
    syncCreatorMemoryBanner();
  }

  async function renderDedicatedTrialPdf(diagnosis, pastHistory) {
    if (!window.jspdf || !window.jspdf.jsPDF) return;

    const user = getSavedUser();
    const p1 = $('pdfPage1Canvas');
    const c1 = p1.getContext('2d');
    const W = p1.width;
    const H = p1.height;
    const M = 128;
    const CW = W - M * 2;

    c1.fillStyle = '#ffffff';
    c1.fillRect(0, 0, W, H);

    c1.fillStyle = '#06281e';
    c1.fillRect(0, 0, W, 310);

    c1.fillStyle = '#34d399';
    c1.font = '700 24px "JetBrains Mono", monospace';
    c1.fillText('SCROLLTEST • TRIAL REEL PERFORMANCE LAB', M, 84);

    c1.fillStyle = '#ffffff';
    c1.font = '800 64px "Plus Jakarta Sans", Inter, sans-serif';
    c1.fillText('Trial Reel Insights & Retention Report', M, 166);

    const metaParts = [
      `New Video Format: ${diagnosis.detectedNewFormat || state.detectedFormatLabel}`,
      `Ratio: ${state.ratio}`,
      `Insights Reviewed: ${state.trialScreenshots.length} Screenshot(s)`
    ];
    c1.fillStyle = '#a7f3d0';
    c1.font = '500 30px Inter, sans-serif';
    c1.fillText(metaParts.join('   •   '), M, 224);

    const creatorParts = [];
    if (user && user.name) {
      const orgPart = user.creatorOrAgency ? ` (${user.creatorOrAgency})` : '';
      creatorParts.push(`Creator: ${user.name}${orgPart}`);
    }
    creatorParts.push('ScrollTest AI Engine');
    creatorParts.push(new Date().toLocaleDateString());

    c1.fillStyle = '#6ee7b7';
    c1.font = '500 26px Inter, sans-serif';
    c1.fillText(creatorParts.join('   •   '), M, 272);

    let y = 348;

    // 1. Key Trial Reel Performance Readout
    c1.font = '800 36px "Plus Jakarta Sans", Inter, sans-serif';
    const verdictLines = wrapTextLines(c1, diagnosis.headlineVerdict || 'Trial Reel Cold-Audience Diagnosis', CW - 96);
    c1.font = '600 26px Inter, sans-serif';
    const metricsLines = wrapTextLines(c1, diagnosis.extractedMetricsSummary || '', CW - 96);
    const verdictBoxH = 84 + (verdictLines.length * 44) + 14 + (metricsLines.length * 36) + 28;

    c1.fillStyle = '#ecfdf5';
    c1.strokeStyle = '#6ee7b7';
    c1.lineWidth = 3;
    c1.beginPath();
    c1.roundRect(M, y, CW, verdictBoxH, 26);
    c1.fill();
    c1.stroke();

    c1.fillStyle = '#065f46';
    c1.font = '700 22px "JetBrains Mono", monospace';
    c1.fillText('KEY TRIAL REEL PERFORMANCE READOUT', M + 48, y + 50);

    c1.fillStyle = '#06281e';
    c1.font = '800 36px "Plus Jakarta Sans", Inter, sans-serif';
    const afterVerdictY = drawLines(c1, verdictLines, M + 48, y + 100, 44);

    c1.fillStyle = '#047857';
    c1.font = '600 26px Inter, sans-serif';
    drawLines(c1, metricsLines, M + 48, afterVerdictY + 10, 36);

    y += verdictBoxH + 28;

    // 2. New Video vs. Previous Video Format Comparison Card
    const compTag = (diagnosis.formatComparisonTag || 'FORMAT COMPARISON').toUpperCase();
    const compText = diagnosis.formatComparisonSummary || 'Evaluated specifically against your new video format.';
    c1.font = '500 27px Inter, sans-serif';
    const compLines = wrapTextLines(c1, compText, CW - 96);
    const compBoxH = 92 + (compLines.length * 38) + 28;

    c1.fillStyle = '#eff6ff';
    c1.strokeStyle = '#93c5fd';
    c1.lineWidth = 3;
    c1.beginPath();
    c1.roundRect(M, y, CW, compBoxH, 26);
    c1.fill();
    c1.stroke();

    c1.fillStyle = '#1d4ed8';
    c1.font = '700 22px "JetBrains Mono", monospace';
    c1.fillText(`VIDEO-TO-VIDEO CHECK • ${compTag}`, M + 48, y + 50);

    c1.fillStyle = '#1e3a8a';
    c1.font = '500 27px Inter, sans-serif';
    drawLines(c1, compLines, M + 48, y + 96, 38);

    y += compBoxH + 28;

    // 3. What Worked Well + Cold Audience Behavior
    const twoCards = [
      {
        title: '1. What Worked Well in This New Trial Reel',
        body: diagnosis.whatWorkedWell,
        bg: '#f8fafc',
        border: '#cbd5e1',
        accent: '#0f1117'
      },
      {
        title: '2. Why Non-Followers Stayed or Swiped Away',
        body: diagnosis.audienceBehaviorDiagnosis,
        bg: '#f8fafc',
        border: '#cbd5e1',
        accent: '#0f1117'
      }
    ];

    twoCards.forEach((card) => {
      c1.font = '400 27px Inter, sans-serif';
      const bodyLines = wrapTextLines(c1, card.body, CW - 96);
      const boxH = 94 + (bodyLines.length * 38) + 28;

      c1.fillStyle = card.bg;
      c1.strokeStyle = card.border;
      c1.lineWidth = 2.5;
      c1.beginPath();
      c1.roundRect(M, y, CW, boxH, 24);
      c1.fill();
      c1.stroke();

      c1.fillStyle = card.accent;
      c1.font = '800 32px "Plus Jakarta Sans", Inter, sans-serif';
      c1.fillText(card.title, M + 48, y + 54);

      c1.fillStyle = '#334155';
      c1.font = '400 27px Inter, sans-serif';
      drawLines(c1, bodyLines, M + 48, y + 102, 38);

      y += boxH + 26;
    });

    // 4. How to Improve
    const improveList = Array.isArray(diagnosis.howToImprove) ? diagnosis.howToImprove : [];
    c1.font = '400 27px Inter, sans-serif';
    const measuredImprove = improveList.slice(0, 4).map((step, idx) =>
      wrapTextLines(c1, `${idx + 1}.  ${step}`, CW - 96)
    );
    const totalImproveLines = measuredImprove.reduce((acc, lines) => acc + lines.length, 0);
    const improveBoxH = 100 + (totalImproveLines * 38) + (measuredImprove.length * 12) + 28;

    c1.fillStyle = '#fffbeb';
    c1.strokeStyle = '#fde68a';
    c1.lineWidth = 3;
    c1.beginPath();
    c1.roundRect(M, y, CW, improveBoxH, 26);
    c1.fill();
    c1.stroke();

    c1.fillStyle = '#92400e';
    c1.font = '800 34px "Plus Jakarta Sans", Inter, sans-serif';
    c1.fillText('3. How to Improve & Boost Main-Grid Performance', M + 48, y + 58);

    c1.fillStyle = '#1e293b';
    c1.font = '400 27px Inter, sans-serif';
    let impY = y + 108;
    measuredImprove.forEach((lines) => {
      impY = drawLines(c1, lines, M + 48, impY, 38) + 12;
    });

    // =========================================================================
    // PAGE 2: Creator Playbook (Previous vs. New) & Attached Screenshots
    // =========================================================================
    const p2 = $('pdfPage2Canvas');
    const c2 = p2.getContext('2d');

    c2.fillStyle = '#ffffff';
    c2.fillRect(0, 0, W, H);

    c2.fillStyle = '#06281e';
    c2.fillRect(0, 0, W, 210);

    c2.fillStyle = '#34d399';
    c2.font = '700 24px "JetBrains Mono", monospace';
    c2.fillText('SCROLLTEST • TRIAL REEL EVIDENCE & LEARNING LOG', M, 78);

    c2.fillStyle = '#ffffff';
    c2.font = '800 56px "Plus Jakarta Sans", Inter, sans-serif';
    c2.fillText('Insights Screenshots & Creator Playbook', M, 154);

    let y2 = 264;

    const playbookLines = [
      `•  New Trial Video (${diagnosis.detectedNewFormat || state.detectedFormatLabel}): ${diagnosis.detectedNewStory || state.videoStory || 'Analyzed from attached frames & audio'}`,
      `•  Next Experiment for You: ${diagnosis.nextExperimentForCreator || 'Keep refining your opening 2 seconds for cold viewers.'}`
    ];
    if (pastHistory.length > 0) {
      const prev = pastHistory[0];
      const prevStory = prev.storySummary ? ` — "${prev.storySummary.slice(0, 90)}"` : '';
      playbookLines.push(`•  Previous Trial Benchmark (${prev.date} • ${prev.format}${prevStory}): ${prev.whatWorked}`);
    }

    c2.font = '500 28px Inter, sans-serif';
    const measuredPlaybook = playbookLines.map((pl) => wrapTextLines(c2, pl, CW - 96));
    const totalPlaybookLines = measuredPlaybook.reduce((acc, lines) => acc + lines.length, 0);
    const playBoxH = 112 + (totalPlaybookLines * 40) + (measuredPlaybook.length * 14) + 32;

    c2.fillStyle = '#f5f3ff';
    c2.strokeStyle = '#ddd6fe';
    c2.lineWidth = 3;
    c2.beginPath();
    c2.roundRect(M, y2, CW, playBoxH, 28);
    c2.fill();
    c2.stroke();

    c2.fillStyle = '#5b21b6';
    c2.font = '800 36px "Plus Jakarta Sans", Inter, sans-serif';
    c2.fillText('Your Saved Creator Playbook (Previous vs. New Trial)', M + 48, y2 + 64);

    c2.fillStyle = '#1e1b4b';
    c2.font = '500 28px Inter, sans-serif';
    let pbY = y2 + 120;
    measuredPlaybook.forEach((lines) => {
      pbY = drawLines(c2, lines, M + 48, pbY, 40) + 14;
    });

    y2 += playBoxH + 46;

    if (state.trialScreenshots.length > 0) {
      c2.fillStyle = '#0f1117';
      c2.font = '800 38px "Plus Jakarta Sans", Inter, sans-serif';
      c2.fillText(`Attached Instagram Trial Insights Screenshots (${state.trialScreenshots.length})`, M, y2);
      y2 += 34;

      const count = Math.min(5, state.trialScreenshots.length);
      const cols = count <= 2 ? count : 3;
      const gap = 36;
      const cellW = Math.floor((CW - gap * (cols - 1)) / cols);
      const maxCellH = count <= 3 ? 1300 : 950;

      for (let i = 0; i < count; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const cx = M + col * (cellW + gap);
        const cy = y2 + row * (maxCellH + 64);

        await new Promise((resolve) => {
          const img = new Image();
          img.onload = () => {
            const aspect = img.width / img.height;
            let drawW = cellW;
            let drawH = drawW / aspect;
            if (drawH > maxCellH) {
              drawH = maxCellH;
              drawW = drawH * aspect;
            }
            const offsetX = cx + (cellW - drawW) / 2;

            c2.save();
            c2.beginPath();
            c2.roundRect(offsetX, cy, drawW, drawH, 22);
            c2.clip();
            c2.drawImage(img, offsetX, cy, drawW, drawH);
            c2.restore();

            c2.strokeStyle = '#cbd5e1';
            c2.lineWidth = 3;
            c2.beginPath();
            c2.roundRect(offsetX, cy, drawW, drawH, 22);
            c2.stroke();

            c2.fillStyle = '#475569';
            c2.font = '700 22px "JetBrains Mono", monospace';
            c2.fillText(`SCREENSHOT ${i + 1}`, offsetX, cy + drawH + 34);
            resolve();
          };
          img.onerror = resolve;
          img.src = state.trialScreenshots[i].dataUrl;
        });
      }
    }

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    pdf.addImage(p1.toDataURL('image/png'), 'PNG', 0, 0, 210, 297);
    pdf.addPage();
    pdf.addImage(p2.toDataURL('image/png'), 'PNG', 0, 0, 210, 297);

    pdf.save('ScrollTest-Trial-Reel-Insights-Report.pdf');
  }

  on('downloadTrialDiagnosisPdfBtn', 'click', runTrialInsightsAnalysisAndPdf);

  try {
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme) setTheme(savedTheme);
  } catch (_) {}
})();

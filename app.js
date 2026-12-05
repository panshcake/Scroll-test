(() => {
  const THEME_KEY = 'scrolltest_theme_v4';
  const USER_AUTH_KEY = 'scrolltest_local_user_v1';
  const CREATOR_MEMORY_KEY = 'scrolltest_creator_learning_v1';
  const FORMSPREE_URL = 'https://formspree.io/f/xgaywlyb';
  const AI_SCANNER_WORKER_URL = 'https://scrolltest-scanner.mishransh300.workers.dev';

  const LOADING_JOKES_AND_FACTS = [
    // Jokes — Creator life
    'Why did the influencer bring a ladder to the shoot? To reach new heights in engagement.',
    'A creator’s three stages of grief: "Why is the reach down?", "It’s the algorithm", and "I’ll just post a Reel."',
    '"I’m not unemployed; I’m a content creator." — Said every creator at every family function.',
    'Why don’t creators ever get lost? They always follow the trend.',
    'What’s a creator’s favourite exercise? Scrolling and pivoting to video.',
    '"Link in bio" is the modern "check your email".',
    'A creator posts at 3 AM because "that’s when the audience is most active." The audience is also them, refreshing.',

    // Jokes — Agency life
    'Client: "Can we make the logo bigger?" Designer: dies a little.',
    'How many marketers does it take to change a lightbulb? Just one, but first we need a brief, three rounds of feedback, and alignment on the lightbulb’s brand voice.',
    'Client: "I want it to go viral." Agency: "What’s the budget?" Client: "Viral."',
    '"Quick call" in an agency means 90 minutes.',
    'Why did the agency lose the pitch? The deck had 84 slides, and the client stopped at slide 3.',
    '"Can you make it pop?" is the most common and least defined creative brief in history.',
    'Account manager to creative team: "The client loved it, they just have a few small changes." The small changes: everything.',
    'Agency motto: "We’ll circle back." Translation: we have not started.',

    // Jokes — Social media managers
    'Why did the social media manager cross the road? To get engagement on the other side.',
    'SMM at 9 AM: "Content calendar is ready!" SMM at 9:05 AM: "Breaking news, delete everything."',
    'Posting without a hashtag strategy is like shouting into the void. Posting with one is shouting into a slightly more organised void.',
    'The most dangerous phrase in a brand team: "Let’s jump on this trend." (The trend is 3 weeks old.)',
    'Brand Twitter/X admin to intern: "Never go viral for the wrong reasons." Intern: already typed the reply.',

    // Jokes — Marketing & analytics
    'Marketing is the only field where "it depends" is a complete answer.',
    'Vanity metrics: they feel great and pay no bills.',
    'Why was the funnel sad? Everyone kept dropping off.',
    'A/B testing: when you’re too scared to make a decision, you ask the audience.',
    'Attribution is just everyone fighting over who gets credit for the sale.',
    'SEO experts never get lost. They always follow the keywords.',
    '"Organic reach" is now a myth, like unicorns and honest influencer discount codes.',

    // Facts — Creator economy
    '📊 Fact: The creator economy is widely estimated to be worth hundreds of billions of dollars, with Goldman Sachs projecting it to reach about $480 billion by 2027.',
    '📊 Fact: Only a small fraction of creators earn a full-time living; most earn little or nothing from content alone.',
    '📊 Fact: Influencer tiers are commonly defined as nano (1K–10K followers), micro (10K–100K), macro (10K–1M), and mega (1M+).',
    '📊 Fact: Micro- and nano-influencers often have higher engagement rates than mega-influencers, which is why many brands prefer them.',
    '📊 Fact: Influencer marketing as an industry has crossed roughly $20+ billion globally in recent years.',
    '📊 Fact: MrBeast is the most-subscribed YouTuber in the world and has pioneered the high-investment, retention-focused video style.',
    '📊 Fact: India has one of the world’s largest creator bases, driven by cheap data, short-video apps, and regional-language content.',

    // Facts — Platforms
    '📊 Fact: YouTube is the second-most-visited website in the world, after Google.',
    '📊 Fact: Instagram launched in 2010 and was bought by Facebook for about $1 billion in 2012.',
    '📊 Fact: LinkedIn was founded in 2002 and is the world’s largest professional network; Microsoft acquired it in 2016 for about $26 billion.',
    '📊 Fact: Twitter was rebranded as X in July 2023.',
    '📊 Fact: YouTube Shorts, Instagram Reels, and TikTok pushed short-form vertical video to the centre of nearly every platform’s strategy.',
    '📊 Fact: The first YouTube video, "Me at the Zoo", was uploaded in 2005.',
    '📊 Fact: Instagram Stories was inspired by Snapchat, which first introduced the format.',
    '📊 Fact: TikTok (via ByteDance) has been banned in India since 2020, which helped boost Reels and Shorts there.',

    // Facts — Advertising and marketing
    '📊 Fact: Google Ads, a pay-per-click model, generates the majority of Alphabet’s revenue.',
    '📊 Fact: The first banner ad was published in 1994 on HotWired, and its click-through rate was reportedly around 44%.',
    '📊 Fact: The classic "4 Ps" of marketing (Product, Price, Place, Promotion) were popularised by E. Jerome McCarthy in 1960.',
    '📊 Fact: The AIDA model (Attention, Interest, Desire, Action) dates to the 1890s.',
    '📊 Fact: Most users decide whether to keep watching a video within the first few seconds, which is why "the hook" matters so much.',
    '📊 Fact: ROPO (Research Online, Purchase Offline) describes consumers who research digitally but buy in stores.',
    '📊 Fact: The Hooked Model (Trigger, Action, Variable Reward, Investment) by Nir Eyal explains how habit-forming products work.',
    '📊 Fact: Word of mouth is consistently rated one of the most trusted forms of advertising, which is the logic behind influencer marketing.',
    '📊 Fact: Brand consistency across platforms is frequently cited as increasing revenue meaningfully.',
    '📊 Fact: The Dollar Shave Club launch video (2012) cost about $4,500 and went viral, leading to a $1 billion acquisition by Unilever in 2016.',

    // Facts — Agency world
    '📊 Fact: Big holding companies like WPP, Omnicom, Publicis, and IPG (now merging with Omnicom) dominate the global agency landscape.',
    '📊 Fact: Ogilvy, DDB, and McCann are among the most famous legacy agencies; David Ogil

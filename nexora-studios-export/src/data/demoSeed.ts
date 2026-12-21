import {
  AgencyService,
  BlogPost,
  CompanyContent,
  CustomerReview,
  FaqItem,
  MembershipConfig,
  PortfolioProject,
  PricingPackage,
  TeamMember,
} from '../types';
import { AGENCY_NAME, AGENCY_TAGLINE, WHATSAPP_DISPLAY } from '../config/constants';

export const DEFAULT_PRICING_PACKAGES: PricingPackage[] = [
  {
    id: 'pkg-starter-2d',
    name: 'Starter 2D Prototype',
    tierTag: 'Concept & Vertical Slice',
    priceLabel: '$1,499',
    numericPrice: 1499,
    currency: 'USD',
    billingCycle: 'one-time',
    timeline: '2–3 Weeks',
    description:
      'Ideal for founders validating a core 2D game idea with a playable vertical slice ready for investor demos and early playtests.',
    features: [
      '1 playable core gameplay loop & test level',
      'Custom 2D character & environment blockout',
      'Responsive keyboard, mouse, or touch controls',
      'Basic HUD, score & menu interface',
      'Single target platform (WebGL or PC)',
      'Direct WhatsApp progress check-ins',
    ],
  },
  {
    id: 'pkg-indie-2d',
    name: 'Indie 2D Full Game',
    tierTag: 'Complete 2D Production',
    priceLabel: '$4,999',
    numericPrice: 4999,
    currency: 'USD',
    billingCycle: 'starting at',
    timeline: '5–8 Weeks',
    description:
      'End-to-end 2D platformer, roguelike, strategy, or arcade title crafted with bespoke sprites, smooth animations, and commercial polish.',
    features: [
      'Up to 10 hand-crafted levels & progression',
      'Custom 2D art direction & skeletal/frame animations',
      'Polished UI/UX menus, audio hooks & save system',
      'PC or Mobile build (iOS / Android ready)',
      'Structured QA playtesting & bug fixing',
      'Full source code & commercial asset handoff',
    ],
  },
  {
    id: 'pkg-3d-studio',
    name: '3D Action & Mobile Studio',
    tierTag: 'Most Popular',
    priceLabel: '$12,999',
    numericPrice: 12999,
    currency: 'USD',
    billingCycle: 'starting at',
    timeline: '8–14 Weeks',
    popular: true,
    description:
      'Our flagship custom 3D development package—delivering PBR worlds, rigged characters, dynamic combat/mechanics, and 60fps optimization.',
    features: [
      'Custom 3D character modelling, rigging & animations',
      'Modular 3D environments with dynamic lighting & VFX',
      'Smooth camera, combat or vehicle controller systems',
      'Cross-platform PC & Mobile optimization (60+ FPS)',
      'Custom futuristic HUD & accessibility controls',
      'Dedicated producer updates via WhatsApp',
    ],
  },
  {
    id: 'pkg-multiplayer-pro',
    name: 'Multiplayer & WebGL Pro',
    tierTag: 'Connected Online Worlds',
    priceLabel: '$24,999',
    numericPrice: 24999,
    currency: 'USD',
    billingCycle: 'starting at',
    timeline: '12–18 Weeks',
    description:
      'Engineered for real-time PvP, co-op lobbies, and instant-play 3D browser titles built with authoritative netcode and anti-cheat logic.',
    features: [
      'Authoritative multiplayer netcode & lag compensation',
      'Room lobbies, matchmaking & reconnect resilience',
      'Cross-platform PC, WebGL & Mobile architecture',
      'Leaderboards, cloud saves & progression backend',
      'Stress testing, profiling & regression QA suites',
      'Store submission support & post-launch patch window',
    ],
  },
  {
    id: 'pkg-enterprise',
    name: 'AAA-Grade Custom Enterprise',
    tierTag: 'Dedicated Full-Cycle Squad',
    priceLabel: '$49,999+',
    numericPrice: 49999,
    currency: 'USD',
    billingCycle: 'custom quote',
    timeline: '4–9+ Months',
    description:
      'Bespoke multi-platform games and branded interactive worlds delivered by a dedicated squad of architects, 3D artists, animators, and QA leads.',
    features: [
      'Dedicated Lead Architect, Art Director & Producer',
      'High-fidelity 3D assets, custom GLSL shaders & cutscenes',
      'Full cross-platform launch (PC, Mobile, Web, Console-ready)',
      'Live-ops telemetry, DLC pipeline & security audits',
      'Weekly playable milestone builds & review calls',
      'Priority 24/7 WhatsApp executive support line',
    ],
  },
];

export const DEFAULT_COMPANY_CONTENT: CompanyContent = {
  agencyName: AGENCY_NAME,
  tagline: AGENCY_TAGLINE,
  contactWhatsapp: WHATSAPP_DISPLAY,
  heroTitle: 'Bespoke 2D & 3D Worlds Crafted by Real Game Engineers.',
  heroSubtitle:
    'NEXORA STUDIOS turns ambitious game concepts into polished, ship-ready experiences across PC, Mobile, and Web. Human-crafted design, programming, animation, and QA—never automated templates.',
  introText:
    'NEXORA STUDIOS is a dedicated custom game development agency. Every mechanic, shader, character rig, UI screen, and multiplayer loop is architected and built personally by our multidisciplinary team of game designers, programmers, 2D/3D artists, animators, and QA specialists.',
  mission:
    'To empower founders, publishers, brands, and indie visionaries with tailor-made 2D and 3D games engineered for unforgettable gameplay, rock-solid performance, and commercial readiness.',
  vision:
    'To stand as a trusted global craft studio where imaginative concepts evolve into signature interactive worlds—built transparently from first WhatsApp consultation to final gold build.',
  philosophy:
    'We do not rely on generic AI game generators or cookie-cutter asset flips. Great games require deliberate game feel, responsive controls, cohesive art direction, clean code architecture, and rigorous human playtesting.',
  values: [
    {
      title: 'Human Craftsmanship First',
      description:
        'Every level, character animation, and gameplay system is authored by experienced specialists who care about frame pacing and player delight.',
    },
    {
      title: 'Radical Production Transparency',
      description:
        'Clients follow every milestone across our 10-stage studio pipeline—from initial quotation to playable builds and final QA sign-off.',
    },
    {
      title: 'Cross-Platform Engineering',
      description:
        'We architect modular codebases with clean input abstraction, memory profiling, and scalable networking from day one.',
    },
    {
      title: 'Security & IP Ownership',
      description:
        'Your source code, custom art assets, and builds are protected by strict access controls and clear commercial agreements.',
    },
  ],
  achievements: [
    'Full-cycle production pipeline covering Concept, Art, Engineering, Animation, Audio Integration, QA, and Store Submission',
    'Dedicated 10-stage client tracking portal with milestone sign-offs and downloadable build artifacts',
    'Specialized WebGL / Three.js, Unity, Unreal Engine, Godot, and custom TypeScript HTML5 engineering capabilities',
    'Direct WhatsApp studio communication with transparent fixed-tier & custom game packages',
  ],
  whyChooseUs: [
    {
      title: '100% Custom Human-Built Games',
      description:
        'Zero automated game-builder shortcuts. You collaborate directly with real designers, engineers, and animators.',
    },
    {
      title: 'End-to-End Studio Pipeline',
      description:
        'From game design documents and 3D rigging to multiplayer netcode and bug fixing—one cohesive team owns every layer.',
    },
    {
      title: 'Clear 5-Tier Package Pricing',
      description:
        'Start with a transparent 2D Prototype or scale up to Multiplayer & AAA-Grade Custom Enterprise builds.',
    },
    {
      title: 'Playable Previews & Direct WhatsApp Support',
      description:
        'Test interactive builds throughout development and reach our studio directly on WhatsApp anytime.',
    },
  ],
  stats: [
    { label: 'Studio Pipeline Stages', value: '10 Stages', isDemoMetric: false },
    { label: 'Core Service Disciplines', value: '14 Services', isDemoMetric: false },
    { label: 'Flexible Pricing Tiers', value: '5 Packages', isDemoMetric: false },
    { label: 'Target Build Stability', value: '60+ FPS', isDemoMetric: true },
  ],
  statsDisclaimer:
    'Studio capabilities reflect our active production pipeline. Items marked "Demo Metric" represent demonstration studio benchmarks until live client production counts are published by an administrator.',
  policies: {
    privacy: `NEXORA STUDIOS respects your privacy. Account details, consultation briefs, and uploaded reference files are used strictly to evaluate, quote, and deliver your custom game development project. We never sell client data or expose private project files. Direct studio communication takes place via WhatsApp (${WHATSAPP_DISPLAY}) and your private client portal. Payment processing is handled exclusively through PCI-compliant third-party providers; NEXORA STUDIOS never stores raw card details.`,
    terms: `All custom game development projects are governed by an individual Statement of Work (SOW), selected package or itemized quotation, and milestone payment schedule. Intellectual property transfer and source-code licensing terms are defined per signed project agreement.`,
    cancellation: `Custom game development project cancellations are governed by completed milestone work as outlined in your signed project quotation and agreement. Reach our studio directly on WhatsApp (${WHATSAPP_DISPLAY}) for any billing or scope changes.`,
  },
};

export const DEFAULT_MEMBERSHIP_CONFIG: MembershipConfig = {
  currency: 'USD',
  premiumMonthlyPrice: null,
  premiumYearlyPrice: null,
  pricingConfiguredByAdmin: false,
  pricingNote:
    'Choose from our 5 transparent custom game development packages or message us on WhatsApp for a tailored scope and milestone schedule.',
  freeBenefits: [
    'Client account creation & portfolio access',
    'Direct WhatsApp consultation requests',
    'Saved favourite projects & recently viewed history',
    'Standard support tickets',
  ],
  premiumBenefits: [
    'Dedicated Project Manager assignment',
    'Priority WhatsApp consultation & planning',
    'Weekly structured development progress reports',
    'Private project dashboards with build previews',
  ],
};

export const DEFAULT_SERVICES: AgencyService[] = [
  {
    id: 'svc-2d-game',
    slug: '2d-game-development',
    title: '2D Game Development',
    shortTag: 'Precision Mechanics & Art',
    description:
      'Hand-crafted 2D platformers, roguelikes, metroidvanias, strategy titles, and puzzle games with tight controls, custom physics, and expressive 2D spine/frame animation.',
    benefits: [
      'Responsive frame-accurate input handling',
      'Custom tilemaps, lighting, and particle FX',
      'Clean modular architecture for DLC & expansions',
    ],
    deliverables: ['Game Design Document', 'Custom 2D Art & Animations', 'Compiled Builds & Source Code'],
    iconName: 'Gamepad2',
    featured: true,
    order: 1,
  },
  {
    id: 'svc-3d-game',
    slug: '3d-game-development',
    title: '3D Game Development',
    shortTag: 'Immersive Worlds & Combat',
    description:
      'Full-scale 3D action, RPG, simulation, and adventure experiences featuring PBR materials, dynamic lighting, third/first-person controllers, and AI behaviour trees.',
    benefits: [
      'Optimized draw calls & LOD pipelines',
      'Custom shaders and atmospheric post-processing',
      'Scalable Unity, Unreal, or Three.js architecture',
    ],
    deliverables: ['Playable Vertical Slice', 'Full 3D Production Build', 'Optimization Report'],
    iconName: 'Box',
    featured: true,
    order: 2,
  },
  {
    id: 'svc-mobile-game',
    slug: 'mobile-game-development',
    title: 'Mobile Game Development',
    shortTag: 'iOS & Android Native Feel',
    description:
      'Touch-first mobile games engineered for thermal efficiency, crisp 60fps performance across diverse Android/iOS chipsets, haptic feedback, and store compliance.',
    benefits: [
      'Intuitive touch gestures & adaptive UI scaling',
      'Battery and memory footprint optimization',
      'App Store & Google Play release readiness',
    ],
    deliverables: ['iOS IPA & Android AAB Builds', 'Analytics Hooks', 'Store Asset Specs'],
    iconName: 'Smartphone',
    featured: true,
    order: 3,
  },
  {
    id: 'svc-pc-game',
    slug: 'pc-game-development',
    title: 'PC Game Development',
    shortTag: 'Steam & Desktop Ready',
    description:
      'High-fidelity Windows, macOS, and Linux games featuring customizable graphics presets, ultra-wide monitor support, controller remapping, and Steamworks integration.',
    benefits: [
      'Full keyboard/mouse & gamepad support',
      'Scalable graphics & frame-pacing settings',
      'Cloud saves, achievements & modding hooks',
    ],
    deliverables: ['Steam/Desktop Executables', 'Input Mapping System', 'Save/Load Architecture'],
    iconName: 'Monitor',
    featured: true,
    order: 4,
  },
  {
    id: 'svc-browser-games',
    slug: 'browser-games',
    title: 'Browser Games',
    shortTag: 'Instant WebGL & HTML5',
    description:
      'Zero-install browser games built with Three.js, WebGL, and HTML5 Canvas—optimized for rapid asset streaming, desktop & mobile browsers, and brand activations.',
    benefits: [
      'Instant play without downloads or installs',
      'Compressed textures & progressive asset loading',
      'Seamless website or portal embedding',
    ],
    deliverables: ['WebGL/HTML5 Production Bundle', 'CDN Asset Pipeline', 'Responsive Viewport Controls'],
    iconName: 'Globe',
    featured: true,
    order: 5,
  },
  {
    id: 'svc-multiplayer',
    slug: 'multiplayer-games',
    title: 'Multiplayer Games',
    shortTag: 'Low-Latency Netcode',
    description:
      'Real-time PvP, co-op, and lobby-based multiplayer systems with authoritative server validation, client-side prediction, matchmaking, and anti-cheat safeguards.',
    benefits: [
      'Lag compensation & state synchronization',
      'Room lobbies, friends, and matchmaking',
      'Server-authoritative security model',
    ],
    deliverables: ['Authoritative Netcode', 'Matchmaking Backend', 'Load-Test Benchmarks'],
    iconName: 'Users',
    featured: true,
    order: 6,
  },
  {
    id: 'svc-ui-ux',
    slug: 'game-ui-ux-design',
    title: 'Game UI/UX Design',
    shortTag: 'Diegetic & HUD Clarity',
    description:
      'Futuristic HUDs, inventory systems, skill trees, lobby flows, and controller-friendly menus designed for instant readability and atmospheric cohesion.',
    benefits: [
      'Reduced cognitive load during combat & menus',
      'Accessibility options (colorblind, scaling)',
      'Animated micro-interactions & sound cues',
    ],
    deliverables: ['Interactive Wireframes', 'UI Sprite/Vector Kit', 'Implemented HUD Prefabs'],
    iconName: 'Layout',
    order: 7,
  },
  {
    id: 'svc-character-modelling',
    slug: 'character-modelling',
    title: 'Character Modelling',
    shortTag: 'Game-Ready Topology',
    description:
      'Stylized and realistic 3D characters sculpted, retopologized, UV-unwrapped, and PBR-textured for real-time engines with clean deformation topology.',
    benefits: [
      'Clean quad topology ready for rigging',
      'Baked normal, roughness, and emissive maps',
      'LOD variants for consistent frame rates',
    ],
    deliverables: ['FBX/GLB Character Meshes', '4K/2K PBR Texture Sets', 'LOD Hierarchy'],
    iconName: 'UserCheck',
    order: 8,
  },
  {
    id: 'svc-3d-animation',
    slug: '3d-animation',
    title: '3D Animation',
    shortTag: 'Rigging & Motion Craft',
    description:
      'Custom skeletal rigs, facial blendshapes, combat combos, locomotion cycles, and cinematic cutscenes tuned for responsive gameplay state machines.',
    benefits: [
      'Snappy anticipation and follow-through',
      'Seamless blend-tree locomotion loops',
      'Root-motion and in-place export options',
    ],
    deliverables: ['Rigged Skeletons', 'Animation State Clips', 'Engine Integration Setup'],
    iconName: 'Sparkles',
    order: 9,
  },
  {
    id: 'svc-environment-design',
    slug: 'environment-design',
    title: 'Environment Design',
    shortTag: 'Worldbuilding & Lighting',
    description:
      'Atmospheric levels, modular architectural kits, terrain sculpting, skyboxes, and baked/real-time lighting designed to guide players naturally.',
    benefits: [
      'Modular kitbashing for rapid level iteration',
      'Strong visual landmarks & sightlines',
      'Occlusion culling & lightmap optimization',
    ],
    deliverables: ['Modular Environment Kits', 'Lit Playable Scenes', 'Prop & Material Library'],
    iconName: 'Mountain',
    order: 10,
  },
  {
    id: 'svc-testing',
    slug: 'game-testing',
    title: 'Game Testing',
    shortTag: 'Human QA & Telemetry',
    description:
      'Structured functional QA, compatibility matrix testing, progression balance checks, regression sweeps, and frame-time profiling before launch.',
    benefits: [
      'Detailed reproducible bug reports with video',
      'Edge-case save, network, and input testing',
      'Platform certification readiness checks',
    ],
    deliverables: ['QA Test Plans', 'Prioritized Defect Matrix', 'Performance Profiling Log'],
    iconName: 'ShieldCheck',
    order: 11,
  },
  {
    id: 'svc-bug-fixing',
    slug: 'bug-fixing',
    title: 'Bug Fixing',
    shortTag: 'Root-Cause Resolution',
    description:
      'Rescue and stabilization for existing Unity, Unreal, Godot, or WebGL codebases—resolving memory leaks, physics glitches, desyncs, and crash bugs.',
    benefits: [
      'Deep profiling of CPU/GPU bottlenecks',
      'Clean regression-safe patches',
      'Clear root-cause technical documentation',
    ],
    deliverables: ['Patched Source Commits', 'Memory & Frame Benchmarks', 'Release Verification'],
    iconName: 'Wrench',
    order: 12,
  },
  {
    id: 'svc-customisation',
    slug: 'game-customisation',
    title: 'Game Customisation',
    shortTag: 'New Modes, Skins & Systems',
    description:
      'Extend existing games with custom levels, seasonal events, weapon balancing, progression systems, localization, or branded interactive experiences.',
    benefits: [
      'Seamless integration with legacy codebases',
      'Modular content pipelines for live updates',
      'Zero disruption to live player saves',
    ],
    deliverables: ['Custom Feature Modules', 'Localization Ready Assets', 'Updated Production Build'],
    iconName: 'Sliders',
    order: 13,
  },
  {
    id: 'svc-cross-platform',
    slug: 'cross-platform-development',
    title: 'Cross-Platform Development',
    shortTag: 'One Core, Every Screen',
    description:
      'Unified game architectures targeting PC, Mobile, and Web simultaneously with cross-progression saves, adaptive rendering, and shared gameplay logic.',
    benefits: [
      'Single core codebase lowers maintenance cost',
      'Unified cross-save & account telemetry',
      'Platform-tailored UI & control schemes',
    ],
    deliverables: ['Multi-Target Build Pipeline', 'Cross-Save Sync Layer', 'Platform Certification Guide'],
    iconName: 'Layers',
    order: 14,
  },
];

export const DEFAULT_PORTFOLIO: PortfolioProject[] = [
  {
    id: 'proj-aether-vanguard',
    slug: 'aether-vanguard-3d',
    title: 'Aether Vanguard',
    tagline: 'Tactical 3D Sci-Fi Arena Skirmisher (Demonstration Project)',
    category: '3D Game',
    description:
      'A demonstration 3D sci-fi tactical arena prototype crafted to showcase NEXORA STUDIOS capabilities in hard-surface character modelling, PBR lighting, responsive third-person combat, and custom ability VFX.',
    isDemo: true,
    featured: true,
    published: true,
    coverGradient: 'from-amber-700 via-yellow-800 to-neutral-950',
    screenshots: [
      {
        title: 'Gilded Citadel Arena',
        caption: 'Modular gold-and-obsidian combat platform with volumetric glow and dynamic lighting.',
        gradient: 'from-amber-950 via-neutral-950 to-yellow-900',
      },
      {
        title: 'Vanguard Exo-Rig',
        caption: 'Articulated 3D hero rig with animated thrusters and energy shield.',
        gradient: 'from-yellow-900 via-stone-950 to-amber-900',
      },
      {
        title: 'Tactical HUD Overlay',
        caption: 'Minimal diegetic cooldown bars and target lock telemetry.',
        gradient: 'from-neutral-900 via-amber-950 to-stone-950',
      },
    ],
    playableDemoId: 'orbital-nexus',
    technologies: ['Three.js', 'Unity / C# Pipeline', 'Custom GLSL Shaders', 'Blender PBR'],
    platforms: ['PC (Windows / Mac)', 'Web Browser (WebGL)'],
    process: [
      'Vertical-slice combat whiteboxing & camera feel tuning',
      'Hard-surface character sculpting, retopology & skeletal rigging',
      'Custom metallic rim-light shader & arena modularity',
      'Frame-time profiling & 60fps browser WebGL optimization',
    ],
    challenges:
      'Maintaining crisp specular highlights and dynamic point lighting while keeping browser draw calls below 70 per frame.',
    completionDate: 'Demo Showcase Build — 2026',
    results:
      'Interactive 3D showcase build demonstrating studio art direction, camera responsiveness, and real-time WebGL performance.',
    createdAt: '2026-06-01T10:00:00.000Z',
  },
  {
    id: 'proj-neon-pulse',
    slug: 'neon-pulse-runner',
    title: 'Auric Pulse Runner',
    tagline: 'High-Speed 2D Cyber Arcade Prototype (Demonstration Project)',
    category: '2D Game',
    description:
      'A browser-playable 2D arcade runner demonstration engineered to highlight tight hitbox tuning, procedural obstacle pacing, golden particle trails, and instant HTML5 Canvas rendering.',
    isDemo: true,
    featured: true,
    published: true,
    coverGradient: 'from-yellow-600 via-amber-700 to-neutral-950',
    screenshots: [
      {
        title: 'Obsidian Skyline Layering',
        caption: 'Multi-layer parallax background with zero-GC particle pooling.',
        gradient: 'from-amber-950 via-neutral-950 to-yellow-950',
      },
      {
        title: 'Phase-Dash Mechanic',
        caption: 'Coyote-time jump buffering and phase-shift invulnerability frames.',
        gradient: 'from-stone-950 via-amber-950 to-yellow-900',
      },
    ],
    playableDemoId: 'neon-pulse',
    technologies: ['HTML5 Canvas', 'TypeScript', 'Custom 2D Physics', 'Object Pooling'],
    platforms: ['Web Browser (HTML5)', 'Mobile Touch & Desktop'],
    process: [
      'Input buffering & coyote-time feel prototyping',
      'Parallax grid rendering & golden bloom passes',
      'Difficulty ramp balancing & combo multiplier design',
    ],
    challenges:
      'Ensuring deterministic physics delta-steps across 60Hz, 120Hz, and 144Hz monitors without frame-skipping.',
    completionDate: 'Demo Showcase Build — 2026',
    results:
      'Playable directly inside our Interactive Showcase with live score tracking and responsive keyboard/touch controls.',
    createdAt: '2026-05-15T10:00:00.000Z',
  },
  {
    id: 'proj-chronos-rift',
    slug: 'chronos-rift-multiplayer',
    title: 'Chronos Rift: Squads',
    tagline: 'Co-Op Wave Survival Architecture (Demonstration Project)',
    category: 'Multiplayer',
    description:
      'A demonstration co-op multiplayer architecture blueprint illustrating authoritative lobby synchronization, client-side movement prediction, and modular hero ability scripting.',
    isDemo: true,
    featured: true,
    published: true,
    coverGradient: 'from-amber-600 via-stone-800 to-black',
    screenshots: [
      {
        title: 'Squad Lobby & Loadout',
        caption: 'Real-time ready state sync and role selection UI.',
        gradient: 'from-amber-950 via-neutral-900 to-stone-950',
      },
      {
        title: 'Wave Telemetry Director',
        caption: 'Dynamic AI spawn pacing scaled to party size and health.',
        gradient: 'from-yellow-950 via-neutral-950 to-black',
      },
    ],
    technologies: ['Authoritative Netcode', 'WebSockets / Photon', 'React HUD', 'State Prediction'],
    platforms: ['PC (Windows / Linux)', 'Cross-Platform'],
    process: [
      'Server-authoritative state snapshot & interpolation protocol',
      'Matchmaking room lifecycle & reconnect resilience',
      'Diegetic squad ping & tactical UI system',
    ],
    challenges:
      'Preventing rubber-banding during high enemy density waves under simulated 140ms packet latency.',
    completionDate: 'Demo Architecture — 2026',
    results:
      'Verified sub-50ms server tick handling and seamless late-join state recovery in controlled benchmark simulations.',
    createdAt: '2026-04-20T10:00:00.000Z',
  },
  {
    id: 'proj-verdant-hollow',
    slug: 'verdant-hollow-2d',
    title: 'Gilded Hollow',
    tagline: 'Hand-Painted 2D Metroidvania Concept (Demonstration Project)',
    category: '2D Game',
    description:
      'An atmospheric 2D action-exploration demonstration showcasing layered parallax caverns, dynamic 2D normal-mapped lighting, and fluid melee combo cancelling.',
    isDemo: true,
    featured: false,
    published: true,
    coverGradient: 'from-yellow-700 via-amber-900 to-black',
    screenshots: [
      {
        title: 'Golden Relic Sanctum',
        caption: '2D normal-mapped sprites reacting to player lantern light.',
        gradient: 'from-amber-950 via-stone-950 to-black',
      },
    ],
    technologies: ['Godot / Unity 2D', '2D Normal Maps', 'Spine Rigging', 'Custom Camera Rail'],
    platforms: ['PC', 'Console-Ready'],
    process: [
      'Tilemap autotiling & destructible secret wall architecture',
      'Frame-by-frame cape & weapon smear animations',
      'Boss phase state machine & audio cues',
    ],
    challenges: 'Blending hand-illustrated textures seamlessly with real-time 2D shadow casters.',
    completionDate: 'Demo Showcase Build — 2026',
    results: 'Demonstrates NEXORA STUDIOS 2D worldbuilding, lighting polish, and boss encounter scripting.',
    createdAt: '2026-03-18T10:00:00.000Z',
  },
  {
    id: 'proj-skyforge-mobile',
    slug: 'skyforge-tactics-mobile',
    title: 'Crownforge Tactics',
    tagline: 'Turn-Based Mobile Strategy Concept (Demonstration Project)',
    category: 'Mobile',
    description:
      'A touch-optimized hex-grid tactics demonstration built for one-handed portrait or landscape mobile play, featuring crisp readability and zero-clutter UI.',
    isDemo: true,
    featured: false,
    published: true,
    coverGradient: 'from-amber-500 via-amber-800 to-neutral-950',
    screenshots: [
      {
        title: 'Floating Hex Battlefield',
        caption: 'Tap-and-drag tactical path previews with elevation bonuses.',
        gradient: 'from-yellow-900 via-amber-950 to-black',
      },
    ],
    technologies: ['Unity Mobile URP', 'Hex-Grid Pathfinding', 'Adaptive UI', 'Addressables'],
    platforms: ['Mobile (iOS & Android)'],
    process: [
      'Thumb-zone ergonomics & tap target validation',
      'Instanced terrain hex rendering for low battery draw',
      'Async turn serialization & replay verification',
    ],
    challenges: 'Rendering elevation cliffs and unit silhouettes clearly on compact 6-inch mobile displays.',
    completionDate: 'Demo Showcase Build — 2026',
    results: 'Smooth 60fps performance target on mid-tier mobile GPUs with sub-80MB initial install footprint.',
    createdAt: '2026-02-28T10:00:00.000Z',
  },
  {
    id: 'proj-solaris-command',
    slug: 'solaris-command-browser',
    title: 'Solaris Command',
    tagline: '3D WebGL Fleet Strategy Showcase (Demonstration Project)',
    category: 'Browser',
    description:
      'A zero-download browser 3D fleet showcase running smoothly in WebGL, combining orbital camera controls, procedural starfields, and interactive unit inspection.',
    isDemo: true,
    featured: false,
    published: true,
    coverGradient: 'from-yellow-600 via-neutral-800 to-black',
    screenshots: [
      {
        title: 'Orbital Sector Map',
        caption: 'Interactive 3D fleet nodes with smooth camera focus transitions.',
        gradient: 'from-amber-900 via-neutral-950 to-black',
      },
    ],
    playableDemoId: 'orbital-nexus',
    technologies: ['React Three Fiber', 'Three.js', 'InstancedMesh', 'WebGL2'],
    platforms: ['Web Browser (Desktop & Tablet)'],
    process: [
      'Instanced fleet rendering & bloom pipeline',
      'Smooth orbit/zoom damping & raycast selection',
      'Zero-install progressive loading optimization',
    ],
    challenges: 'Keeping WebGL bundle size compact while maintaining dramatic sci-fi lighting.',
    completionDate: 'Demo Showcase Build — 2026',
    results: 'Loads in under 2 seconds on broadband connections with responsive 3D interaction.',
    createdAt: '2026-01-22T10:00:00.000Z',
  },
];

export const DEFAULT_TEAM: TeamMember[] = [
  {
    id: 'team-1',
    name: 'Arjun Menon',
    role: 'Studio Director & Lead Gameplay Architect',
    specialty: 'Systems Architecture, Combat Feel & Cross-Platform Engineering',
    bio: 'Representative leadership profile: oversees technical architecture, frame-rate budgets, and custom engine pipelines across PC, Mobile, and WebGL titles.',
    skills: ['C# / Unity', 'C++ / Unreal', 'TypeScript / Three.js', 'Netcode'],
    initials: 'AM',
    accentGradient: 'from-amber-500 to-yellow-600',
    isDemoProfile: true,
  },
  {
    id: 'team-2',
    name: 'Elena Vance',
    role: 'Principal 3D Character & Environment Artist',
    specialty: 'Hard-Surface Modelling, Stylized Worlds & PBR Lookdev',
    bio: 'Representative art profile: leads 3D asset pipelines, clean game-ready topology, modular environment kits, and atmospheric scene lighting.',
    skills: ['Blender', 'ZBrush', 'Substance Painter', 'GLSL Shaders'],
    initials: 'EV',
    accentGradient: 'from-yellow-600 to-amber-800',
    isDemoProfile: true,
  },
  {
    id: 'team-3',
    name: 'Marcus Chen',
    role: 'Senior Technical Animator & 2D Art Lead',
    specialty: 'Skeletal Rigging, Combat Locomotion & 2D Spine VFX',
    bio: 'Representative animation profile: builds expressive character rigs, blend-tree state machines, and frame-accurate 2D combat animations.',
    skills: ['Rigging & IK', 'Motion Blending', 'Spine 2D', 'VFX Particles'],
    initials: 'MC',
    accentGradient: 'from-amber-400 to-amber-700',
    isDemoProfile: true,
  },
  {
    id: 'team-4',
    name: 'Priya Nair',
    role: 'Lead Game UI/UX Designer',
    specialty: 'Diegetic HUDs, Accessibility & Menu Flows',
    bio: 'Representative UX profile: crafts intuitive HUDs, controller-first navigation, inventory ergonomics, and crisp visual hierarchies.',
    skills: ['Figma', 'HUD Systems', 'Accessibility UX', 'Motion UI'],
    initials: 'PN',
    accentGradient: 'from-yellow-500 to-stone-700',
    isDemoProfile: true,
  },
  {
    id: 'team-5',
    name: 'Devon Brooks',
    role: 'QA Lead & Release Engineer',
    specialty: 'Automated & Human Playtesting, Profiling & Store Compliance',
    bio: 'Representative QA profile: executes compatibility matrix testing, memory leak hunts, bug reproduction, and store submission verification.',
    skills: ['QA Automation', 'Frame Profiling', 'Regression Suites', 'Steam / Mobile Cert'],
    initials: 'DB',
    accentGradient: 'from-amber-500 to-neutral-700',
    isDemoProfile: true,
  },
  {
    id: 'team-6',
    name: 'Sofia Alvarez',
    role: 'Senior Producer & Client Success Lead',
    specialty: 'Milestone Planning, Quotations & Client Communication',
    bio: 'Representative production profile: guides clients through discovery consultations, itemized scopes, milestone reviews, and final build delivery.',
    skills: ['Agile Game Prod', 'GDD Scoping', 'Risk Management', 'Client Delivery'],
    initials: 'SA',
    accentGradient: 'from-yellow-400 to-amber-600',
    isDemoProfile: true,
  },
];

export const DEFAULT_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-demo-1',
    authorName: 'Demo Partner — Indie Studio Lead',
    authorRoleOrCompany: 'Demonstration Testimonial (Sample)',
    projectTitle: 'Aether Vanguard Vertical Slice',
    rating: 5,
    reviewText:
      'Sample testimonial illustrating our client experience format: NEXORA STUDIOS walked us through every stage from concept whiteboxing to 3D rig optimization, delivering playable milestone builds right on schedule.',
    status: 'approved',
    isDemo: true,
    attachments: [],
    createdAt: '2026-05-10T12:00:00.000Z',
  },
  {
    id: 'rev-demo-2',
    authorName: 'Demo Partner — Brand Interactive Producer',
    authorRoleOrCompany: 'Demonstration Testimonial (Sample)',
    projectTitle: 'Auric Pulse WebGL Campaign',
    rating: 5,
    reviewText:
      'Sample testimonial: Having real game engineers tune our browser game meant instant load times and crisp 60fps controls on both desktop and mobile devices.',
    status: 'approved',
    isDemo: true,
    attachments: [],
    createdAt: '2026-04-12T12:00:00.000Z',
  },
  {
    id: 'rev-demo-3',
    authorName: 'Demo Partner — Mobile Publisher',
    authorRoleOrCompany: 'Demonstration Testimonial (Sample)',
    projectTitle: 'Crownforge Tactics Prototype',
    rating: 5,
    reviewText:
      'Sample testimonial: Transparent package pricing, clear milestone sign-offs, and fast WhatsApp communication made collaborating with NEXORA STUDIOS effortless.',
    status: 'approved',
    isDemo: true,
    attachments: [],
    createdAt: '2026-03-04T12:00:00.000Z',
  },
];

export const DEFAULT_FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'General',
    question: 'Is NEXORA STUDIOS an AI game generator or a real development agency?',
    answer:
      'NEXORA STUDIOS is strictly a custom 2D and 3D game development agency staffed by human designers, programmers, artists, animators, and QA specialists. We never use automated game generators—we personally build your game to your exact vision.',
  },
  {
    id: 'faq-2',
    category: 'Consultation',
    question: 'How can I contact NEXORA STUDIOS to start my project?',
    answer: `Message us directly on WhatsApp (${WHATSAPP_DISPLAY}) or fill out our Consultation Centre form, which automatically prepares your full project brief for instant WhatsApp submission and logs a tracking ID.`,
  },
  {
    id: 'faq-3',
    category: 'Pricing',
    question: 'How do your 5 game development pricing packages work?',
    answer:
      'Choose from Starter 2D Prototype ($1,499), Indie 2D Full Game ($4,999), 3D Action & Mobile Studio ($12,999), Multiplayer & WebGL Pro ($24,999), or AAA-Grade Custom Enterprise ($49,999+). Every project receives an itemized milestone agreement tailored to your scope.',
  },
  {
    id: 'faq-4',
    category: 'Portfolio',
    question: 'Why are some games labeled "Demonstration Project"?',
    answer:
      'Initial showcase entries are realistic demonstration builds created to illustrate our engineering, 2D/3D art, and WebGL capabilities. As live agency projects are cleared for public display, administrators publish them directly through the Admin Dashboard.',
  },
  {
    id: 'faq-5',
    category: 'Ownership',
    question: 'Do clients own the source code and game assets?',
    answer:
      'Yes—upon milestone completion and final settlement under the signed project agreement, full commercial rights and deliverables (builds, source code, art assets) are transferred as specified in your contract.',
  },
  {
    id: 'faq-6',
    category: 'Technical',
    question: 'Which platforms and engines do you develop for?',
    answer:
      'We build for PC (Windows, macOS, Linux), Mobile (iOS, Android), and Web Browsers (Three.js / WebGL / HTML5), as well as cross-platform architectures using Unity, Unreal Engine, Godot, and custom TypeScript engines.',
  },
];

export const DEFAULT_BLOG_POSTS: BlogPost[] = [
  {
    id: 'blog-1',
    slug: 'why-human-game-feel-beats-automated-templates',
    title: 'Why Human-Crafted Game Feel Still Defines Memorable Games',
    excerpt:
      'Coyote time, input buffering, anticipation frames, and deliberate camera curves—why real studio engineering cannot be replaced by one-click generators.',
    content:
      'Players notice within three seconds whether a game feels responsive or stiff. At NEXORA STUDIOS, our engineers obsess over input buffering windows, hit-stop timing, animation cancel frames, and audio-visual feedback loops. Every project starts with a playable greybox focused purely on feel before final art polish begins.',
    category: 'Engineering',
    author: 'NEXORA STUDIOS Engineering (Demo Article)',
    publishedAt: '2026-06-05',
    readTime: '4 min read',
    isDemo: true,
  },
  {
    id: 'blog-2',
    slug: 'optimizing-threejs-webgl-games-for-60fps',
    title: 'Engineering 60fps 3D Browser Experiences with Three.js & R3F',
    excerpt:
      'How instanced meshes, compressed textures, and careful draw-call budgets unlock console-like smoothness right inside the browser.',
    content:
      'Browser-based 3D games remove download friction completely, but mobile GPUs and browser memory limits demand disciplined engineering. We combine instanced rendering, baked ambient lighting, and lazy asset streaming so players jump straight into gameplay in seconds.',
    category: '3D & WebGL',
    author: 'NEXORA STUDIOS Graphics Team (Demo Article)',
    publishedAt: '2026-05-19',
    readTime: '5 min read',
    isDemo: true,
  },
  {
    id: 'blog-3',
    slug: 'inside-our-10-stage-game-production-pipeline',
    title: 'Inside Our 10-Stage Custom Game Production Pipeline',
    excerpt:
      'From Enquiry Received to Final Review and Gold Build Delivery—how clients track every milestone transparently inside the NEXORA Portal.',
    content:
      'Custom game production succeeds when expectations, scope, and milestone deliverables stay crystal clear. Our 10-stage workflow ensures every client sees Requirements Discussion, Quotation, Design, Programming, Testing, and Final Review checkpoints with full file traceability.',
    category: 'Production',
    author: 'NEXORA STUDIOS Production (Demo Article)',
    publishedAt: '2026-04-27',
    readTime: '3 min read',
    isDemo: true,
  },
];

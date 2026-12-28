import {
  LevelConfig,
  LocalizedText,
  MiniGameDef,
  MiniGameId,
  MonumentId,
  NpcDef,
  PartRotation,
  QuestDef,
  ResourceBag,
  ResourceType,
  WorldResourceNodeDef,
} from '../types/game';

export const STARTER_RESOURCES: ResourceBag = {
  bricks: 20,
  timber: 16,
  clay: 12,
  stone: 14,
  coins: 180,
};

export const RESOURCE_TYPES: ResourceType[] = ['bricks', 'timber', 'clay', 'stone', 'coins'];

export const RESOURCE_META: Record<
  ResourceType,
  {
    label: LocalizedText;
    icon: string;
    color: string;
    priceCoins: number;
    sourceHint: LocalizedText;
  }
> = {
  bricks: {
    label: { en: 'Bricks', ne: 'इँटा' },
    icon: '🧱',
    color: '#d96b43',
    priceCoins: 8,
    sourceHint: {
      en: 'Collect stacks around Taumadhi & Durbar or play Brick Placement.',
      ne: 'तौमढी र दरबार वरपर संकलन गर्नुहोस् वा इँटा जडान खेल्नुहोस्।',
    },
  },
  timber: {
    label: { en: 'Timber', ne: 'काठ' },
    icon: '🪵',
    color: '#a87042',
    priceCoins: 10,
    sourceHint: {
      en: 'Gather Sal logs near Dattatreya or play Wood-Carving & Chariot.',
      ne: 'दत्तात्रेय वरपर काठ संकलन गर्नुहोस् वा काष्ठकला/रथ खेल्नुहोस्।',
    },
  },
  clay: {
    label: { en: 'Clay', ne: 'माटो' },
    icon: '🏺',
    color: '#c97a54',
    priceCoins: 8,
    sourceHint: {
      en: 'Collect near Pottery Square or play Pottery Shaping.',
      ne: 'कुमाले टोलमा संकलन गर्नुहोस् वा माटोको भाँडो बनाउनुहोस्।',
    },
  },
  stone: {
    label: { en: 'Stone', ne: 'ढुङ्गा' },
    icon: '🪨',
    color: '#a8a29c',
    priceCoins: 10,
    sourceHint: {
      en: 'Gather stone blocks near Dudhpati or play Artifact Discovery.',
      ne: 'दूधपाटी वरपर संकलन गर्नुहोस् वा सम्पदा खोज खेल्नुहोस्।',
    },
  },
  coins: {
    label: { en: 'Coins', ne: 'मुद्रा' },
    icon: '🪙',
    color: '#ffd166',
    priceCoins: 1,
    sourceHint: {
      en: 'Earned from quests, monuments, mini-games, and coin pouches.',
      ne: 'अभियान, सम्पदा पुनर्निर्माण र कार्यशालाबाट प्राप्त हुन्छ।',
    },
  },
};

/** Authentic material cost per monument part (modest so play stays flowing) */
export const PART_RESOURCE_COSTS: Record<string, Partial<ResourceBag>> = {
  // Level 1: Nyatapola Temple (9 modular pieces)
  nya_foundation: { stone: 2 },
  nya_plinth: { bricks: 3, stone: 1 },
  nya_stairs: { stone: 2 },
  nya_pillars: { timber: 3 },
  nya_sanctum: { bricks: 3, timber: 1 },
  nya_windows: { timber: 2 },
  nya_mid_roofs: { clay: 3, timber: 1 },
  nya_ornaments: { coins: 15 },
  nya_top_roof: { coins: 20, timber: 1 },

  // Level 2: Bhairavnath Temple
  bhai_plinth: { bricks: 4, stone: 3 },
  bhai_pillars: { timber: 4 },
  bhai_sanctum: { bricks: 4, timber: 3 },
  bhai_roof1: { clay: 4, timber: 3 },
  bhai_roof2: { clay: 4, timber: 3 },
  bhai_gajurs: { coins: 35, stone: 2 },

  // Level 3: 55-Window Palace
  pal_plinth: { stone: 4, bricks: 3 },
  pal_lower_walls: { bricks: 5, timber: 3 },
  pal_carved_trim: { timber: 4 },
  pal_balcony: { timber: 5, coins: 20 },
  pal_roof: { clay: 5, timber: 3 },
  pal_finials: { coins: 40, timber: 2 },

  // Level 4: Dattatreya Temple
  dat_plinth: { bricks: 4, stone: 3 },
  dat_pillar: { stone: 5, coins: 30 },
  dat_porch_pillars: { timber: 4 },
  dat_sanctum: { bricks: 4, timber: 4 },
  dat_roofs: { clay: 5, timber: 3 },
  dat_gajur: { coins: 45, timber: 2 },

  // Level 5: Golden Gate
  gg_base: { bricks: 5, stone: 3 },
  gg_arch: { coins: 45, timber: 3 },
  gg_relief_panels: { coins: 30, clay: 2 },
  gg_torana: { coins: 50, clay: 2 },
  gg_roof: { coins: 45, timber: 3 },
  gg_finial: { coins: 40, stone: 2 },

  // Level 6: Pottery Square
  pot_courtyard: { bricks: 5, clay: 4 },
  pot_pavilion: { timber: 5, bricks: 3 },
  pot_kiln: { clay: 6, bricks: 3 },
  pot_vessels: { clay: 6, coins: 20 },
  pot_wheel_glaze: { clay: 3, coins: 20 },
  pot_shrine_roof: { clay: 4, timber: 3 },
};

/** Deterministic starting misalignment for rotatable 3D reconstruction */
export const PART_INITIAL_ROTATIONS: Record<string, PartRotation> = {
  nya_foundation: 90,
  nya_plinth: 180,
  nya_stairs: 90,
  nya_pillars: 270,
  nya_sanctum: 180,
  nya_windows: 90,
  nya_mid_roofs: 90,
  nya_ornaments: 270,
  nya_top_roof: 180,

  bhai_plinth: 90,
  bhai_pillars: 270,
  bhai_sanctum: 180,
  bhai_roof1: 270,
  bhai_roof2: 90,
  bhai_gajurs: 180,

  pal_plinth: 180,
  pal_lower_walls: 90,
  pal_carved_trim: 270,
  pal_balcony: 90,
  pal_roof: 90,
  pal_finials: 180,

  dat_plinth: 90,
  dat_pillar: 270,
  dat_porch_pillars: 90,
  dat_sanctum: 180,
  dat_roofs: 90,
  dat_gajur: 270,

  gg_base: 90,
  gg_arch: 180,
  gg_relief_panels: 90,
  gg_torana: 270,
  gg_roof: 90,
  gg_finial: 180,

  pot_courtyard: 90,
  pot_pavilion: 180,
  pot_kiln: 270,
  pot_vessels: 90,
  pot_wheel_glaze: 270,
  pot_shrine_roof: 180,
};

/** 6 Guardian Progression Levels */
export const LEVEL_CONFIGS: LevelConfig[] = [
  {
    level: 1,
    xpRequired: 0,
    title: { en: 'Apprentice Guardian', ne: 'प्रशिक्षु संरक्षक' },
    unlocksMonumentId: 'nyatapola',
    unlocksMiniGameId: 'bricklaying',
    unlockSummary: {
      en: 'Taumadhi Square, Nyatapola Temple & Timed Brick Placement',
      ne: 'तौमढी चोक, न्यातपोल मन्दिर र इँटा जडान कार्यशाला',
    },
    reward: {},
  },
  {
    level: 2,
    xpRequired: 220,
    title: { en: 'Taumadhi Mason', ne: 'तौमढी डकर्मी' },
    unlocksMonumentId: 'bhairavnath',
    unlocksMiniGameId: 'chariot',
    unlockSummary: {
      en: 'Bhairavnath Temple & Traditional Biska Chariot Assembly',
      ne: 'भैरवनाथ मन्दिर र बिस्का जात्रा रथ निर्माण',
    },
    reward: { bricks: 6, timber: 6, coins: 60 },
  },
  {
    level: 3,
    xpRequired: 500,
    title: { en: 'Royal Woodcarver', ne: 'शाही काष्ठशिल्पी' },
    unlocksMonumentId: 'palace55',
    unlocksMiniGameId: 'woodcarving',
    unlockSummary: {
      en: '55-Window Palace & Newari Wood-Carving Pattern Matching',
      ne: 'पचपन्न झ्याले दरबार र काष्ठकला नमूना मिलान',
    },
    reward: { timber: 8, stone: 4, coins: 80 },
  },
  {
    level: 4,
    xpRequired: 850,
    title: { en: 'Heritage Seeker', ne: 'सम्पदा अन्वेषक' },
    unlocksMonumentId: 'dattatreya',
    unlocksMiniGameId: 'artifacts',
    unlockSummary: {
      en: 'Dattatreya Square & Hidden Artifact Discovery',
      ne: 'दत्तात्रेय चोक र लुकेका सम्पदा खोज',
    },
    reward: { stone: 8, clay: 6, coins: 100 },
  },
  {
    level: 5,
    xpRequired: 1250,
    title: { en: 'Golden Artisan', ne: 'स्वर्ण शिल्पकार' },
    unlocksMonumentId: 'golden_gate',
    unlocksMiniGameId: 'arch_puzzle',
    unlockSummary: {
      en: 'Golden Gate (Lu Dhwakha) & Rotatable Architectural Puzzle',
      ne: 'सुनको ढोका (लुँ ध्वखा) र घुमाउने वास्तुकला पजल',
    },
    reward: { bricks: 8, timber: 8, coins: 130 },
  },
  {
    level: 6,
    xpRequired: 1700,
    title: { en: 'Grand Guardian of Bhaktapur', ne: 'भक्तपुरका महासंरक्षक' },
    unlocksMonumentId: 'pottery_square',
    unlocksMiniGameId: 'pottery',
    unlockSummary: {
      en: 'Pottery Square (Talako) & Pottery Shaping & Painting',
      ne: 'कुमाले टोल (तालाको) र माटोको भाँडो कला',
    },
    reward: { clay: 10, bricks: 8, coins: 180 },
  },
];

export const MONUMENT_XP_REWARDS: Record<MonumentId, { xp: number; coins: number }> = {
  nyatapola: { xp: 160, coins: 80 },
  bhairavnath: { xp: 200, coins: 100 },
  palace55: { xp: 230, coins: 120 },
  dattatreya: { xp: 250, coins: 130 },
  golden_gate: { xp: 280, coins: 150 },
  pottery_square: { xp: 320, coins: 180 },
};

/** 6 Interactive 3D NPCs placed in Bhaktapur */
export const WORLD_NPCS: NpcDef[] = [
  {
    id: 'shilpakar',
    name: { en: 'Master Shilpakar', ne: 'गुरु शिल्पकार' },
    role: { en: 'Chief Heritage Mentor', ne: 'मुख्य सम्पदा गुरु' },
    avatarEmoji: '👴',
    portraitUrl: './sprites/elder_portrait.jpg',
    worldPos: [-6.8, 0, -2.2],
    rotationY: 0.45,
    outfitColor: '#8f2d1b',
    sashColor: '#e5b352',
    hatColor: '#2d231d',
    linkedMiniGame: 'bricklaying',
    greeting: {
      en: 'Welcome, young Guardian. Bhaktapur needs your hands and heart to shine again.',
      ne: 'स्वागत छ, युवा संरक्षक। भक्तपुरलाई फेरि चम्काउन तिम्रो सीप र निष्ठा चाहिन्छ।',
    },
    storyLines: {
      en: [
        'Start at Taumadhi Square by restoring Nyatapola Temple from the foundation upward.',
        'Gather bricks, timber, clay, and stone scattered around the squares, or earn them in artisan workshops.',
        'Rotate each architectural part with Q/E until it clicks into sacred alignment!',
      ],
      ne: [
        'तौमढी चोकको न्यातपोल मन्दिरको जगबाट पुनर्निर्माण सुरु गर।',
        'चोकहरूमा रहेका इँटा, काठ, माटो र ढुङ्गा संकलन गर वा कार्यशालाबाट कमाऊ।',
        'प्रत्येक भागलाई Q/E थिचेर सही दिशामा घुमाई जडान गर!',
      ],
    },
  },
  {
    id: 'kanchha',
    name: { en: 'Kanchha Mason', ne: 'कान्छा डकर्मी' },
    role: { en: 'Biska Chariot Engineer', ne: 'बिस्का रथ शिल्पी' },
    avatarEmoji: '🧑‍🔧',
    worldPos: [6.5, 0, 2.2],
    rotationY: -0.5,
    outfitColor: '#c95532',
    sashColor: '#f2eadc',
    hatColor: '#3b2c22',
    linkedMiniGame: 'chariot',
    greeting: {
      en: 'Every Biska Jatra, we raise the mighty wooden chariot of Bhairav right here in Taumadhi!',
      ne: 'प्रत्येक बिस्का जात्रामा हामी यही तौमढीमा भैरवको विशाल काठको रथ बनाउँछौँ!',
    },
    storyLines: {
      en: [
        'Help me assemble the heavy timber wheels, axles, deck, and tiered canopy.',
        'Good joinery holds the chariot steady as thousands pull it through the streets.',
      ],
      ne: [
        'मलाई काठका ठूला पाङ्ग्रा, धुरी, मञ्च र छाना जोड्न सहयोग गर।',
        'मजबुत जोर्नीले नै हजारौँले तान्ने रथलाई अडिग राख्छ।',
      ],
    },
  },
  {
    id: 'sita',
    name: { en: 'Sita Kasthakar', ne: 'सीता काष्ठकार' },
    role: { en: 'Master Woodcarver', ne: 'प्रमुख काष्ठ कलाकार' },
    avatarEmoji: '👩‍🎨',
    worldPos: [-22.0, 0, -3.5],
    rotationY: 0.7,
    outfitColor: '#8c2640',
    sashColor: '#ffd166',
    hatColor: '#2d231d',
    linkedMiniGame: 'woodcarving',
    greeting: {
      en: 'The 55 windows of the royal palace are joined without a single iron nail.',
      ne: 'पचपन्न झ्याले दरबारका झ्यालहरू एउटै किला नठोकी जोडिएका छन्।',
    },
    storyLines: {
      en: [
        'Learn the sacred lotus, peacock, and endless knot patterns carved into Sal wood.',
        'Practice pattern matching in my workshop to earn fine timber for restoration.',
      ],
      ne: [
        'सालको काठमा कुँदिने कमल, मयूर र अनन्त गाँठोका बुट्टा सिक।',
        'मेरो कार्यशालामा नमूना मिलान खेलेर पुनर्निर्माणको लागि काठ कमाऊ।',
      ],
    },
  },
  {
    id: 'haribhakta',
    name: { en: 'Pandit Haribhakta', ne: 'पण्डित हरिभक्त' },
    role: { en: 'Heritage Archivist', ne: 'इतिहास तथा सम्पदा संरक्षक' },
    avatarEmoji: '🧙',
    worldPos: [25.8, 0, 2.0],
    rotationY: -1.1,
    outfitColor: '#e8d8bd',
    sashColor: '#b84a2d',
    hatColor: '#d9a441',
    linkedMiniGame: 'artifacts',
    greeting: {
      en: 'Dattatreya Square is the oldest heart of Bhaktapur. Ancient relics still sleep beneath its dust.',
      ne: 'दत्तात्रेय चोक भक्तपुरको सबैभन्दा प्राचीन मुटु हो। यहाँ अझै अमूल्य अवशेषहरू लुकेका छन्।',
    },
    storyLines: {
      en: [
        'Take the brass lantern into the excavation courtyard and sweep carefully to reveal Malla artifacts.',
        'Each relic tells a story of the artisans and kings who built our valley.',
      ],
      ne: [
        'लालटिन लिएर उत्खनन चोकमा जाऊ र मल्लकालीन सम्पदाहरू सावधानीपूर्वक खोज।',
        'हरेक अवशेषले हाम्रा पुर्खाको कला र इतिहास सुनाउँछ।',
      ],
    },
  },
  {
    id: 'ratna',
    name: { en: 'Ratna Tamrakar', ne: 'रत्न ताम्राकार' },
    role: { en: 'Goldsmith & Material Merchant', ne: 'स्वर्णकार तथा सामग्री व्यापारी' },
    avatarEmoji: '🪙',
    worldPos: [-14.5, 0, -3.2],
    rotationY: 0.2,
    outfitColor: '#2b5f8f',
    sashColor: '#ffd166',
    hatColor: '#1f1a17',
    linkedMiniGame: 'arch_puzzle',
    isMerchant: true,
    greeting: {
      en: 'Trade Malla coins for quality Dachi Appa bricks, Sal timber, black clay, or ashlar stone!',
      ne: 'मल्ल मुद्राले उत्कृष्ट दची अप्पा इँटा, सालको काठ, कालो माटो वा ढुङ्गा साट्नुहोस्!',
    },
    storyLines: {
      en: [
        'The Golden Gate (Lu Dhwakha) shines because every hammered copper plate locks in harmony.',
        'Try my Facade Rotation Puzzle to sharpen your eye for sacred symmetry.',
      ],
      ne: [
        'सुनको ढोका चम्किनुको रहस्य प्रत्येक तामाको पाताको सही सन्तुलन हो।',
        'सन्तुलनको परख गर्न मेरो वास्तुकला पजल प्रयास गर।',
      ],
    },
  },
  {
    id: 'prajapati',
    name: { en: 'Aju Prajapati', ne: 'अजु प्रजापति' },
    role: { en: 'Master Potter of Talako', ne: 'तालाकोका प्रमुख कुमाले' },
    avatarEmoji: '🏺',
    worldPos: [-10.2, 0, 15.8],
    rotationY: -0.9,
    outfitColor: '#b55b2c',
    sashColor: '#efe0be',
    hatColor: '#2b2420',
    linkedMiniGame: 'pottery',
    greeting: {
      en: 'Feel the black clay of the valley spin beneath your hands at Pottery Square!',
      ne: 'कुमाले टोलमा उपत्यकाको कालो माटोलाई चक्कामा घुमाएर कलात्मक रूप देऊ!',
    },
    storyLines: {
      en: [
        'Shape the clay vessel to match the traditional silhouette, then paint festive Newari bands.',
        'Our kilns fire thousands of pala lamps and juju dhau curd bowls every season.',
      ],
      ne: [
        'परम्परागत आकार मिलाएर माटोको भाँडो बनाऊ र नेवारी बुट्टाले रङ्गाऊ।',
        'हाम्रा भट्टीमा हरेक मौसममा हजारौँ पाला र जुजु धौ कताराहरू पाक्छन्।',
      ],
    },
  },
];

/** 6 Main Story Quests + 6 Side Missions */
export const QUEST_DEFS: QuestDef[] = [
  // Main Story Quests (Levels 1–6)
  {
    id: 'main_1_nyatapola',
    category: 'main',
    unlockLevel: 1,
    title: { en: 'Awaken Nyatapola', ne: 'न्यातपोलको जागरण' },
    description: {
      en: 'Restore the five-tiered Nyatapola Temple in Taumadhi Square.',
      ne: 'तौमढी चोकको पाँच तले न्यातपोल मन्दिर पुनर्निर्माण गर्नुहोस्।',
    },
    giverNpcId: 'shilpakar',
    objectiveType: 'restore_monument',
    targetId: 'nyatapola',
    goal: 1,
    xpReward: 100,
    resourceReward: { bricks: 6, stone: 4, coins: 60 },
  },
  {
    id: 'main_2_bhairavnath',
    category: 'main',
    unlockLevel: 2,
    title: { en: 'Pride of Taumadhi', ne: 'तौमढीको गौरव' },
    description: {
      en: 'Rebuild Bhairavnath Temple beside Nyatapola.',
      ne: 'न्यातपोल नजिकको भैरवनाथ मन्दिर पुनर्निर्माण गर्नुहोस्।',
    },
    giverNpcId: 'kanchha',
    objectiveType: 'restore_monument',
    targetId: 'bhairavnath',
    goal: 1,
    xpReward: 120,
    resourceReward: { timber: 6, clay: 5, coins: 75 },
  },
  {
    id: 'main_3_palace55',
    category: 'main',
    unlockLevel: 3,
    title: { en: 'Royal Woodcraft', ne: 'शाही काष्ठकला' },
    description: {
      en: 'Restore the 55-Window Palace in Durbar Square.',
      ne: 'दरबार क्षेत्रको पचपन्न झ्याले दरबार पुनर्निर्माण गर्नुहोस्।',
    },
    giverNpcId: 'sita',
    objectiveType: 'restore_monument',
    targetId: 'palace55',
    goal: 1,
    xpReward: 140,
    resourceReward: { timber: 6, stone: 5, coins: 90 },
  },
  {
    id: 'main_4_dattatreya',
    category: 'main',
    unlockLevel: 4,
    title: { en: 'Ancient Eastern Shrine', ne: 'प्राचीन पूर्वी मन्दिर' },
    description: {
      en: 'Rebuild Dattatreya Temple and its golden Garuda pillar.',
      ne: 'दत्तात्रेय मन्दिर र सुनौलो गरुड स्तम्भ पुनर्निर्माण गर्नुहोस्।',
    },
    giverNpcId: 'haribhakta',
    objectiveType: 'restore_monument',
    targetId: 'dattatreya',
    goal: 1,
    xpReward: 160,
    resourceReward: { stone: 6, coins: 110 },
  },
  {
    id: 'main_5_goldengate',
    category: 'main',
    unlockLevel: 5,
    title: { en: 'Gild the Golden Gate', ne: 'सुनको ढोकाको शोभा' },
    description: {
      en: 'Restore Lu Dhwakha (the Golden Gate) of Taleju.',
      ne: 'तलेजुको सुनको ढोका (लुँ ध्वखा) पुनर्निर्माण गर्नुहोस्।',
    },
    giverNpcId: 'ratna',
    objectiveType: 'restore_monument',
    targetId: 'golden_gate',
    goal: 1,
    xpReward: 180,
    resourceReward: { clay: 6, bricks: 6, coins: 130 },
  },
  {
    id: 'main_6_pottery',
    category: 'main',
    unlockLevel: 6,
    title: { en: 'Heart of Living Craft', ne: 'जीवन्त कलाको मुटु' },
    description: {
      en: 'Restore Pottery Square (Talako) to complete Bhaktapur.',
      ne: 'कुमाले टोल (तालाको) पुनर्निर्माण गरी भक्तपुर पूरा गर्नुहोस्।',
    },
    giverNpcId: 'prajapati',
    objectiveType: 'restore_monument',
    targetId: 'pottery_square',
    goal: 1,
    xpReward: 220,
    resourceReward: { coins: 200 },
  },

  // Side Missions
  {
    id: 'side_gather_materials',
    category: 'side',
    unlockLevel: 1,
    title: { en: 'Supplies for the Square', ne: 'चोकका लागि सामग्री' },
    description: {
      en: 'Collect 3 resource bundles while exploring Bhaktapur.',
      ne: 'भक्तपुर घुम्दै ३ वटा सामग्री संकलन गर्नुहोस्।',
    },
    giverNpcId: 'shilpakar',
    objectiveType: 'collect_resource',
    goal: 3,
    xpReward: 70,
    resourceReward: { bricks: 5, coins: 40 },
  },
  {
    id: 'side_brick_blitz',
    category: 'side',
    unlockLevel: 1,
    title: { en: 'Brick Kiln Order', ne: 'इँटा भट्टीको अर्डर' },
    description: {
      en: 'Complete the Timed Brick Placement workshop.',
      ne: 'समयबद्ध इँटा जडान कार्यशाला पूरा गर्नुहोस्।',
    },
    giverNpcId: 'shilpakar',
    objectiveType: 'play_minigame',
    targetId: 'bricklaying',
    goal: 1,
    xpReward: 85,
    resourceReward: { bricks: 8, coins: 45 },
  },
  {
    id: 'side_chariot_ready',
    category: 'side',
    unlockLevel: 2,
    title: { en: 'Chariot Readiness', ne: 'रथ जात्रा तयारी' },
    description: {
      en: 'Assemble the traditional Bhairav Chariot with Kanchha.',
      ne: 'कान्छासँग भैरवको परम्परागत रथ निर्माण गर्नुहोस्।',
    },
    giverNpcId: 'kanchha',
    objectiveType: 'play_minigame',
    targetId: 'chariot',
    goal: 1,
    xpReward: 95,
    resourceReward: { timber: 7, coins: 55 },
  },
  {
    id: 'side_sacred_lattice',
    category: 'side',
    unlockLevel: 3,
    title: { en: 'Sacred Wood Lattice', ne: 'पवित्र काष्ठ बुट्टा' },
    description: {
      en: 'Finish Sita’s Wood-Carving Pattern Matching workshop.',
      ne: 'सीताको काष्ठकला नमूना मिलान कार्यशाला पूरा गर्नुहोस्।',
    },
    giverNpcId: 'sita',
    objectiveType: 'play_minigame',
    targetId: 'woodcarving',
    goal: 1,
    xpReward: 100,
    resourceReward: { timber: 8, coins: 60 },
  },
  {
    id: 'side_malla_relics',
    category: 'side',
    unlockLevel: 4,
    title: { en: 'Lost Malla Relics', ne: 'हराएका मल्ल अवशेष' },
    description: {
      en: 'Discover hidden artifacts in Pandit Haribhakta’s excavation.',
      ne: 'पण्डित हरिभक्तको उत्खननमा लुकेका सम्पदा खोज्नुहोस्।',
    },
    giverNpcId: 'haribhakta',
    objectiveType: 'play_minigame',
    targetId: 'artifacts',
    goal: 1,
    xpReward: 110,
    resourceReward: { stone: 7, coins: 70 },
  },
  {
    id: 'side_night_lanterns',
    category: 'side',
    unlockLevel: 1,
    title: { en: 'Evening Lantern Walk', ne: 'साँझको दीप यात्रा' },
    description: {
      en: 'Switch Bhaktapur to Night mode to watch the lanterns glow.',
      ne: 'लालटिनको उज्यालो हेर्न भक्तपुरलाई रातिको दृश्यमा बदल्नुहोस्।',
    },
    giverNpcId: 'ratna',
    objectiveType: 'experience_night',
    goal: 1,
    xpReward: 60,
    resourceReward: { coins: 50 },
  },
];

/** 24 Collectible 3D Resource Nodes scattered across expanded Wards 1–8 */
export const WORLD_RESOURCE_NODES: WorldResourceNodeDef[] = [
  // Bricks
  { id: 'res_brick_1', resource: 'bricks', amount: 4, pos: [-8.5, 0, 3.2], ward: 'ward5' },
  { id: 'res_brick_2', resource: 'bricks', amount: 4, pos: [11.5, 0, 4.5], ward: 'ward5' },
  { id: 'res_brick_3', resource: 'bricks', amount: 4, pos: [-29.0, 0, -3.8], ward: 'ward3' },
  { id: 'res_brick_4', resource: 'bricks', amount: 4, pos: [19.5, 0, 7.2], ward: 'ward6' },
  { id: 'res_brick_5', resource: 'bricks', amount: 4, pos: [-35.0, 0, -18.0], ward: 'ward2' },

  // Timber
  { id: 'res_timber_1', resource: 'timber', amount: 3, pos: [-12.0, 0, -13.5], ward: 'ward3' },
  { id: 'res_timber_2', resource: 'timber', amount: 3, pos: [17.5, 0, -11.5], ward: 'ward6' },
  { id: 'res_timber_3', resource: 'timber', amount: 3, pos: [35.5, 0, 4.5], ward: 'ward7' },
  { id: 'res_timber_4', resource: 'timber', amount: 3, pos: [-33.0, 0, -14.5], ward: 'ward2' },
  { id: 'res_timber_5', resource: 'timber', amount: 3, pos: [6.0, 0, 18.0], ward: 'ward5' },

  // Clay
  { id: 'res_clay_1', resource: 'clay', amount: 4, pos: [-20.5, 0, 16.5], ward: 'ward4' },
  { id: 'res_clay_2', resource: 'clay', amount: 4, pos: [-7.5, 0, 19.2], ward: 'ward4' },
  { id: 'res_clay_3', resource: 'clay', amount: 4, pos: [40.5, 0, 10.5], ward: 'ward8' },
  { id: 'res_clay_4', resource: 'clay', amount: 4, pos: [-28.0, 0, 18.5], ward: 'ward4' },

  // Stone
  { id: 'res_stone_1', resource: 'stone', amount: 3, pos: [-33.5, 0, 9.5], ward: 'ward1' },
  { id: 'res_stone_2', resource: 'stone', amount: 3, pos: [2.5, 0, -16.5], ward: 'ward5' },
  { id: 'res_stone_3', resource: 'stone', amount: 3, pos: [29.5, 0, 8.2], ward: 'ward7' },
  { id: 'res_stone_4', resource: 'stone', amount: 3, pos: [-45.5, 0, -2.5], ward: 'ward1' },

  // Coins
  { id: 'res_coin_1', resource: 'coins', amount: 25, pos: [-2.0, 0, 8.8], ward: 'ward5' },
  { id: 'res_coin_2', resource: 'coins', amount: 25, pos: [-23.5, 0, 6.2], ward: 'ward3' },
  { id: 'res_coin_3', resource: 'coins', amount: 30, pos: [33.0, 0, -11.5], ward: 'ward7' },
  { id: 'res_coin_4', resource: 'coins', amount: 25, pos: [-38.0, 0, -4.5], ward: 'ward1' },
  { id: 'res_coin_5', resource: 'coins', amount: 30, pos: [42.0, 0, -5.5], ward: 'ward8' },
  { id: 'res_coin_6', resource: 'coins', amount: 25, pos: [16.5, 0, 16.5], ward: 'ward6' },
];

/** 6 Artisan Workshop Mini-Games */
export const MINIGAME_DEFS: MiniGameDef[] = [
  {
    id: 'bricklaying',
    title: { en: 'Timed Brick Placement', ne: 'समयबद्ध इँटा जडान' },
    subtitle: {
      en: 'Build a traditional Dachi Appa wall before the timer runs out.',
      ne: 'समय सकिनुअघि परम्परागत दची अप्पा पर्खाल तयार पार्नुहोस्।',
    },
    icon: '🧱',
    unlockLevel: 1,
    primaryReward: 'bricks',
    linkedNpcId: 'shilpakar',
    accentColor: '#c95532',
  },
  {
    id: 'chariot',
    title: { en: 'Biska Chariot Assembly', ne: 'बिस्का रथ निर्माण' },
    subtitle: {
      en: 'Assemble the towering wooden chariot of Bhairav bottom-up.',
      ne: 'भैरवको विशाल काठको रथलाई तलबाट माथि क्रमैसँग जोड्नुहोस्।',
    },
    icon: '🛞',
    unlockLevel: 2,
    primaryReward: 'timber',
    linkedNpcId: 'kanchha',
    accentColor: '#a86b32',
  },
  {
    id: 'woodcarving',
    title: { en: 'Newari Wood-Carving Match', ne: 'काष्ठकला बुट्टा मिलान' },
    subtitle: {
      en: 'Pair carved Sal-wood lattice motifs inspired by the 55-Window Palace.',
      ne: 'पचपन्न झ्याले दरबारबाट प्रेरित काठका बुट्टा जोडी मिलाउनुहोस्।',
    },
    icon: '🪵',
    unlockLevel: 3,
    primaryReward: 'timber',
    linkedNpcId: 'sita',
    accentColor: '#7a4424',
  },
  {
    id: 'artifacts',
    title: { en: 'Hidden Artifact Discovery', ne: 'लुकेका सम्पदा खोज' },
    subtitle: {
      en: 'Sweep the courtyard with your lantern to uncover Malla-era relics.',
      ne: 'लालटिनको उज्यालोले चोकमा लुकेका मल्लकालीन अवशेष खोज्नुहोस्।',
    },
    icon: '🔎',
    unlockLevel: 4,
    primaryReward: 'stone',
    linkedNpcId: 'haribhakta',
    accentColor: '#8c7d68',
  },
  {
    id: 'arch_puzzle',
    title: { en: 'Architectural Facade Puzzle', ne: 'वास्तुकला पजल' },
    subtitle: {
      en: 'Rotate & align carved tiles to restore sacred Newari symmetry.',
      ne: 'कुँदिएका पाताहरूलाई घुमाएर पवित्र नेवारी सन्तुलन फर्काउनुहोस्।',
    },
    icon: '🏛️',
    unlockLevel: 5,
    primaryReward: 'coins',
    linkedNpcId: 'ratna',
    accentColor: '#d4a14a',
  },
  {
    id: 'pottery',
    title: { en: 'Pottery Shaping & Painting', ne: 'माटोको भाँडो र चित्रकला' },
    subtitle: {
      en: 'Sculpt clay on the wheel and paint festive Talako bands.',
      ne: 'चक्कामा माटोको भाँडो बनाई तालाको बुट्टाले रङ्गाउनुहोस्।',
    },
    icon: '🎨',
    unlockLevel: 6,
    primaryReward: 'clay',
    linkedNpcId: 'prajapati',
    accentColor: '#c96f43',
  },
];

export const MONUMENT_WORLD_COORDS: Record<MonumentId, [number, number, number]> = {
  nyatapola: [-2.5, 0, -9.5],
  bhairavnath: [10.5, 0, -4.5],
  palace55: [-27.5, 0, -12.5],
  golden_gate: [-16.5, 0, -9.2],
  dattatreya: [30.5, 0, -4.5],
  pottery_square: [-15.0, 0, 17.5],
};

export function computeLevelFromXp(xp: number): number {
  let level = 1;
  for (const cfg of LEVEL_CONFIGS) {
    if (xp >= cfg.xpRequired) {
      level = cfg.level;
    }
  }
  return level;
}

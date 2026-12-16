/**
 * Centralized editable configuration for the Bengali Romantic Surprise experience.
 * Every visible Bengali label, personal letter line, particle count, animation timing,
 * traditional Bengaliana colour palette, and reference asset path lives here.
 */

const BASE_URL = import.meta.env.BASE_URL;
export interface ExperiencePalette {
  deepMaroon: string;
  maroonRich: string;
  maroonSoft: string;
  antiqueCream: string;
  oldPaperBeige: string;
  mutedRosePink: string;
  lotusPink: string;
  lotusDeep: string;
  warmBrown: string;
  inkSepia: string;
  inkSepiaSoft: string;
  subduedGold: string;
  goldGlow: string;
  leafGreen: string;
  leafGreenDark: string;
  /** Compatibility aliases */
  warmIvory: string;
  cream: string;
  parchmentBg: string;
  parchmentMid: string;
  parchmentEdge: string;
  mutedLavender: string;
  blushPink: string;
  blushDeep: string;
}

export interface ParticleSettings {
  beeCount: number;
  butterflyCount: number;
  petalCount: number;
  sparkleCount: number;
  welcomePetalCount: number;
  finalPetalCount: number;
  /** Multiplier applied on mobile / narrow screens (< 768px) to keep 60 FPS */
  mobileScaleFactor: number;
}

export interface AnimationSpeedSettings {
  /** Spring stiffness for the 3D card covers */
  cardSpringStiffness: number;
  /** Spring damping for the 3D card covers */
  cardSpringDamping: number;
  /** Duration (seconds) of the ~5-second flower boy pop-up rise & settle */
  popUpDuration: number;
  /** Duration (seconds) of the shoulder bag opening & folded letter emergence */
  bagDuration: number;
  /** Duration (seconds) of the controlled 3D envelope unfolding sequence */
  letterUnfoldDuration: number;
  /** Smooth interpolation factor (0.05 - 0.3) for parchment scrolling */
  scrollSmoothing: number;
}

export interface ExperienceAssets {
  /** Image 02: Dark maroon lotus floral background for Welcome Screen */
  welcomeBackground: string;
  /** Image 04: Maroon & pink lotus + mandala card cover artwork */
  cardCoverTexture: string;
  /** Derived transparent cutout extracted from Video 01 (flower boy + lotus bouquet + bag) */
  flowerBoyCutout: string;
  /** Image 06: Antique parchment paper texture with lower-left lotuses */
  parchmentTexture: string;
  /** Derived seamless antique paper continuation derived from Image 06 */
  parchmentExtensionTexture: string;
  /** Image 05: Final Bengali painting artwork ("থেকে যেতে কারণ লাগে না..") */
  finalArtwork: string;
  /** Left decorative vintage parchment panel (lantern top-left, pink lotus bottom-right) */
  leftParchmentPanel: string;
  /** Right decorative vintage parchment panel (lantern top-right, pink lotus bottom-left) */
  rightParchmentPanel: string;
  /** Left panel image on the final video page */
  finalLeftPanel: string;
  /** Right panel image on the final video page */
  finalRightPanel: string;
  /** Final gift video displayed when the last gift is opened */
  finalVideo: string;
  /** Optional override for welcome ornament */
  welcomeIllustration?: string;
}

export interface ExperienceConfig {
  pageTitle: string;
  loadingStageText: string;
  loadingCardText: string;
  welcomeCrest: string;
  welcomeHeading: string;
  welcomeSubheading: string;
  invitationButtonText: string;
  cardHint: string;
  cardOpenProgressHint: string;
  leftCoverOpenLabel: string;
  leftCoverCloseLabel: string;
  rightCoverOpenLabel: string;
  rightCoverCloseLabel: string;
  coverRightTitle: string;
  coverRightSubtitle: string;
  coverLeftSubtitle: string;
  bagHint: string;
  envelopeFrontTitle: string;
  envelopeFrontSubtitle: string;
  envelopePullLabel: string;
  envelopeOpeningHint: string;
  scrollHint: string;
  scrollProgressAria: string;
  finishReadingButtonText: string;
  finalArtworkCaption: string;
  replayButtonText: string;
  /** Exact verbatim Bengali letter paragraphs, preserved character-for-character */
  bengaliLetter: {
    salutation: string;
    paragraphs: string[];
    closingWord: string;
    signature: string;
  };
  particles: ParticleSettings;
  animationSpeed: AnimationSpeedSettings;
  palette: ExperiencePalette;
  assets: ExperienceAssets;
}

export const EXPERIENCE_CONFIG: ExperienceConfig = {
  pageTitle: 'আমার পাগলীইইই-র জন্য আমার মনের ছোট্ট ঘর ❤️',
  loadingStageText: 'তোর পাগলের হাতে গড়া স্বপ্নটা সাজানো হচ্ছে...',
  loadingCardText: 'তোর জন্য লুকিয়ে রাখা ভালোবাসাটা খোলা হচ্ছে...',

  // Scene 1: Bengali Welcome Screen (uses Image 02)
  welcomeCrest: 'শুধু আমার পাগলীর জন্য...',
  welcomeHeading: 'আমার পাগলীর জন্য হাতে গড়া এক টুকরো ভালোবাসা 💗',
  welcomeSubheading: 'ধীরে ধীরে খোলো ভেতরে তোর জন্য অনেকটা ভালোবাসা জমিয়ে রেখেছি',
  invitationButtonText: 'খুলতে ট্যাপ করো ✨',

  // Scene 2-4: 3D Greeting Card & Flower Boy Pop-up & Shoulder Bag
  cardHint: 'দুটো দিক ধরে আস্তে টানো, ভেতরে কিছু আছে',
  cardOpenProgressHint: 'আর একটু টানো, প্রায় হয়ে গেছে',
  leftCoverOpenLabel: 'বাম দিকটা খোলো',
  leftCoverCloseLabel: 'বাম দিকটা বন্ধ করো',
  rightCoverOpenLabel: 'ডান দিকটা খোলো',
  rightCoverCloseLabel: 'ডান দিকটা বন্ধ করো',
  coverRightTitle: 'শুধু আমার পাগলীর জন্য',
  coverRightSubtitle: 'তোর জন্য আমার ছোট্ট চেষ্টা',
  coverLeftSubtitle: 'সবটুকু ভালোবাসা দিয়ে',
  bagHint: 'ব্যাগের ভেতরে আরও কিছু লুকিয়ে আছে, দেখ',

  // Scene 5: Controlled Envelope Unfolding (Video 03 mechanics)
  envelopeFrontTitle: 'তোর জন্য একটি ছোট্ট চিঠি',
  envelopeFrontSubtitle: 'ভালোবাসায় মোড়া',
  envelopePullLabel: 'টেনে খোল ↓',


  // Scene 6: Vintage Parchment Letter (uses Image 06)
  scrollHint: 'পড়তে চিঠির ওপর স্ক্রল করো ↓',
  scrollProgressAria: 'চিঠির স্ক্রল অগ্রগতি',
  finishReadingButtonText:  'one last thing 🌸 ',

  // Scene 7: Final Artwork (uses Image 05)
  finalArtworkCaption: 'চিরদিন তোরই পাগল ❤️',
  replayButtonText: 'আবার শুরু থেকে দেখ',

  // EXACT BENGALI LETTER — PRESERVED VERBATIM
  bengaliLetter: {
    salutation: 'প্রিয় লক্ষ্মী আমার ❤️',
    paragraphs: [
      'নিজের একটু খেয়াল রাখতে হবেতো...',
      'না দিন দিন এমন overthinking করে করে শরীর টা আরো খারাপ করবি বলতো...',
      'তুই জানিস তো তোর বুকে মাঝে মধ্যেই কেমন ব্যাথা করে আবার শীত, গ্ৰীষ্ম, বর্ষা তো তোর সর্দি-কাষি লেগেই রয়েছে, তবে কেন এমন করিস বলতে পারিস কী পাগলী...',
      'লক্ষ্মী টি আমার, একটু এই overthinking টা কম করিস কেমন পাগলী and নিজেকে যদি কষ্ট দিয়েছিস দেখবি কথায় বলবো না আর... অভিমান করে বসে থাকবো।।',
      'হয়তো তোকে এটা কখনোই বলতে পারব না, তুই আমার জন্য ঠিক কতটা...',

'তুই আমার জীবনে আসার আগে পর্যন্ত আমি নিজের ওপর য........ অত্যাচার করতাম, তার ঠিক নেই। এখনও করি না তা নয়, কিন্তু সেটা একটা আলাদা গল্প। এখন আগে এইটা শুনে নে...',

'মনে আছে, ওই ৩১শে ডিসেম্বরের রাতটার কথা? দুজন দুজনকে প্রথম নিউ ইয়ার উইশ করা, তারপর পরপরই মনের কথাটাও বলে ফেলা...',

'কখনো ভাবিনি, এই কয়েকটা দিনের মধ্যেই তুই এতটা আপন হয়ে যাবি, তোকে ছাড়া চলবে না এমন একটা পরিস্থিতি তৈরি হবে।',

'তুই জিজ্ঞেস করিস না, আমি কেন তোকে ভালোবাসি?',

'সত্যি বলতে, দেখ, তোকে ভালোবাসার অন্যদের কাছে হয়তো যে কারণগুলো আছে, আমার কাছে ঠিক তেমনটা নয়। আমি মানছি, You are perfect, কিন্তু আমার তোকে ভালোবাসার কারণটা ওটা নয়।',

'আমি তোকে ভালোবাসি কারণ আমি তোর মধ্যে আমাকেই খুঁজে পাই। তুই একমাত্র, যে আমার কথা বুঝতে পারিস। তুই একমাত্র সেই জায়গা, যেখানে আমি কাঁদতে পারি, নিজেকে সবকিছু থেকে নিরাপদ মনে করি, আর এত কিছু করার পরেও জাজড হওয়ার কোনো ভয় থাকে না।',

'যখনই তুই আমার সাথে থাকিস, মনে হয় সময়টা কি সত্যিই এত তাড়াতাড়ি চলে? নাকি তুই কাছে থাকলেই সময়টার হিংসা হয়!',

'আর তোর ওই ভালোবাসার মধ্যে আমি আমার মায়ের ভালোবাসা খুঁজে পাই। জানি না কেমন সেটা, কিন্তু আমার মনে হয় ওমনই হবে হয়তো...',
'কিন্তু যদি কখনো সম্ভব হয়',
'নিজেকে একবার আমার চোখ দিয়ে দেখিস',
  'তাহলে দেখতে পাবি ',
'কত ভলোবাসা জমে আছে এই বুকের মাঝে ',
 'যদি সম্ভব হয় ',
'নিজেকে একটি বার আমার মধ্যে হারিয়ে ফেলে দেখিস ',
 'তাহলে দেখতে পাবি', 
'আমার গোটা পৃথিবী জুড়ে',
 'শুধু তোকে নিয়ে স্বপ্ন বুনে চলেছে এবং তার মায়া তে আবৃত হচ্ছে।।।',
 'You know bee...? you are not just a girl I love... You are the the best blessing',
 'that arrived when my heart needed hoope the most and for this I will always ',
 'greatful that time not time at all life brought you to me ✨✨✨',

'যা, আবার উল্টোপাল্টা বকছি। কিছু মনে করিস না কেমন? জানিসই তো, পাগল আছি একটু খানি... ❤️',
      
      'যাই হোক এই একটা বছরে অনেক খারাপ সময় অনেক ভালো সময় এসেছে... সব মিলে একটা মিষ্টি বছর কাটিয়ে ফেলাম...',
      'ঠিক এই বছরের মতোই সারা জীবনটা তোর সাথে কাটিয়ে দিতে চাই।।।',
      'আর রইলো ভালো-মন্দ, সুখ-দুঃখ এর কথা... তুই থাকলেই হাসি মুখে পার করে দেবো দুজনে।।।।',
                 'অবশেষে...',
      '"এতো ভাবিস না আমি আছি তো তোর পাশে "',
    ],
    closingWord: 'ইতি',
    signature: 'তোর বোকা পাগল ❤️✨ ',
  },

  particles: {
    beeCount: 6,
    butterflyCount: 4,
    petalCount: 14,
    sparkleCount: 18,
    welcomePetalCount: 8,
    finalPetalCount: 6,
    mobileScaleFactor: 0.6,
  },

  animationSpeed: {
    cardSpringStiffness: 0.13,
    cardSpringDamping: 0.8,
    popUpDuration: 4.8,
    bagDuration: 2.3,
    letterUnfoldDuration: 3.1,
    scrollSmoothing: 0.14,
  },

  // Pure Bengaliana palette: deep wine/maroon, antique cream, muted rose, old paper beige, warm brown, subdued gold, leaf green
  palette: {
    deepMaroon: '#320911',
    maroonRich: '#4b111d',
    maroonSoft: '#6d2030',
    antiqueCream: '#fbf1df',
    oldPaperBeige: '#e7cea3',
    mutedRosePink: '#df8aa6',
    lotusPink: '#eca2ba',
    lotusDeep: '#b84b71',
    warmBrown: '#5a3622',
    inkSepia: '#361e12',
    inkSepiaSoft: '#5e3c28',
    subduedGold: '#c99b4d',
    goldGlow: '#f2cf84',
    leafGreen: '#75916f',
    leafGreenDark: '#4f694b',

    warmIvory: '#fbf1df',
    cream: '#f3e3c8',
    parchmentBg: '#efe0be',
    parchmentMid: '#e2c593',
    parchmentEdge: '#9b7148',
    mutedLavender: '#41101b',
    blushPink: '#df8aa6',
    blushDeep: '#b84b71',
  },

  assets: {
    welcomeBackground: `${BASE_URL}assets/references/02_maroon_lotus_floral_background.jpg`,
    cardCoverTexture: `${BASE_URL}assets/references/04_maroon_lotus_card_cover_design.jpg`,
    flowerBoyCutout: `${BASE_URL}assets/derived/flower-boy-cutout.png`,
    parchmentTexture: `${BASE_URL}assets/references/06_antique_parchment_letter_paper.jpg`,
    parchmentExtensionTexture: `${BASE_URL}assets/derived/parchment-extension.jpg`,
    leftParchmentPanel: `${BASE_URL}assets/parchment-left.jpeg`,
    rightParchmentPanel: `${BASE_URL}assets/parchment-right.jpeg`,
    finalLeftPanel: `${BASE_URL}assets/final-left-panel.jpg`,
    finalRightPanel: `${BASE_URL}assets/final-right-panel.jpg`,
    finalVideo: `${BASE_URL}videos/last-gift.mp4`,
    welcomeIllustration: undefined,
    finalArtwork: ""
  },
  envelopeOpeningHint: ""
};

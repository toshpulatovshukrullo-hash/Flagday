// Termez Diagnostika reels — 29 s @ 30 fps, 1080×1920.
// Timing is locked to a 120 BPM grid (1 beat = 15 frames) so the synthesized soundtrack hits every cut.
export const S_FPS = 30;
export const S_W = 1080;
export const S_H = 1920;
export const S_DURATION = 870;
export const BEAT = 15;

export const T = {
  hook: { from: 0, to: 60 },          // 0–2 s     check-engine hook
  logo: { from: 60, to: 120 },        // 2–4 s     lights on + logo
  usta: { from: 120, to: 210 },       // 4–7 s     the mechanic
  services: { from: 210, to: 435 },   // 7–14.5 s  5 cards × 45 frames
  cars: { from: 435, to: 585 },       // 14.5–19.5 s car showcase, 7 models × 20 frames + intro
  insta: { from: 585, to: 705 },      // 19.5–23.5 s Instagram profile
  cta: { from: 705, to: 870 },        // 23.5–29 s  call to action
};
export const CARD_LEN = 45;
export const CAR_STEP = 20;
export const CAR_INTRO = 10;

export const COLORS = {
  bg: '#04070e',
  blue: '#1f7bff',
  blueHi: '#5aa8ff',
  cyan: '#38d6ff',
  red: '#ff2a3a',
  amber: '#ffb020',
  white: '#ffffff',
  text2: '#b9c9e6',
};

export const INFO = {
  brand1: 'TERMEZ',
  brand2: 'DIAGNOSTIKA',
  tagline: 'Chevrolet avtomobillari uchun professional servis',
  phone: '93 433 60 05',
  phoneFull: '+998 93 433 60 05',
  city: 'Termiz, Surxondaryo',
  instagram: '@termez_avtodiyagnostika',
  igUser: 'termez_avtodiyagnostika',
  master: 'Sardor Eshmo‘minov',
  posts: 92,
  followers: 1245,
  following: 37,
  telegram: '@sarik_avto',
};

export type IconName = 'diag' | 'bolt' | 'code' | 'snow' | 'fuel';
export const SERVICES: { icon: IconName; title: string[]; sub: string }[] = [
  { icon: 'diag', title: ['KOMPYUTER', 'DIAGNOSTIKA'], sub: 'Nosozlikni aniq va tez topamiz' },
  { icon: 'bolt', title: ['AVTO', 'ELEKTRIK'], sub: 'Elektr tizimini ta’mirlaymiz' },
  { icon: 'code', title: ['PROGRAMMA', 'XIZMATI'], sub: 'Dasturiy sozlash xizmati' },
  { icon: 'snow', title: ['KONDITSIONER', 'SERVIS'], sub: 'Yozda ham salqin salon' },
  { icon: 'fuel', title: ['BENZIN NASOS', 'ALMASHTIRISH'], sub: 'Tez va sifatli almashtiramiz' },
];

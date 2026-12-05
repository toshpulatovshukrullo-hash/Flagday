// Termez Diagnostika reels — 20 s @ 30 fps, 1080×1920.
// Timing is locked to a 120 BPM grid (1 beat = 15 frames) so the synthesized soundtrack hits every cut.
export const S_FPS = 30;
export const S_W = 1080;
export const S_H = 1920;
export const S_DURATION = 600;
export const BEAT = 15;

export const T = {
  hook: { from: 0, to: 60 },          // 0–2 s  check-engine hook
  logo: { from: 60, to: 120 },        // 2–4 s  lights on + logo
  services: { from: 120, to: 345 },   // 4–11.5 s  5 cards × 45 frames
  cars: { from: 345, to: 495 },       // 11.5–16.5 s  3D carousel, 9 models × 15 frames + intro
  cta: { from: 495, to: 600 },        // 16.5–20 s  call to action
};
export const CARD_LEN = 45;
export const CAR_STEP = BEAT;
export const CAR_INTRO = 15;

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

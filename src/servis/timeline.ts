// Termez Diagnostika reels — 32 s @ 30 fps, 1080×1920.
// Every scene cut is placed on the voiceover (natural speed): a scene starts ~0.1 s before its sentence.
export const S_FPS = 30;
export const S_W = 1080;
export const S_H = 1920;
export const S_DURATION = 960;
export const BEAT = 15;

export const T = {
  hook: { from: 0, to: 99 },          // 0–3.3 s    «chek» yondimi? Xavotir olmang!
  logo: { from: 99, to: 146 },        // 3.3–4.9 s  Termez Diagnostika —
  usta: { from: 146, to: 222 },       // 4.9–7.4 s  mashinangiz ishonchli qo‘llarda.
  services: { from: 222, to: 445 },   // 7.4–14.8 s each card on its own word
  cars: { from: 445, to: 553 },       // 14.8–18.4 s Matizdan Captivagacha …
  insta: { from: 553, to: 776 },      // 18.4–25.9 s Instagram sahifamizga obuna bo‘lib, texnika olamidagi …
  cta: { from: 776, to: 960 },        // 25.7–32 s  Qo‘ng‘iroq qiling …
};
// service card start frames (relative to T.services.from), on the spoken words:
// diagnostika, avto elektrik, programma, konditsioner, benzin nasos (+ "hammasi bir joyda")
export const CARD_STARTS = [0, 39, 69, 101, 129];
export const cardLen = (i: number) => (CARD_STARTS[i + 1] ?? T.services.to - T.services.from) - CARD_STARTS[i];
export const CAR_STEP = 14;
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

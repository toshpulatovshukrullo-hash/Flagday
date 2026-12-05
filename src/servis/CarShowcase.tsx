import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { CAR_INTRO, CAR_STEP, COLORS, S_W, T } from './timeline';

/**
 * Car showcase built from the client-supplied photos (cut out to transparent PNGs in public/servis/cars/).
 * Each car drives in from the right onto a neon turntable, holds, and drives out to the left.
 */
export const CARS = [
  { id: 'matiz', name: 'Matiz', w: 700 },
  { id: 'spark', name: 'Spark', w: 760 },
  { id: 'cobalt', name: 'Cobalt', w: 900 },
  { id: 'gentra', name: 'Gentra', w: 900 },
  { id: 'tracker', name: 'Tracker', w: 880 },
  { id: 'equinox', name: 'Equinox', w: 920 },
  { id: 'captiva', name: 'Captiva', w: 900 },
];

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const FONT = 'Montserrat, sans-serif';
const FLOOR_Y = 1170; // turntable centre line = where the tyres sit
const ENTER = 8;
const EXIT = 6;

export function carIndexAt(local: number) {
  const t = Math.max(0, local + 3 - CAR_INTRO);
  return Math.min(CARS.length - 1, Math.floor(t / CAR_STEP));
}

/** horizontal offset (px) and motion amount (0..1) of car i at a local frame */
function carMotion(i: number, local: number) {
  const start = CAR_INTRO + i * CAR_STEP - ENTER; // enters while previous car leaves
  const t = local - start;
  const last = i === CARS.length - 1;
  const enter = interpolate(t, [0, ENTER], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const exit = last ? 0 : interpolate(t, [CAR_STEP + ENTER - EXIT, CAR_STEP + ENTER], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const visible = t >= 0 && (last || t <= CAR_STEP + ENTER);
  const x = enter * (S_W + 200) - exit * (S_W + 300);
  const moving = Math.max(t < ENTER ? enter : 0, exit > 0 && exit < 1 ? 1 : 0);
  return { x, visible, moving, hold: t - ENTER };
}

const Turntable: React.FC<{ glow: number; spin: number }> = ({ glow, spin }) => (
  <svg width={S_W} height={500} style={{ position: 'absolute', top: FLOOR_Y - 250, left: 0, overflow: 'visible' }}>
    <defs>
      <radialGradient id="tt-top" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.6" stopColor="#eef2f8" />
        <stop offset="1" stopColor="#c9d3e2" />
      </radialGradient>
      <radialGradient id="tt-light" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#5aa8ff" stopOpacity="0.55" />
        <stop offset="1" stopColor="#1f7bff" stopOpacity="0" />
      </radialGradient>
      <filter id="tt-blur" x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="10" /></filter>
    </defs>
    {/* pool of light on the floor */}
    <ellipse cx={S_W / 2} cy={250} rx={620} ry={170} fill="url(#tt-light)" opacity={0.7 * glow} />
    {/* platform side + top */}
    <ellipse cx={S_W / 2} cy={274} rx={480} ry={96} fill="#7d8ba3" />
    <ellipse cx={S_W / 2} cy={262} rx={480} ry={96} fill="#aab6c9" />
    <ellipse cx={S_W / 2} cy={250} rx={480} ry={96} fill="url(#tt-top)" />
    <ellipse cx={S_W / 2} cy={250} rx={480} ry={96} fill="none" stroke={COLORS.blue} strokeWidth={12} filter="url(#tt-blur)" opacity={glow} />
    <ellipse cx={S_W / 2} cy={250} rx={480} ry={96} fill="none" stroke="#9fd0ff" strokeWidth={3} opacity={0.6 + 0.4 * glow} />
    <ellipse cx={S_W / 2} cy={250} rx={440} ry={86} fill="none" stroke="#9fb3d1" strokeWidth={2}
      strokeDasharray="60 30 10 30" strokeDashoffset={-spin} opacity={0.5} />
  </svg>
);

export const CarShowcase: React.FC = () => {
  const frame = useCurrentFrame();
  const local = frame - T.cars.from;
  const dur = T.cars.to - T.cars.from;
  const intro = interpolate(local, [0, 10], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const out = interpolate(local, [dur - 8, dur], [1, 0], clamp);
  const idx = carIndexAt(local);
  const hold = local + 3 - CAR_INTRO - idx * CAR_STEP;
  const nameIn = interpolate(hold, [0, 6], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });

  return (
    <AbsoluteFill style={{ opacity: out }}>
      {/* overhead spotlight cone */}
      <div style={{
        position: 'absolute', left: S_W / 2 - 420, top: 380, width: 840, height: FLOOR_Y - 330,
        background: 'linear-gradient(180deg, rgba(120,180,255,0) 0%, rgba(120,180,255,0.10) 60%, rgba(120,180,255,0.18) 100%)',
        clipPath: 'polygon(38% 0, 62% 0, 100% 100%, 0 100%)', opacity: intro,
      }} />
      <div style={{ opacity: intro, transform: `translateY(${(1 - intro) * 60}px)` }}>
        <Turntable glow={0.7 + 0.3 * Math.sin(local / 3)} spin={local * 6} />
      </div>

      {CARS.map((c, i) => {
        const m = carMotion(i, local);
        if (!m.visible) return null;
        const push = 1 + 0.035 * interpolate(m.hold, [0, CAR_STEP], [0, 1], clamp);
        const blur = m.moving * 6;
        const style: React.CSSProperties = {
          position: 'absolute', left: S_W / 2 - c.w / 2 + m.x, width: c.w,
          filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
        };
        return (
          <React.Fragment key={c.id}>
            {/* soft ambient shadow */}
            <div style={{
              position: 'absolute', left: S_W / 2 - c.w * 0.48 + m.x, top: FLOOR_Y - 30, width: c.w * 0.96, height: 64,
              borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(10,16,28,0.45), rgba(10,16,28,0))',
            }} />
            {/* reflection */}
            <Img src={staticFile(`servis/cars/${c.id}.png`)} style={{
              ...style, top: FLOOR_Y - 4, transform: `scale(${push}, ${-push})`, transformOrigin: '50% 0%', opacity: 0.1,
              WebkitMaskImage: 'linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,1) 100%)',
            }} />
            {/* car + its own wheel-line contact shadow, anchored by the lowest tyre to the floor line */}
            <div style={{ ...style, bottom: 1920 - FLOOR_Y - 6, transform: `scale(${push})`, transformOrigin: '50% 100%' }}>
              <Img src={staticFile(`servis/cars/${c.id}_shadow.png`)} style={{ position: 'absolute', left: 0, top: 0, width: '100%' }} />
              <Img src={staticFile(`servis/cars/${c.id}.png`)} style={{ position: 'relative', display: 'block', width: '100%' }} />
            </div>
          </React.Fragment>
        );
      })}

      {/* speed streaks while cars move */}
      {CARS.map((_, i) => {
        const m = carMotion(i, local);
        if (!m.visible || m.moving < 0.05) return null;
        return (
          <AbsoluteFill key={`s${i}`} style={{ opacity: m.moving * 0.8 }}>
            {Array.from({ length: 8 }, (_, k) => (
              <div key={k} style={{
                position: 'absolute', top: 780 + k * 52, left: m.x + 120 + ((k * 173) % 400), width: 260 + ((k * 97) % 240), height: k % 3 ? 2 : 4,
                background: `linear-gradient(90deg, transparent, ${k % 4 ? COLORS.blueHi : COLORS.red}, transparent)`,
              }} />
            ))}
          </AbsoluteFill>
        );
      })}

      {/* captions */}
      <div style={{ position: 'absolute', top: 420, width: '100%', textAlign: 'center', fontFamily: FONT, opacity: intro }}>
        <div style={{ fontWeight: 800, fontStyle: 'italic', fontSize: 46, color: COLORS.text2, letterSpacing: 4 }}>
          BARCHA <span style={{ color: COLORS.blueHi }}>CHEVROLET</span> MODELLARI
        </div>
      </div>
      <div style={{ position: 'absolute', top: 1330, width: '100%', textAlign: 'center', fontFamily: FONT }}>
        <div style={{
          display: 'inline-block', fontWeight: 900, fontStyle: 'italic', fontSize: 124, color: '#fff',
          opacity: nameIn, transform: `translateY(${(1 - nameIn) * 30}px) scale(${0.9 + 0.1 * nameIn})`,
          textShadow: `0 0 30px ${COLORS.blue}, 0 6px 0 #0b2a66`,
        }}>
          {CARS[idx].name}
        </div>
      </div>
      <div style={{ position: 'absolute', top: 1540, width: '100%', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '10px 28px', padding: '0 80px', fontFamily: FONT, fontWeight: 700, fontSize: 36, opacity: intro }}>
        {CARS.map((c, k) => (
          <span key={c.id} style={{ color: k === idx ? '#fff' : '#5d6f92', textShadow: k === idx ? `0 0 12px ${COLORS.blue}` : undefined }}>
            {c.name}
          </span>
        ))}
        <span style={{ color: '#5d6f92' }}>va boshqalar</span>
      </div>
      <div style={{ position: 'absolute', top: 1700, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontStyle: 'italic', fontSize: 46, color: '#fff', opacity: intro }}>
        xizmat ko‘rsatamiz!
      </div>
    </AbsoluteFill>
  );
};

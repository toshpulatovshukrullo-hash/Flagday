import React, { useEffect, useState } from 'react';
import {
  AbsoluteFill, Audio, Easing, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame,
} from 'remotion';
import { CarShowcase } from './CarShowcase';
import { Insta } from './Insta';
import { Usta } from './Usta';
import { ServiceBackdrop } from './ServiceBackdrops';
import { Garage } from './Garage';
import { Glyph } from './Icons';
import { CARD_STARTS, COLORS, cardLen, INFO, SERVICES, S_FPS, S_H, S_W, T } from './timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const FONT = 'Montserrat, sans-serif';

function useFonts() {
  const [handle] = useState(() => delayRender('fonts'));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const faces: FontFace[] = [];
    for (const w of [500, 600, 700, 800, 900]) {
      for (const s of ['normal', 'italic'] as const) {
        faces.push(new FontFace('Montserrat', `url(${staticFile(`fonts/servis/montserrat-latin-${w}-${s}.woff2`)})`, { weight: String(w), style: s }));
      }
    }
    Promise.all(faces.map((f) => f.load().then((ff) => (document.fonts as unknown as { add: (f: FontFace) => void }).add(ff))))
      .then(() => { setReady(true); continueRender(handle); });
  }, [handle]);
  return ready;
}

/* ───────────────────────── shared pieces ───────────────────────── */

const Logo: React.FC<{ scale?: number; reveal?: number }> = ({ scale = 1, reveal = 1 }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${scale})` }}>
      <div style={{ position: 'relative', clipPath: `inset(0 ${100 - reveal * 100}% 0 0)` }}>
        <div style={{
          fontFamily: FONT, fontWeight: 900, fontStyle: 'italic', fontSize: 170, letterSpacing: -4, lineHeight: 1,
          color: '#ffffff', paddingRight: 12,
          textShadow: '0 0 18px rgba(31,123,255,0.9), 0 0 40px rgba(31,123,255,0.55), 0 6px 0 #0b2a66',
        }}>
          {INFO.brand1}
        </div>
      </div>
      <div style={{
        marginTop: 10, transform: `skewX(-12deg) scaleX(${reveal})`, background: `linear-gradient(90deg, #0d47c9, ${COLORS.blue}, #0d47c9)`,
        padding: '10px 34px', boxShadow: `0 0 30px ${COLORS.blue}`, borderTop: '3px solid #8cc4ff',
      }}>
        <div style={{
          transform: 'skewX(12deg)', fontFamily: FONT, fontWeight: 800, fontStyle: 'italic', fontSize: 64, letterSpacing: 6,
          color: '#fff', opacity: reveal,
        }}>
          {INFO.brand2}
        </div>
      </div>
    </div>
  );
};

const Header: React.FC<{ opacity: number }> = ({ opacity }) => (
  <div style={{ position: 'absolute', top: 120, width: '100%', display: 'flex', justifyContent: 'center', opacity }}>
    <Logo scale={0.42} />
  </div>
);

/* ───────────────────────── scene 1: hook ───────────────────────── */

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const blink = f >= 8 && Math.floor((f - 8) / 7.5) % 2 === 0 ? 1 : 0.18;
  const appear = interpolate(f, [0, 10], [0, 1], clamp);
  const needle = interpolate(f, [0, 40], [-120, 35], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
  const scanY = interpolate(f, [22, 56], [-100, S_H + 100], clamp);
  const t1 = interpolate(f, [12, 24], [0, 1], { ...clamp, easing: ease });
  const t2 = interpolate(f, [20, 32], [0, 1], { ...clamp, easing: ease });
  const shake = f > 24 && f < 56 ? Math.sin(f * 3.1) * 3 : 0;
  const out = interpolate(f, [T.hook.to - 6, T.hook.to], [1, 0], clamp);

  const ticks = Array.from({ length: 31 }, (_, i) => {
    const a = ((-120 + i * 8) * Math.PI) / 180;
    const big = i % 5 === 0;
    const r1 = big ? 250 : 262;
    return (
      <line key={i} x1={Math.sin(a) * r1} y1={-Math.cos(a) * r1} x2={Math.sin(a) * 282} y2={-Math.cos(a) * 282}
        stroke={i > 24 ? COLORS.red : '#cfe0ff'} strokeWidth={big ? 6 : 3} />
    );
  });

  return (
    <AbsoluteFill style={{ opacity: appear * out, transform: `translateX(${shake}px)` }}>
      <svg width={S_W} height={S_H} style={{ position: 'absolute' }}>
        <defs>
          <filter id="hg" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10" /></filter>
        </defs>
        <g transform={`translate(${S_W / 2}, 800)`}>
          <circle r={300} fill="none" stroke={COLORS.blue} strokeWidth={10} opacity={0.8} filter="url(#hg)" />
          <circle r={300} fill="#060b16" stroke="#5aa8ff" strokeWidth={4} />
          {ticks}
          <g transform={`rotate(${needle})`}>
            <line x1={0} y1={30} x2={0} y2={-240} stroke={COLORS.red} strokeWidth={9} strokeLinecap="round" filter="url(#hg)" />
            <line x1={0} y1={30} x2={0} y2={-240} stroke="#ff7a84" strokeWidth={6} strokeLinecap="round" />
          </g>
          <circle r={26} fill="#1a2233" stroke="#8fb4ee" strokeWidth={3} />
          <text y={150} textAnchor="middle" fill="#7f97c2" fontFamily={FONT} fontWeight={700} fontSize={30} letterSpacing={6}>x1000 r/min</text>
        </g>
      </svg>
      {/* blinking check-engine lamp */}
      <div style={{ position: 'absolute', top: 1150, width: '100%', display: 'flex', justifyContent: 'center', opacity: blink }}>
        <Glyph name="engine" size={190} color={COLORS.amber} glow={1.6} stroke={1.5} />
      </div>
      <div style={{ position: 'absolute', top: 1400, width: '100%', textAlign: 'center', fontFamily: FONT, fontStyle: 'italic' }}>
        <div style={{ fontWeight: 800, fontSize: 76, color: '#fff', opacity: t1, transform: `translateY(${(1 - t1) * 40}px)` }}>
          Mashinangizda
        </div>
        <div style={{ fontWeight: 900, fontSize: 92, color: '#fff', opacity: t2, transform: `translateY(${(1 - t2) * 40}px)`, marginTop: 6 }}>
          <span style={{ color: COLORS.amber, textShadow: `0 0 24px ${COLORS.amber}` }}>«CHEK»</span> yondimi?
        </div>
      </div>
      {/* diagnostic scan line */}
      <div style={{
        position: 'absolute', left: 0, top: scanY, width: '100%', height: 6, background: COLORS.cyan,
        boxShadow: `0 0 30px 10px ${COLORS.blue}, 0 0 90px 30px rgba(31,123,255,0.45)`, opacity: 0.9,
      }} />
    </AbsoluteFill>
  );
};

/* ───────────────────────── scene 2: logo ───────────────────────── */

const LogoScene: React.FC = () => {
  const f = useCurrentFrame() - T.logo.from;
  const flash = interpolate(f, [-2, 0, 8], [0, 0.9, 0], clamp);
  const reveal = interpolate(f, [4, 22], [0, 1], { ...clamp, easing: ease });
  const s = spring({ frame: f - 2, fps: S_FPS, config: { damping: 12, mass: 0.8 } });
  const tag = interpolate(f, [22, 36], [0, 1], { ...clamp, easing: ease });
  const out = interpolate(f, [T.logo.to - T.logo.from - 8, T.logo.to - T.logo.from + 2], [1, 0], clamp);
  const lineW = interpolate(f, [18, 40], [0, 760], { ...clamp, easing: ease });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', opacity: out, transform: `translateY(${-(1 - out) * 60}px)` }}>
        <div style={{ transform: `scale(${0.7 + 0.3 * s})`, marginTop: -120 }}>
          <Logo reveal={reveal} />
        </div>
        <div style={{ width: lineW, height: 3, background: `linear-gradient(90deg, transparent, ${COLORS.red}, transparent)`, marginTop: 50, boxShadow: `0 0 16px ${COLORS.red}` }} />
        <div style={{
          marginTop: 34, width: 860, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 50, lineHeight: 1.25, color: '#fff',
          opacity: tag, transform: `translateY(${(1 - tag) * 30}px)`, textShadow: '0 4px 20px rgba(0,0,0,0.8)',
        }}>
          <span style={{ color: COLORS.blueHi }}>Chevrolet</span> avtomobillari uchun professional servis
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: '#dbeaff', opacity: flash }} />
    </AbsoluteFill>
  );
};

/* ───────────────────────── scene 3: services ───────────────────────── */

const ServiceCard: React.FC<{ i: number; local: number }> = ({ i, local }) => {
  const s = SERVICES[i];
  const inP = interpolate(local, [0, 12], [0, 1], { ...clamp, easing: ease });
  const outP = i === SERVICES.length - 1
    ? interpolate(local, [cardLen(i) - 8, cardLen(i)], [0, 1], clamp)
    : interpolate(local, [cardLen(i) - 9, cardLen(i)], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const x = (1 - inP) * 900 - outP * 900;
  const ringRot = local * 2.2;
  const iconPop = spring({ frame: local - 4, fps: S_FPS, config: { damping: 9, mass: 0.6 } });
  const sub = interpolate(local, [10, 20], [0, 1], { ...clamp, easing: ease });
  const blur = Math.abs((1 - inP) - outP) * 18;

  return (
    <AbsoluteFill style={{ transform: `translateX(${x}px)`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>
      {/* icon medallion */}
      <div style={{ position: 'absolute', top: 470, left: S_W / 2 - 230, width: 460, height: 460 }}>
        <svg width={460} height={460} style={{ position: 'absolute', overflow: 'visible' }}>
          <defs>
            <radialGradient id={`med${i}`} cx="0.5" cy="0.4" r="0.6">
              <stop offset="0" stopColor="#163a85" />
              <stop offset="1" stopColor="#060c1a" />
            </radialGradient>
            <filter id={`mg${i}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="12" /></filter>
          </defs>
          <circle cx={230} cy={230} r={200} fill={`url(#med${i})`} />
          <circle cx={230} cy={230} r={200} fill="none" stroke={COLORS.blue} strokeWidth={10} filter={`url(#mg${i})`} />
          <circle cx={230} cy={230} r={200} fill="none" stroke="#8cc4ff" strokeWidth={4} />
          <g transform={`rotate(${ringRot} 230 230)`}>
            <circle cx={230} cy={230} r={224} fill="none" stroke={COLORS.cyan} strokeWidth={5} strokeDasharray="70 40 12 40" opacity={0.85} />
          </g>
          <g transform={`rotate(${-ringRot * 0.6} 230 230)`}>
            <circle cx={230} cy={230} r={180} fill="none" stroke={COLORS.red} strokeWidth={3} strokeDasharray="4 22" opacity={0.7} />
          </g>
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${iconPop})` }}>
          <Glyph name={s.icon} size={230} color="#e6f2ff" glow={1.3} stroke={1.35} style={{ filter: `drop-shadow(0 0 6px ${COLORS.blueHi}) drop-shadow(0 0 22px ${COLORS.blue})` }} />
        </div>
      </div>
      {/* number */}
      <div style={{ position: 'absolute', top: 1000, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontStyle: 'italic', fontSize: 40, letterSpacing: 8, color: COLORS.red, textShadow: `0 0 14px ${COLORS.red}` }}>
        0{i + 1} / 05
      </div>
      {/* title */}
      <div style={{ position: 'absolute', top: 1065, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontStyle: 'italic', color: '#fff', lineHeight: 1.02 }}>
        {s.title.map((l, k) => (
          <div key={k} style={{ fontSize: l.length > 10 ? 96 : 118, textShadow: `0 0 30px rgba(31,123,255,0.75), 0 6px 0 #0b2a66` }}>{l}</div>
        ))}
      </div>
      {/* subtitle pill */}
      <div style={{ position: 'absolute', top: 1340, width: '100%', display: 'flex', justifyContent: 'center', opacity: sub, transform: `translateY(${(1 - sub) * 24}px)` }}>
        <div style={{
          fontFamily: FONT, fontWeight: 700, fontSize: 44, color: '#fff', padding: '16px 40px', borderRadius: 60,
          background: 'rgba(10,25,60,0.75)', border: `2px solid ${COLORS.blue}`, boxShadow: `0 0 24px rgba(31,123,255,0.6)`,
        }}>
          {s.sub}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Streaks: React.FC<{ p: number }> = ({ p }) => {
  if (p <= 0 || p >= 1) return null;
  const o = Math.sin(p * Math.PI);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      {Array.from({ length: 14 }, (_, k) => {
        const y = 300 + ((k * 137) % 1300);
        const w = 300 + ((k * 211) % 500);
        const x = S_W - p * (S_W + w + 600) + ((k * 97) % 300);
        return (
          <div key={k} style={{
            position: 'absolute', top: y, left: x, width: w, height: k % 3 === 0 ? 5 : 2,
            background: `linear-gradient(90deg, transparent, ${k % 4 === 0 ? COLORS.red : COLORS.blueHi}, transparent)`,
            boxShadow: `0 0 10px ${COLORS.blue}`,
          }} />
        );
      })}
    </AbsoluteFill>
  );
};

const Services: React.FC = () => {
  const f = useCurrentFrame() - T.services.from;
  const i = Math.max(0, CARD_STARTS.filter((c) => f >= c).length - 1);
  const local = f - CARD_STARTS[i];
  // whoosh streaks around each cut
  const cut = CARD_STARTS.slice(1).find((c) => f < c + 8);
  const cutLocal = cut !== undefined && f >= cut - 8 ? (f - cut + 8) / 16 : 2;
  return (
    <AbsoluteFill>
      <ServiceCard i={i} local={local} />
      <Streaks p={cutLocal} />
      {/* progress dots */}
      <div style={{ position: 'absolute', top: 1560, width: '100%', display: 'flex', justifyContent: 'center', gap: 22 }}>
        {SERVICES.map((_, k) => (
          <div key={k} style={{
            width: k === i ? 70 : 22, height: 22, borderRadius: 11,
            background: k === i ? COLORS.blue : k < i ? '#4a6fae' : '#1c2740', boxShadow: k === i ? `0 0 16px ${COLORS.blue}` : undefined,
          }} />
        ))}
      </div>
      <div style={{ position: 'absolute', top: 1640, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 36, color: COLORS.text2, letterSpacing: 2 }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}><Glyph name="pin" size={40} color={COLORS.blueHi} glow={0.6} stroke={2} />{INFO.city}</span>
      </div>
    </AbsoluteFill>
  );
};

/* ───────────────────────── scene 4: 3D cars ───────────────────────── */

const Cars: React.FC = () => <CarShowcase />;

/* ───────────────────────── scene 5: CTA ───────────────────────── */

const Row: React.FC<{ icon: 'pin' | 'insta' | 'tg'; text: string; d: number; f: number }> = ({ icon, text, d, f }) => {
  const p = interpolate(f, [d, d + 12], [0, 1], { ...clamp, easing: ease });
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 26, opacity: p, transform: `translateX(${(1 - p) * -60}px)`, marginTop: 30 }}>
      <Glyph name={icon} size={62} color={COLORS.blueHi} glow={0.8} stroke={1.8} />
      <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 48, color: '#fff' }}>{text}</span>
    </div>
  );
};

const Cta: React.FC = () => {
  const f = useCurrentFrame() - T.cta.from;
  const logo = spring({ frame: f, fps: S_FPS, config: { damping: 13 } });
  const phone = spring({ frame: f - 8, fps: S_FPS, config: { damping: 10, mass: 0.7 } });
  const pulse = 1 + 0.035 * Math.sin(f / 3.2);
  const ring = (f % 30) / 30;
  const call = interpolate(f, [18, 30], [0, 1], { ...clamp, easing: ease });
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', top: 230, width: '100%', display: 'flex', justifyContent: 'center', transform: `scale(${0.6 + 0.4 * logo})`, opacity: logo }}>
        <Logo scale={0.78} />
      </div>
      <div style={{ position: 'absolute', top: 690, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontStyle: 'italic', fontSize: 74, color: '#fff', opacity: call, transform: `translateY(${(1 - call) * 30}px)`, textShadow: '0 0 24px rgba(31,123,255,0.7)' }}>
        Hoziroq qo‘ng‘iroq qiling!
      </div>
      {/* phone pill */}
      <div style={{ position: 'absolute', top: 840, width: '100%', display: 'flex', justifyContent: 'center' }}>
        <div style={{ position: 'relative', transform: `scale(${phone * pulse})` }}>
          <div style={{
            position: 'absolute', inset: 0, borderRadius: 120, border: `4px solid ${COLORS.blueHi}`,
            transform: `scale(${1 + ring * 0.25})`, opacity: 1 - ring,
          }} />
          <div style={{
            display: 'flex', alignItems: 'center', gap: 30, padding: '30px 50px 30px 36px', borderRadius: 120,
            background: `linear-gradient(180deg, #2f8bff, #0b4fd6)`, boxShadow: `0 0 50px ${COLORS.blue}, inset 0 3px 0 rgba(255,255,255,0.45)`,
          }}>
            <div style={{ width: 120, height: 120, borderRadius: 60, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${Math.sin(f * 1.3) * 8}deg)` }}>
              <Glyph name="phone" size={74} color="#0b4fd6" glow={0} stroke={2.2} />
            </div>
            <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 92, color: '#fff', letterSpacing: 1, textShadow: '0 4px 0 #083a9e' }}>
              {INFO.phone}
            </span>
          </div>
        </div>
      </div>
      <div style={{ position: 'absolute', top: 1140, left: 150, display: 'flex', flexDirection: 'column' }}>
        <Row icon="pin" text={INFO.city} d={20} f={f} />
        <Row icon="insta" text={INFO.instagram} d={28} f={f} />
        <Row icon="tg" text={INFO.telegram} d={36} f={f} />
      </div>
      <div style={{
        position: 'absolute', top: 1560, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 38,
        color: COLORS.text2, letterSpacing: 3, opacity: interpolate(f, [44, 56], [0, 1], clamp),
      }}>
        DIAGNOSTIKA · AVTO ELEKTRIK · PROGRAMMA
        <br />KONDITSIONER · BENZIN NASOS
      </div>
    </AbsoluteFill>
  );
};

/* ───────────────────────── composition ───────────────────────── */

export const TermezServis: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => {
  const ready = useFonts();
  const frame = useCurrentFrame();
  const lights = interpolate(frame, [T.logo.from - 2, T.logo.from + 24], [0, 1], clamp);
  const dimFor = (r: { from: number; to: number }) => interpolate(frame, [r.from, r.from + 10, r.to - 10, r.to], [1, 0.55, 0.55, 1], clamp);
  const garageDim = frame >= T.cars.from && frame < T.cars.to ? dimFor(T.cars)
    : frame >= T.insta.from && frame < T.insta.to ? dimFor(T.insta) : 1;
  const inRange = (r: { from: number; to: number }, pad = 0) => frame >= r.from - pad && frame < r.to + pad;
  if (!ready) return <AbsoluteFill style={{ background: COLORS.bg }} />;
  return (
    <AbsoluteFill style={{ background: COLORS.bg }}>
      <Garage lights={frame < T.logo.from - 2 ? 0.06 : lights} dim={garageDim} />
      {inRange(T.hook) ? <Hook /> : null}
      {inRange(T.logo, 2) ? <LogoScene /> : null}
      {inRange(T.services, 6) ? <ServiceBackdrop /> : null}
      {inRange(T.services) || inRange(T.cars) ? (
        <Header opacity={interpolate(frame, [T.services.from, T.services.from + 12, T.cars.to - 8, T.cars.to], [0, 1, 1, 0], clamp)} />
      ) : null}
      {inRange(T.usta) ? <Usta /> : null}
      {inRange(T.services) ? <Services /> : null}
      {inRange(T.cars) ? <Cars /> : null}
      {inRange(T.insta) ? <Insta /> : null}
      {inRange(T.cta) ? <Cta /> : null}
      {withAudio ? <Audio src={staticFile('servis/soundtrack_mix.wav')} /> : null}
    </AbsoluteFill>
  );
};

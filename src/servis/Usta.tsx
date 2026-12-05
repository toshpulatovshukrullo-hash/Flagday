import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from 'remotion';
import { Glyph } from './Icons';
import { COLORS, INFO, S_FPS, S_W, T } from './timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const FONT = 'Montserrat, sans-serif';
const ease = Easing.bezier(0.22, 1, 0.36, 1);

/** The mechanic as a cut-out (public/servis/usta.png) standing in the garage in front of a neon halo. */
export const Usta: React.FC = () => {
  const f = useCurrentFrame() - T.usta.from;
  const dur = T.usta.to - T.usta.from;
  const rise = spring({ frame: f, fps: S_FPS, config: { damping: 16, mass: 1 } });
  const zoom = interpolate(f, [0, dur], [1.05, 1.0]);
  const out = interpolate(f, [dur - 9, dur], [1, 0], clamp);
  const plate = interpolate(f, [12, 24], [0, 1], { ...clamp, easing: ease });
  const halo = interpolate(f, [0, 14], [0, 1], { ...clamp, easing: ease });
  const PH = 1120; // person height on screen (source 817×938)
  const PW = (PH * 817) / 938;
  const badges: { icon: 'diag' | 'bolt' | 'snow'; t: string }[] = [
    { icon: 'diag', t: 'Diagnostika' },
    { icon: 'bolt', t: 'Avto elektrik' },
    { icon: 'snow', t: 'Konditsioner' },
  ];
  return (
    <AbsoluteFill style={{ opacity: out, transform: `translateY(${(1 - out) * -50}px)` }}>
      <div style={{ position: 'absolute', top: 230, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontStyle: 'italic', fontSize: 40, letterSpacing: 2, opacity: plate }}>
        <span style={{ display: 'inline-block', padding: '12px 30px', borderRadius: 50, background: 'rgba(4,8,18,0.88)', border: `2px solid ${COLORS.blue}`, boxShadow: '0 0 24px rgba(31,123,255,0.5)', color: '#fff' }}>
          MASHINANGIZ <span style={{ color: COLORS.blueHi }}>ISHONCHLI QO‘LLARDA</span>
        </span>
      </div>

      {/* neon halo behind the mechanic */}
      <svg width={S_W} height={1000} style={{ position: 'absolute', top: 330, left: 0, opacity: halo, overflow: 'visible' }}>
        <defs>
          <radialGradient id="usta-halo" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#2a6bff" stopOpacity="0.55" />
            <stop offset="0.6" stopColor="#123a8a" stopOpacity="0.25" />
            <stop offset="1" stopColor="#000" stopOpacity="0" />
          </radialGradient>
          <filter id="usta-g" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="12" /></filter>
        </defs>
        <circle cx={S_W / 2 - 40} cy={420} r={520} fill="url(#usta-halo)" />
        <circle cx={S_W / 2 - 40} cy={420} r={360 * (0.8 + 0.2 * halo)} fill="none" stroke={COLORS.blue} strokeWidth={14} filter="url(#usta-g)" />
        <circle cx={S_W / 2 - 40} cy={420} r={360 * (0.8 + 0.2 * halo)} fill="none" stroke="#9fd0ff" strokeWidth={4} />
        <g transform={`rotate(${f * 1.6} ${S_W / 2 - 40} 420)`}>
          <circle cx={S_W / 2 - 40} cy={420} r={400} fill="none" stroke={COLORS.cyan} strokeWidth={4} strokeDasharray="90 40 14 40" opacity={0.7} />
        </g>
        <g transform={`rotate(${-f * 1.1} ${S_W / 2 - 40} 420)`}>
          <circle cx={S_W / 2 - 40} cy={420} r={330} fill="none" stroke={COLORS.red} strokeWidth={3} strokeDasharray="4 24" opacity={0.6} />
        </g>
      </svg>

      {/* the mechanic */}
      <Img src={staticFile('servis/usta.png')} style={{
        position: 'absolute', left: 30, top: 330 + (1 - rise) * 260, width: PW, height: PH, opacity: rise,
        transform: `scale(${zoom})`, transformOrigin: '50% 100%',
        filter: 'drop-shadow(0 0 22px rgba(31,123,255,0.55)) drop-shadow(0 20px 40px rgba(0,0,0,0.7))',
        WebkitMaskImage: 'linear-gradient(180deg, #000 0%, #000 78%, rgba(0,0,0,0) 100%)',
      }} />

      {/* name plate */}
      <div style={{ position: 'absolute', top: 1310, width: '100%', textAlign: 'center', fontFamily: FONT, opacity: plate, transform: `translateY(${(1 - plate) * 30}px)` }}>
        <div style={{ fontWeight: 900, fontStyle: 'italic', fontSize: 80, color: '#fff', textShadow: `0 0 26px ${COLORS.blue}, 0 6px 0 #0b2a66` }}>{INFO.master}</div>
        <div style={{ display: 'inline-block', marginTop: 10, transform: 'skewX(-12deg)', background: COLORS.blue, padding: '8px 30px', boxShadow: `0 0 24px ${COLORS.blue}` }}>
          <div style={{ transform: 'skewX(12deg)', fontWeight: 800, fontSize: 38, color: '#fff', letterSpacing: 3 }}>PROFESSIONAL MUTAXASSIS</div>
        </div>
      </div>

      {/* badges */}
      <div style={{ position: 'absolute', top: 1560, width: '100%', display: 'flex', justifyContent: 'center', gap: 24 }}>
        {badges.map((b, i) => {
          const p = interpolate(f, [22 + i * 6, 34 + i * 6], [0, 1], { ...clamp, easing: ease });
          return (
            <div key={b.t} style={{
              width: 300, padding: '22px 10px', borderRadius: 26, textAlign: 'center', background: 'rgba(10,25,60,0.78)',
              border: `2px solid ${COLORS.blue}`, boxShadow: '0 0 20px rgba(31,123,255,0.45)', opacity: p, transform: `translateY(${(1 - p) * 40}px)`,
            }}>
              <Glyph name={b.icon} size={64} color="#e6f2ff" glow={0.9} stroke={1.6} />
              <div style={{ marginTop: 8, fontFamily: FONT, fontWeight: 800, fontSize: 32, color: '#fff' }}>{b.t}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

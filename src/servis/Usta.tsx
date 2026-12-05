import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from 'remotion';
import { Glyph } from './Icons';
import { COLORS, INFO, S_FPS, S_W, T } from './timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const FONT = 'Montserrat, sans-serif';
const ease = Easing.bezier(0.22, 1, 0.36, 1);

/** The mechanic: photo in a neon frame with a slow push-in, name plate and three trust badges. */
export const Usta: React.FC = () => {
  const f = useCurrentFrame() - T.usta.from;
  const dur = T.usta.to - T.usta.from;
  const pop = spring({ frame: f, fps: S_FPS, config: { damping: 14, mass: 0.9 } });
  const zoom = interpolate(f, [0, dur], [1.12, 1.0]);
  const out = interpolate(f, [dur - 9, dur], [1, 0], clamp);
  const plate = interpolate(f, [10, 22], [0, 1], { ...clamp, easing: ease });
  const sweep = interpolate(f, [6, 30], [-0.3, 1.3], clamp);
  const FW = 800;
  const FH = 920;
  const badges: { icon: 'diag' | 'bolt' | 'snow'; t: string }[] = [
    { icon: 'diag', t: 'Diagnostika' },
    { icon: 'bolt', t: 'Avto elektrik' },
    { icon: 'snow', t: 'Konditsioner' },
  ];
  return (
    <AbsoluteFill style={{ opacity: out, transform: `translateY(${(1 - out) * -50}px)` }}>
      <div style={{ position: 'absolute', top: 250, width: '100%', textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontStyle: 'italic', fontSize: 40, color: COLORS.text2, letterSpacing: 2, opacity: plate }}>
        <span style={{ display: 'inline-block', padding: '12px 30px', borderRadius: 50, background: 'rgba(4,8,18,0.88)', border: `2px solid ${COLORS.blue}`, boxShadow: '0 0 24px rgba(31,123,255,0.5)', color: '#fff' }}>
          MASHINANGIZ <span style={{ color: COLORS.blueHi }}>ISHONCHLI QO‘LLARDA</span>
        </span>
      </div>
      {/* framed photo */}
      <div style={{
        position: 'absolute', left: S_W / 2 - FW / 2, top: 350, width: FW, height: FH, borderRadius: 44, overflow: 'hidden',
        transform: `scale(${0.85 + 0.15 * pop})`, opacity: pop,
        boxShadow: `0 0 0 5px ${COLORS.blue}, 0 0 60px ${COLORS.blue}, 0 30px 80px rgba(0,0,0,0.8)`,
      }}>
        <Img src={staticFile('servis/usta.jpg')} style={{
          position: 'absolute', width: FH * 1.0, height: FH * 1.0, left: (FW - FH) / 2, top: 0,
          objectFit: 'cover', transform: `scale(${zoom})`, transformOrigin: '50% 30%',
        }} />
        {/* cool grade + bottom fade */}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(10,30,80,0.10) 0%, rgba(4,7,14,0) 45%, rgba(4,7,14,0.92) 100%)' }} />
        {/* light sweep */}
        <div style={{
          position: 'absolute', top: -200, bottom: -200, width: 160, left: sweep * FW,
          background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.28), transparent)', transform: 'rotate(18deg)',
        }} />
        {/* name plate */}
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 44, textAlign: 'center', fontFamily: FONT, opacity: plate, transform: `translateY(${(1 - plate) * 30}px)` }}>
          <div style={{ fontWeight: 900, fontStyle: 'italic', fontSize: 70, color: '#fff', textShadow: '0 4px 20px rgba(0,0,0,0.9)' }}>{INFO.master}</div>
          <div style={{ display: 'inline-block', marginTop: 10, transform: 'skewX(-12deg)', background: COLORS.blue, padding: '8px 28px', boxShadow: `0 0 24px ${COLORS.blue}` }}>
            <div style={{ transform: 'skewX(12deg)', fontWeight: 800, fontSize: 36, color: '#fff', letterSpacing: 3 }}>AVTO DIAGNOST USTA</div>
          </div>
        </div>
      </div>
      {/* badges */}
      <div style={{ position: 'absolute', top: 1330, width: '100%', display: 'flex', justifyContent: 'center', gap: 24 }}>
        {badges.map((b, i) => {
          const p = interpolate(f, [22 + i * 6, 34 + i * 6], [0, 1], { ...clamp, easing: ease });
          return (
            <div key={b.t} style={{
              width: 300, padding: '26px 10px', borderRadius: 26, textAlign: 'center', background: 'rgba(10,25,60,0.78)',
              border: `2px solid ${COLORS.blue}`, boxShadow: '0 0 20px rgba(31,123,255,0.45)', opacity: p, transform: `translateY(${(1 - p) * 40}px)`,
            }}>
              <Glyph name={b.icon} size={72} color="#e6f2ff" glow={0.9} stroke={1.6} />
              <div style={{ marginTop: 10, fontFamily: FONT, fontWeight: 800, fontSize: 32, color: '#fff' }}>{b.t}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

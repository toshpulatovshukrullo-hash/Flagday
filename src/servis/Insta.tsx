import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from 'remotion';
import { Glyph, GlyphName } from './Icons';
import { COLORS, INFO, S_FPS, S_W, T } from './timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const FONT = 'Montserrat, sans-serif';
const ease = Easing.bezier(0.22, 1, 0.36, 1);
const IG_GRAD = 'linear-gradient(45deg, #feda75, #fa7e1e, #d62976, #962fbf, #4f5bd5)';

const fmt = (n: number) => Math.round(n).toLocaleString('en-US').replace(/,/g, ' ');

/** Animated Instagram-style profile screen of @termez_avtodiyagnostika with a "Follow" tap. */
export const Insta: React.FC = () => {
  const f = useCurrentFrame() - T.insta.from;
  const dur = T.insta.to - T.insta.from;
  const phoneIn = spring({ frame: f, fps: S_FPS, config: { damping: 15, mass: 0.9 } });
  const out = interpolate(f, [dur - 8, dur], [1, 0], clamp);
  const count = interpolate(f, [12, 42], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const ringSpin = f * 4;

  // tap on Follow
  const TAP = 66;
  const handP = interpolate(f, [46, TAP], [0, 1], { ...clamp, easing: ease });
  const press = interpolate(f, [TAP - 2, TAP, TAP + 4], [1, 0.92, 1], clamp);
  const followed = f >= TAP;
  const ripple = interpolate(f, [TAP, TAP + 14], [0, 1], clamp);
  const heart = spring({ frame: f - TAP - 2, fps: S_FPS, config: { damping: 8 } });

  const PW = 860;
  const PX = S_W / 2 - PW / 2;
  const PY = 330;

  const bio: { icon: GlyphName; t: string }[] = [
    { icon: 'pin', t: 'Termez | Surxon' },
    { icon: 'diag', t: 'Diagnostika' },
    { icon: 'bolt', t: 'Avto Elektrik' },
    { icon: 'code', t: 'Programma Xizmati' },
    { icon: 'snow', t: 'Konditsioner Xizmati' },
    { icon: 'phone', t: INFO.phone },
  ];
  const tiles = ['matiz', 'cobalt', 'tracker', 'gentra', 'spark', 'captiva'];

  return (
    <AbsoluteFill style={{ opacity: out }}>
      <div style={{ position: 'absolute', top: 150, width: '100%', textAlign: 'center', fontFamily: FONT, opacity: phoneIn }}>
        <div style={{ fontWeight: 900, fontStyle: 'italic', fontSize: 64, color: '#fff', textShadow: '0 0 24px rgba(214,41,118,0.6)' }}>
          Instagram’da kuzating!
        </div>
      </div>

      {/* phone */}
      <div style={{
        position: 'absolute', left: PX, top: PY, width: PW, height: 1380, borderRadius: 70, background: '#000',
        border: '10px solid #1b2333', boxShadow: `0 0 0 3px #3a4660, 0 0 70px rgba(214,41,118,0.35), 0 0 120px rgba(31,123,255,0.35)`,
        transform: `translateY(${(1 - phoneIn) * 300}px) scale(${0.9 + 0.1 * phoneIn})`, overflow: 'hidden', fontFamily: FONT, color: '#fff',
      }}>
        {/* top bar */}
        <div style={{ display: 'flex', alignItems: 'center', padding: '44px 40px 10px', gap: 20 }}>
          <span style={{ fontSize: 40, fontWeight: 300 }}>←</span>
          <span style={{ fontSize: 38, fontWeight: 800, flex: 1 }}>{INFO.igUser}</span>
          <span style={{ fontSize: 40 }}>⋮</span>
        </div>
        {/* avatar + stats */}
        <div style={{ display: 'flex', alignItems: 'center', padding: '24px 40px 10px', gap: 34 }}>
          <div style={{ position: 'relative', width: 200, height: 200, flexShrink: 0 }}>
            <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: IG_GRAD, transform: `rotate(${ringSpin}deg)` }} />
            <div style={{ position: 'absolute', inset: 8, borderRadius: '50%', background: '#000' }} />
            <div style={{ position: 'absolute', inset: 16, borderRadius: '50%', overflow: 'hidden' }}>
              <Img src={staticFile('servis/usta.jpg')} style={{ width: 420, height: 420, marginLeft: -140, marginTop: -30 }} />
            </div>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 36, fontWeight: 800, marginBottom: 14 }}>{INFO.master}</div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              {[
                [INFO.posts, 'posts'], [INFO.followers + (followed ? 1 : 0), 'followers'], [INFO.following, 'following'],
              ].map(([n, l], i) => (
                <div key={i}>
                  <div style={{ fontSize: 46, fontWeight: 800, color: i === 1 && followed ? COLORS.blueHi : '#fff' }}>
                    {i === 1 && followed ? fmt(Number(n)) : fmt(Number(n) * count)}
                  </div>
                  <div style={{ fontSize: 30, fontWeight: 500, color: '#d8dbe3' }}>{l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
        {/* bio */}
        <div style={{ padding: '12px 40px 0' }}>
          <div style={{ fontSize: 30, color: '#9aa3b5', fontWeight: 600, marginBottom: 6 }}>Blogger</div>
          {bio.map((b, i) => {
            const p = interpolate(f, [14 + i * 4, 24 + i * 4], [0, 1], { ...clamp, easing: ease });
            return (
              <div key={b.t} style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 34, fontWeight: 600, lineHeight: 1.45, opacity: p, transform: `translateX(${(1 - p) * 30}px)` }}>
                <Glyph name={b.icon} size={36} color={COLORS.blueHi} glow={0.4} stroke={2} /> {b.t}
              </div>
            );
          })}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 32, fontWeight: 700, color: '#7fb2ff', marginTop: 6 }}>
            <Glyph name="tg" size={34} color="#7fb2ff" glow={0} stroke={2} /> t.me/{INFO.telegram.replace('@', '')}
          </div>
        </div>
        {/* buttons */}
        <div style={{ display: 'flex', gap: 16, padding: '30px 40px 20px' }}>
          <div style={{
            position: 'relative', flex: 1, height: 84, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 36, fontWeight: 800, background: followed ? '#262b36' : '#0095f6', transform: `scale(${press})`,
            boxShadow: followed ? 'none' : '0 0 30px rgba(0,149,246,0.6)', overflow: 'visible',
          }}>
            {followed ? 'Following ✓' : 'Follow'}
            {ripple > 0 && ripple < 1 ? (
              <div style={{ position: 'absolute', left: '50%', top: '50%', width: 400 * ripple, height: 400 * ripple, marginLeft: -200 * ripple, marginTop: -200 * ripple, borderRadius: '50%', border: '4px solid #7fd0ff', opacity: 1 - ripple }} />
            ) : null}
          </div>
          <div style={{ flex: 1, height: 84, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, fontWeight: 800, background: '#262b36' }}>
            Message
          </div>
        </div>
        {/* reels grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4, marginTop: 10 }}>
          {tiles.map((t, i) => {
            const p = interpolate(f, [20 + i * 3, 30 + i * 3], [0, 1], clamp);
            return (
              <div key={t} style={{ height: 300, background: 'radial-gradient(circle at 50% 60%, #1d3b78, #070c18)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p, position: 'relative' }}>
                <Img src={staticFile(`servis/cars/${t}.png`)} style={{ width: '92%' }} />
                <div style={{ position: 'absolute', left: 14, bottom: 10, fontSize: 24, fontWeight: 700 }}>▷ {fmt([2349, 2141, 1612, 1893, 1813, 1908][i])}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* tapping finger */}
      <div style={{
        position: 'absolute', left: PX + 220 + (1 - handP) * 300, top: PY + 900 + (1 - handP) * 500, opacity: handP * (followed ? interpolate(f, [TAP + 10, TAP + 20], [1, 0], clamp) : 1),
        width: 90, height: 90, borderRadius: '50%', background: 'rgba(255,255,255,0.85)', boxShadow: '0 0 0 10px rgba(255,255,255,0.25), 0 10px 30px rgba(0,0,0,0.5)',
        transform: `scale(${f >= TAP - 2 && f < TAP + 4 ? 0.8 : 1})`,
      }} />
      {/* heart burst */}
      {followed ? (
        <div style={{ position: 'absolute', left: PX + 150, top: PY + 760 - heart * 120, fontSize: 110, color: '#ff3b6b', opacity: interpolate(f, [TAP + 12, TAP + 30], [1, 0], clamp), transform: `scale(${heart})`, textShadow: '0 0 30px #ff3b6b' }}>
          ♥
        </div>
      ) : null}

      <div style={{ position: 'absolute', top: 1745, width: '100%', display: 'flex', justifyContent: 'center', opacity: phoneIn }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '14px 36px', borderRadius: 60, background: IG_GRAD, boxShadow: '0 0 40px rgba(214,41,118,0.55)' }}>
          <Glyph name="insta" size={52} color="#fff" glow={0} stroke={2} />
          <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 44, color: '#fff' }}>{INFO.instagram}</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

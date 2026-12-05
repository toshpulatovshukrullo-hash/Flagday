import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { CARD_STARTS, S_H, S_W, SERVICES, T, cardLen } from './timeline';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const MONO = '"DejaVu Sans Mono", "Courier New", monospace';
const rnd = (k: number) => {
  const x = Math.sin(k * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/* ── 1. Kompyuter diagnostika: scanner screen, live engine signals, OBD codes, radar sweep ── */
const Diag: React.FC<{ f: number }> = ({ f }) => {
  const wave = (y0: number, amp: number, freq: number, speed: number, shape: 'ecg' | 'sin' | 'square') => {
    const pts: string[] = [];
    for (let x = 0; x <= S_W; x += 8) {
      const t = x / S_W * freq + f * speed;
      let v = Math.sin(t * Math.PI * 2);
      if (shape === 'square') v = v > 0 ? 1 : -1;
      if (shape === 'ecg') {
        const ph = t % 1;
        v = ph < 0.08 ? Math.sin(ph / 0.08 * Math.PI) * 2.4 : ph < 0.14 ? -Math.sin((ph - 0.08) / 0.06 * Math.PI) * 0.9 : Math.sin(ph * 18) * 0.12;
      }
      pts.push(`${x},${y0 - v * amp}`);
    }
    return pts.join(' ');
  };
  const codes = ['P0300  MISFIRE ......... OK', 'P0171  FUEL TRIM ....... OK', 'P0420  CATALYST ........ OK', 'P0118  COOLANT T ....... OK',
    'P0507  IDLE RPM ........ OK', 'U0100  ECM COMM ........ OK', 'P0335  CRANK SENSOR .... OK', 'B1000  ECU SELF-TEST .. OK'];
  const sweep = f * 4;
  return (
    <>
      <svg width={S_W} height={S_H} style={{ position: 'absolute' }}>
        <defs>
          <pattern id="dg-grid" width="54" height="54" patternUnits="userSpaceOnUse">
            <path d="M54 0H0V54" fill="none" stroke="#1d6b6a" strokeWidth="1" opacity="0.55" />
          </pattern>
          <radialGradient id="dg-sw" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#38ffd0" stopOpacity="0.35" />
            <stop offset="1" stopColor="#38ffd0" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width={S_W} height={S_H} fill="url(#dg-grid)" />
        {/* radar sweep behind the medallion */}
        <g transform={`translate(${S_W / 2} 700)`}>
          {[260, 360, 460].map((r) => <circle key={r} r={r} fill="none" stroke="#2bd9b0" strokeOpacity={0.25} strokeWidth={2} />)}
          <path d={`M0 0 L${Math.cos(sweep * Math.PI / 180) * 470} ${Math.sin(sweep * Math.PI / 180) * 470} A470 470 0 0 0 ${Math.cos((sweep - 40) * Math.PI / 180) * 470} ${Math.sin((sweep - 40) * Math.PI / 180) * 470} Z`} fill="url(#dg-sw)" />
        </g>
        {/* engine signals */}
        <polyline points={wave(1770, 40, 3, 0.03, 'ecg')} fill="none" stroke="#38ffd0" strokeWidth={4} opacity={0.75} />
        <polyline points={wave(1850, 22, 9, 0.05, 'sin')} fill="none" stroke="#38d6ff" strokeWidth={3} opacity={0.55} />
        <polyline points={wave(1890, 14, 6, 0.04, 'square')} fill="none" stroke="#ffb020" strokeWidth={3} opacity={0.5} />
        <text x={40} y={1715} fontFamily={MONO} fontSize={26} fill="#38ffd0" opacity={0.8}>RPM {Math.round(820 + Math.sin(f / 6) * 40)}   O2 {(0.45 + Math.sin(f / 4) * 0.3).toFixed(2)}V   MAP 34kPa</text>
      </svg>
      {/* OBD code list scrolling at the sides */}
      {[0, 1].map((side) => (
        <div key={side} style={{ position: 'absolute', top: 260, [side ? 'right' : 'left']: 24, width: 230, height: 760, overflow: 'hidden', fontFamily: MONO, fontSize: 19, lineHeight: '34px', color: '#4fe8c4', opacity: 0.55 }}>
          <div style={{ transform: `translateY(${-((f * 1.6 + side * 120) % (codes.length * 34))}px)` }}>
            {[...codes, ...codes, ...codes].map((c, k) => <div key={k} style={{ whiteSpace: 'nowrap' }}>{side ? c.slice(0, 6) + ' ✓' : c.slice(0, 15)}</div>)}
          </div>
        </div>
      ))}
    </>
  );
};

/* ── 2. Avto elektrik: circuit traces with running current, battery, sparks ── */
const Elektrik: React.FC<{ f: number }> = ({ f }) => {
  const traces: string[] = [];
  for (let k = 0; k < 16; k++) {
    const left = k % 2 === 0;
    const y = 240 + k * 95;
    const x0 = left ? -20 : S_W + 20;
    const x1 = left ? 120 + rnd(k) * 160 : S_W - 120 - rnd(k) * 160;
    const y1 = y + (rnd(k + 9) - 0.5) * 160;
    const x2 = left ? x1 + 60 : x1 - 60;
    traces.push(`M${x0} ${y} H${x1} L${x2} ${y1} H${left ? x2 + 80 : x2 - 80}`);
  }
  const flick = rnd(Math.floor(f / 3)) > 0.7 ? 1 : 0.35;
  return (
    <svg width={S_W} height={S_H} style={{ position: 'absolute' }}>
      <defs>
        <filter id="el-g" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" /></filter>
      </defs>
      {traces.map((d, k) => (
        <g key={k}>
          <path d={d} fill="none" stroke="#5a4a12" strokeWidth={5} opacity={0.7} />
          <path d={d} fill="none" stroke="#ffd23a" strokeWidth={4} strokeDasharray="26 420" strokeDashoffset={-(f * 14 + k * 70)} filter="url(#el-g)" />
          <path d={d} fill="none" stroke="#fff3b0" strokeWidth={2} strokeDasharray="26 420" strokeDashoffset={-(f * 14 + k * 70)} />
        </g>
      ))}
      {/* solder pads */}
      {traces.map((_, k) => {
        const left = k % 2 === 0;
        const x = left ? 200 + rnd(k) * 160 : S_W - 200 - rnd(k) * 160;
        return <circle key={k} cx={x} cy={240 + k * 95 + (rnd(k + 9) - 0.5) * 160} r={9} fill="#1a1406" stroke="#ffcf3a" strokeWidth={3} opacity={0.8} />;
      })}
      {/* battery */}
      <g transform="translate(70 1700)" opacity={0.85}>
        <rect width={190} height={120} rx={14} fill="#0d1220" stroke="#ffcf3a" strokeWidth={4} />
        <rect x={28} y={-18} width={34} height={18} fill="#ffcf3a" />
        <rect x={128} y={-18} width={34} height={18} fill="#ffcf3a" />
        <text x={95} y={78} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={44} fill="#ffe27a">12V</text>
      </g>
      <text x={S_W - 60} y={1800} textAnchor="end" fontFamily={MONO} fontSize={40} fontWeight={700} fill="#ffe27a" opacity={0.85}>
        {(13.9 + Math.sin(f / 5) * 0.3).toFixed(1)} V
      </text>
      {/* sparks */}
      {Array.from({ length: 10 }, (_, k) => {
        const life = (f + k * 7) % 22;
        const cx = 140 + rnd(k * 3 + Math.floor((f + k * 7) / 22)) * (S_W - 280);
        const cy = 260 + rnd(k * 5 + Math.floor((f + k * 7) / 22)) * 1300;
        const o = interpolate(life, [0, 3, 22], [0, 1, 0], clamp) * flick;
        return (
          <g key={k} opacity={o}>
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <line key={a} x1={cx} y1={cy} x2={cx + Math.cos((a + k * 20) * Math.PI / 180) * (8 + life * 2.5)} y2={cy + Math.sin((a + k * 20) * Math.PI / 180) * (8 + life * 2.5)} stroke="#fff6c0" strokeWidth={3} />
            ))}
          </g>
        );
      })}
    </svg>
  );
};

/* ── 3. Programma xizmati: code rain, ECU chip, flashing progress ── */
const Programma: React.FC<{ f: number; len: number }> = ({ f, len }) => {
  const cols = 22;
  const glyphs = '0123456789ABCDEF';
  const prog = interpolate(f, [4, len - 6], [0.12, 1], clamp);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', fontFamily: MONO, fontSize: 30, fontWeight: 700, opacity: 0.6 }}>
        {Array.from({ length: cols }, (_, c) => {
          const speed = 9 + rnd(c) * 12;
          const y = ((f * speed + rnd(c + 40) * S_H) % (S_H + 900)) - 900;
          return (
            <div key={c} style={{ position: 'absolute', left: c * (S_W / cols) + 6, top: y, lineHeight: '36px', width: 30, textAlign: 'center' }}>
              {Array.from({ length: 24 }, (_, r) => (
                <div key={r} style={{ color: r === 23 ? '#eaffff' : '#2fe7a0', opacity: (r + 1) / 24 * 0.75, textShadow: r === 23 ? '0 0 12px #2fe7a0' : undefined }}>
                  {glyphs[Math.floor(rnd(c * 31 + r * 7 + Math.floor(f / 4)) * 16)]}
                </div>
              ))}
            </div>
          );
        })}
      </div>
      {/* ECU chip pins framing the medallion */}
      <svg width={S_W} height={S_H} style={{ position: 'absolute' }}>
        <rect x={S_W / 2 - 300} y={400} width={600} height={600} rx={30} fill="rgba(3,14,12,0.75)" stroke="#2fe7a0" strokeWidth={3} opacity={0.8} />
        {Array.from({ length: 12 }, (_, k) => (
          <g key={k} stroke="#2fe7a0" strokeWidth={6} opacity={0.65}>
            <line x1={S_W / 2 - 260 + k * 47} y1={400} x2={S_W / 2 - 260 + k * 47} y2={360} />
            <line x1={S_W / 2 - 260 + k * 47} y1={1000} x2={S_W / 2 - 260 + k * 47} y2={1040} />
            <line x1={S_W / 2 - 300} y1={440 + k * 47} x2={S_W / 2 - 340} y2={440 + k * 47} />
            <line x1={S_W / 2 + 300} y1={440 + k * 47} x2={S_W / 2 + 340} y2={440 + k * 47} />
          </g>
        ))}
        {/* flashing progress */}
        <g transform={`translate(${S_W / 2 - 330} 1810)`}>
          <text x={0} y={-16} fontFamily={MONO} fontSize={28} fontWeight={700} fill="#8affd0">ECU FLASH  {Math.round(prog * 100)}%</text>
          <rect width={660} height={26} rx={13} fill="#062019" stroke="#2fe7a0" strokeWidth={2} />
          <rect width={660 * prog} height={26} rx={13} fill="#2fe7a0" />
        </g>
      </svg>
    </>
  );
};

/* ── 4. Konditsioner: frost, drifting snow, cold air flow, 18 °C ── */
const Konditsioner: React.FC<{ f: number }> = ({ f }) => {
  const flake = (cx: number, cy: number, r: number, rot: number, o: number, key: number) => (
    <g key={key} transform={`translate(${cx} ${cy}) rotate(${rot})`} opacity={o} stroke="#dff6ff" strokeWidth={Math.max(1.5, r / 9)} strokeLinecap="round">
      {[0, 60, 120].map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <line x1={-r} y1={0} x2={r} y2={0} />
          <line x1={r * 0.55} y1={0} x2={r * 0.8} y2={-r * 0.22} /><line x1={r * 0.55} y1={0} x2={r * 0.8} y2={r * 0.22} />
          <line x1={-r * 0.55} y1={0} x2={-r * 0.8} y2={-r * 0.22} /><line x1={-r * 0.55} y1={0} x2={-r * 0.8} y2={r * 0.22} />
        </g>
      ))}
    </g>
  );
  return (
    <svg width={S_W} height={S_H} style={{ position: 'absolute' }}>
      <defs>
        <linearGradient id="ac-frost" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bfefff" stopOpacity="0.32" />
          <stop offset="0.25" stopColor="#bfefff" stopOpacity="0" />
          <stop offset="0.8" stopColor="#bfefff" stopOpacity="0" />
          <stop offset="1" stopColor="#bfefff" stopOpacity="0.28" />
        </linearGradient>
      </defs>
      <rect width={S_W} height={S_H} fill="url(#ac-frost)" />
      {/* cold air streams from a vent */}
      {Array.from({ length: 9 }, (_, k) => {
        const y = 330 + k * 140;
        const ph = f * 0.12 + k;
        let d = `M-40 ${y}`;
        for (let x = 0; x <= S_W + 40; x += 40) d += ` L${x} ${y + Math.sin(x / 140 + ph) * 26}`;
        return <path key={k} d={d} fill="none" stroke="#9fe6ff" strokeWidth={3} strokeDasharray="120 90" strokeDashoffset={-f * 9} opacity={0.35} />;
      })}
      {/* drifting snow */}
      {Array.from({ length: 34 }, (_, k) => {
        const r = 6 + rnd(k) * 22;
        const x = (rnd(k + 3) * S_W + Math.sin(f / 20 + k) * 30 + f * 1.5) % S_W;
        const y = (rnd(k + 7) * S_H + f * (2 + r / 10)) % S_H;
        return flake(x, y, r, f * 2 + k * 30, 0.25 + rnd(k + 11) * 0.5, k);
      })}
      {/* frost crystals in the corners */}
      {flake(70, 270, 90, 10, 0.35, 100)}{flake(S_W - 80, 300, 70, -15, 0.3, 101)}
      {flake(90, S_H - 260, 80, 20, 0.3, 102)}{flake(S_W - 90, S_H - 280, 100, 5, 0.35, 103)}
      <text x={S_W - 70} y={1830} textAnchor="end" fontFamily="Montserrat, sans-serif" fontWeight={900} fontSize={84} fill="#dff6ff" opacity={0.85}>
        {Math.round(interpolate(f, [0, 30], [34, 18], { ...clamp, easing: Easing.out(Easing.cubic) }))}°C
      </text>
    </svg>
  );
};

/* ── 5. Benzin nasos: fuel pipes with flowing fuel, rising bubbles, fuel gauge, pressure ── */
const Nasos: React.FC<{ f: number }> = ({ f }) => {
  const pipes = [
    'M-20 330 H220 V640 H330', `M${S_W + 20} 380 H${S_W - 200} V820 H${S_W - 330}`,
    'M-20 1500 H170 V1450 H240', `M${S_W + 20} 1500 H${S_W - 170} V1450 H${S_W - 240}`,
  ];
  const needle = interpolate(f, [0, 40], [-70, 62], { ...clamp, easing: Easing.out(Easing.back(1.3)) });
  return (
    <svg width={S_W} height={S_H} style={{ position: 'absolute' }}>
      <defs>
        <linearGradient id="fu-glow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff9a1f" stopOpacity="0" />
          <stop offset="1" stopColor="#ff8a00" stopOpacity="0.3" />
        </linearGradient>
        <filter id="fu-g" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>
      </defs>
      <rect y={S_H * 0.55} width={S_W} height={S_H * 0.45} fill="url(#fu-glow)" />
      {pipes.map((d, k) => (
        <g key={k}>
          <path d={d} fill="none" stroke="#2a2f3a" strokeWidth={30} strokeLinejoin="round" />
          <path d={d} fill="none" stroke="#5c6474" strokeWidth={30} strokeLinejoin="round" strokeDasharray="2 58" />
          <path d={d} fill="none" stroke="#ff9a1f" strokeWidth={12} strokeLinejoin="round" strokeDasharray="34 22" strokeDashoffset={-f * 6} filter="url(#fu-g)" />
          <path d={d} fill="none" stroke="#ffd08a" strokeWidth={6} strokeLinejoin="round" strokeDasharray="34 22" strokeDashoffset={-f * 6} />
        </g>
      ))}
      {/* rising fuel bubbles */}
      {Array.from({ length: 26 }, (_, k) => {
        const r = 5 + rnd(k) * 14;
        const x = 60 + rnd(k + 5) * (S_W - 120);
        const y = S_H - ((f * (3 + rnd(k + 8) * 4) + rnd(k + 2) * 800) % 800);
        return <circle key={k} cx={x + Math.sin(f / 8 + k) * 10} cy={y} r={r} fill="none" stroke="#ffc36a" strokeWidth={2.5} opacity={0.45} />;
      })}
      {/* fuel gauge */}
      <g transform="translate(180 1830)">
        <path d="M-120 0 A120 120 0 0 1 120 0" fill="none" stroke="#3a3f4c" strokeWidth={16} />
        <path d="M-120 0 A120 120 0 0 1 120 0" fill="none" stroke="#ff9a1f" strokeWidth={16} strokeDasharray={`${Math.PI * 120 * interpolate(needle, [-70, 70], [0, 1])} 999`} />
        <text x={-128} y={44} fontFamily="Montserrat, sans-serif" fontWeight={800} fontSize={34} fill="#ff6a3a">E</text>
        <text x={110} y={44} fontFamily="Montserrat, sans-serif" fontWeight={800} fontSize={34} fill="#ffd08a">F</text>
        <line x1={0} y1={0} x2={0} y2={-104} stroke="#fff" strokeWidth={6} strokeLinecap="round" transform={`rotate(${needle})`} />
        <circle r={14} fill="#ff9a1f" />
      </g>
      <text x={S_W - 60} y={1830} textAnchor="end" fontFamily={MONO} fontSize={40} fontWeight={700} fill="#ffd08a" opacity={0.9}>
        {(interpolate(f, [0, 40], [0, 3.8], clamp)).toFixed(1)} bar
      </text>
    </svg>
  );
};

const TINT = ['rgba(2,22,24,0.72)', 'rgba(20,14,2,0.72)', 'rgba(1,16,10,0.75)', 'rgba(4,18,32,0.68)', 'rgba(24,10,0,0.72)'];

/** Full-screen, service-specific backdrop behind each service card (cross-fades on the card cuts). */
export const ServiceBackdrop: React.FC = () => {
  const f = useCurrentFrame() - T.services.from;
  return (
    <AbsoluteFill>
      {SERVICES.map((_, i) => {
        const len = cardLen(i);
        const local = f - CARD_STARTS[i];
        const last = i === SERVICES.length - 1;
        const o = interpolate(local, last ? [-6, 4, len - 10, len] : [-6, 4, len - 4, len + 6], [0, 1, 1, 0], clamp);
        if (o <= 0) return null;
        const Scene = [Diag, Elektrik, Programma, Konditsioner, Nasos][i] as React.FC<{ f: number; len: number }>;
        return (
          <AbsoluteFill key={i} style={{ opacity: o, background: TINT[i] }}>
            <Scene f={Math.max(0, local + 6)} len={len} />
            {/* keep the centre calm so the medallion and title read clearly */}
            <AbsoluteFill style={{ background: 'radial-gradient(ellipse 62% 42% at 50% 52%, rgba(4,7,14,0.62), rgba(4,7,14,0) 100%)' }} />
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};

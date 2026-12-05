import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { COLORS, S_H, S_W } from './timeline';

/**
 * Dark service garage drawn in perspective (pure SVG, no external images):
 * ceiling LED panels, blue neon accents, tiled glossy floor with light reflections, haze and dust.
 * `lights` 0..1 switches the panels on one by one (front to back).
 */
const F = 1000; // focal length in px
const CX = S_W / 2;
const CY = 820; // horizon

type P3 = [number, number, number];
function proj([x, y, z]: P3, camX: number, camY: number): [number, number] {
  return [CX + (F * (x - camX)) / z, CY - (F * (y - camY)) / z];
}
const poly = (pts: P3[], camX: number, camY: number) =>
  pts.map((p) => proj(p, camX, camY).map((v) => v.toFixed(1)).join(',')).join(' ');

const FLOOR = -1.7;
const CEIL = 2.6;
const WALL = 3.4;
const BACK = 16;

export const Garage: React.FC<{ lights: number; dim?: number }> = ({ lights, dim = 1 }) => {
  const frame = useCurrentFrame();
  const camX = Math.sin(frame / 90) * 0.12;
  const camY = 0.1 + Math.sin(frame / 130) * 0.04;
  const P = (pts: P3[]) => poly(pts, camX, camY);

  // ceiling LED panels: 2 rows × 6 deep
  const panels: { pts: P3[]; on: number; refl: P3[] }[] = [];
  for (let row = 0; row < 2; row++) {
    const x0 = row === 0 ? -1.9 : 1.1;
    for (let k = 0; k < 6; k++) {
      const z0 = 2.2 + k * 2.3;
      const z1 = z0 + 1.5;
      const idx = k * 2 + row;
      const on = interpolate(lights * 14 - idx, [0, 1.2], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
      const flicker = on > 0 && on < 1 ? (Math.sin(idx * 7.1 + frame * 2.3) > 0 ? 1 : 0.35) : 1;
      panels.push({
        pts: [[x0, CEIL, z0], [x0 + 0.8, CEIL, z0], [x0 + 0.8, CEIL, z1], [x0, CEIL, z1]],
        refl: [[x0, FLOOR, z0], [x0 + 0.8, FLOOR, z0], [x0 + 0.8, FLOOR, z1], [x0, FLOOR, z1]],
        on: on * flicker,
      });
    }
  }

  // floor tile grid
  const gridLines: string[] = [];
  for (let x = -WALL; x <= WALL + 0.01; x += 0.85) {
    const [a, b] = [proj([x, FLOOR, 1.2], camX, camY), proj([x, FLOOR, BACK], camX, camY)];
    gridLines.push(`M${a[0]},${a[1]}L${b[0]},${b[1]}`);
  }
  for (let z = 1.6; z <= BACK; z *= 1.16) {
    const [a, b] = [proj([-WALL, FLOOR, z], camX, camY), proj([WALL, FLOOR, z], camX, camY)];
    gridLines.push(`M${a[0]},${a[1]}L${b[0]},${b[1]}`);
  }

  const L = lights;
  const neon = interpolate(lights, [0.55, 0.9], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // dust motes
  const motes = Array.from({ length: 46 }, (_, i) => {
    const s = Math.sin(i * 91.7) * 43758.5453;
    const r = s - Math.floor(s);
    const s2 = Math.sin(i * 17.3) * 12345.678;
    const r2 = s2 - Math.floor(s2);
    const x = ((r * S_W + frame * (0.3 + r2 * 0.6)) % (S_W + 40)) - 20;
    const y = (r2 * S_H - frame * (0.4 + r * 0.5) + S_H * 4) % S_H;
    return { x, y, rad: 1 + r * 2.6, o: 0.15 + r2 * 0.35 };
  });

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bg, opacity: dim }}>
      <svg width={S_W} height={S_H} viewBox={`0 0 ${S_W} ${S_H}`}>
        <defs>
          <linearGradient id="g-back" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0b1428" />
            <stop offset="1" stopColor="#060a14" />
          </linearGradient>
          <linearGradient id="g-floor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0a1220" />
            <stop offset="1" stopColor="#03050a" />
          </linearGradient>
          <linearGradient id="g-wall" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#060b16" />
            <stop offset="1" stopColor="#0c1730" />
          </linearGradient>
          <radialGradient id="g-haze" cx="0.5" cy="0.43" r="0.55">
            <stop offset="0" stopColor="#2a6bff" stopOpacity="0.32" />
            <stop offset="0.5" stopColor="#123a8a" stopOpacity="0.12" />
            <stop offset="1" stopColor="#000" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="g-vig" cx="0.5" cy="0.5" r="0.75">
            <stop offset="0.55" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.85" />
          </radialGradient>
          <filter id="f-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
          <filter id="f-soft" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="22" />
          </filter>
        </defs>

        {/* room shell */}
        <polygon points={P([[-WALL, CEIL, BACK], [WALL, CEIL, BACK], [WALL, FLOOR, BACK], [-WALL, FLOOR, BACK]])} fill="url(#g-back)" />
        <polygon points={P([[-WALL, CEIL, 1], [-WALL, CEIL, BACK], [-WALL, FLOOR, BACK], [-WALL, FLOOR, 1]])} fill="url(#g-wall)" />
        <polygon points={P([[WALL, CEIL, 1], [WALL, CEIL, BACK], [WALL, FLOOR, BACK], [WALL, FLOOR, 1]])} fill="#08101f" />
        <polygon points={P([[-WALL, CEIL, 1], [WALL, CEIL, 1], [WALL, CEIL, BACK], [-WALL, CEIL, BACK]])} fill="#05080f" />
        <polygon points={P([[-WALL, FLOOR, 1], [WALL, FLOOR, 1], [WALL, FLOOR, BACK], [-WALL, FLOOR, BACK]])} fill="url(#g-floor)" />

        {/* floor tiles */}
        <path d={gridLines.join('')} stroke="#1b2c4a" strokeWidth={1.4} opacity={0.35 + 0.45 * L} />

        {/* back-wall shutter door slats */}
        {Array.from({ length: 9 }, (_, i) => {
          const y = FLOOR + 0.15 + i * 0.3;
          const [a, b] = [proj([-1.6, y, BACK], camX, camY), proj([1.6, y, BACK], camX, camY)];
          return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#16233d" strokeWidth={2} opacity={0.4 + 0.5 * L} />;
        })}

        {/* neon accents: back wall bar + vertical wall strips */}
        <g opacity={neon}>
          {(() => {
            const pts = P([[-2.4, 1.7, BACK - 0.01], [2.4, 1.7, BACK - 0.01], [2.4, 1.62, BACK - 0.01], [-2.4, 1.62, BACK - 0.01]]);
            return (
              <>
                <polygon points={pts} fill={COLORS.blue} filter="url(#f-glow)" />
                <polygon points={pts} fill="#bfe0ff" />
              </>
            );
          })()}
          {[3.5, 7, 10.5, 14].flatMap((z) =>
            [-WALL + 0.01, WALL - 0.01].map((x) => {
              const pts = P([[x, CEIL - 0.3, z], [x, CEIL - 0.3, z + 0.12], [x, FLOOR + 0.3, z + 0.12], [x, FLOOR + 0.3, z]]);
              return (
                <g key={`${x}-${z}`}>
                  <polygon points={pts} fill={COLORS.blue} filter="url(#f-glow)" />
                  <polygon points={pts} fill="#9fd0ff" />
                </g>
              );
            }),
          )}
          {/* red accent strip at floor level, back wall */}
          {(() => {
            const pts = P([[-2.4, FLOOR + 0.06, BACK - 0.01], [2.4, FLOOR + 0.06, BACK - 0.01], [2.4, FLOOR + 0.02, BACK - 0.01], [-2.4, FLOOR + 0.02, BACK - 0.01]]);
            return (
              <>
                <polygon points={pts} fill={COLORS.red} filter="url(#f-glow)" />
                <polygon points={pts} fill="#ff8a93" />
              </>
            );
          })()}
        </g>

        {/* floor reflections of the ceiling panels */}
        {panels.map((p, i) => (
          <polygon key={`r${i}`} points={P(p.refl)} fill="#9cc6ff" opacity={p.on * 0.22} filter="url(#f-soft)" />
        ))}

        {/* ceiling LED panels */}
        {panels.map((p, i) => (
          <g key={`p${i}`}>
            <polygon points={P(p.pts)} fill="#7fb6ff" opacity={p.on * 0.9} filter="url(#f-glow)" />
            <polygon points={P(p.pts)} fill={p.on > 0.05 ? '#eaf4ff' : '#121a2a'} opacity={0.25 + 0.75 * p.on} />
          </g>
        ))}

        {/* volumetric haze + dust */}
        <rect width={S_W} height={S_H} fill="url(#g-haze)" opacity={0.25 + 0.75 * L} />
        {motes.map((m, i) => (
          <circle key={i} cx={m.x} cy={m.y} r={m.rad} fill="#cfe4ff" opacity={m.o * L} />
        ))}
        <rect width={S_W} height={S_H} fill="url(#g-vig)" />
      </svg>
    </AbsoluteFill>
  );
};

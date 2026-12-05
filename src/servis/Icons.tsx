import React from 'react';

/** Hand-drawn line icons (24×24 grid, stroke-based) rendered as neon glyphs. */
export type GlyphName =
  | 'diag' | 'bolt' | 'code' | 'snow' | 'fuel' | 'engine' | 'phone' | 'pin' | 'insta' | 'tg';

const paths: Record<GlyphName, React.ReactNode> = {
  // magnifier with a diagnostic pulse inside
  diag: (
    <>
      <circle cx="10" cy="10" r="6.8" />
      <path d="M15 15l5.6 5.6" />
      <path d="M5.6 10.2h2.1l1.3-2.6 2 5 1.4-2.4h2" />
    </>
  ),
  bolt: <path d="M13.5 2.5L5 13.5h6l-1.5 8 8.5-11h-6z" strokeLinejoin="round" />,
  code: (
    <>
      <rect x="3.5" y="4.5" width="17" height="11" rx="1.4" />
      <path d="M1.8 19.5h20.4" />
      <path d="M9.5 8l-2.3 2 2.3 2M14.5 8l2.3 2-2.3 2M12.9 7.4l-1.8 5.2" />
    </>
  ),
  snow: (
    <>
      <path d="M12 2.5v19M3.8 7.25l16.4 9.5M3.8 16.75l16.4-9.5" />
      <path d="M9.6 3.9L12 6.2l2.4-2.3M9.6 20.1L12 17.8l2.4 2.3" />
      <path d="M4 10.4l3.2-.9-.8-3.2M20 13.6l-3.2.9.8 3.2M4 13.6l3.2.9-.8 3.2M20 10.4l-3.2-.9.8-3.2" />
    </>
  ),
  fuel: (
    <>
      <rect x="3.5" y="3" width="10" height="18" rx="1.5" />
      <path d="M5.8 6h5.4v4.2H5.8z" />
      <path d="M2 21h13" />
      <path d="M13.5 9h2.2a1.6 1.6 0 0 1 1.6 1.6v6.6a1.4 1.4 0 0 0 2.8 0V8.4L17.5 5.6" />
    </>
  ),
  // generic check-engine glyph
  engine: (
    <>
      <path d="M6.5 8.5h3V6.5h5v2h2.5l1.5 2h2v6h-2l-1.5 2H9l-2.5-2.5H4.5v-1.8H2.8v-3.4h1.7V8.5z" strokeLinejoin="round" />
      <path d="M9.5 6.5h5" />
    </>
  ),
  phone: (
    <path d="M6.6 3.2l2.6-.4 1.6 4.2-2 1.4a11 11 0 0 0 6.8 6.8l1.4-2 4.2 1.6-.4 2.6a2.4 2.4 0 0 1-2.6 2A16.6 16.6 0 0 1 4.6 5.8a2.4 2.4 0 0 1 2-2.6z" strokeLinejoin="round" />
  ),
  pin: (
    <>
      <path d="M12 21.5s-6.5-6.2-6.5-11.3a6.5 6.5 0 0 1 13 0c0 5.1-6.5 11.3-6.5 11.3z" strokeLinejoin="round" />
      <circle cx="12" cy="10" r="2.4" />
    </>
  ),
  insta: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.3" cy="6.7" r=".6" fill="currentColor" />
    </>
  ),
  tg: <path d="M21 4L2.8 11.2l5.8 2 2 6.2 3.3-4 5 3.8zM8.6 13.2L18 7.2l-7.4 8.2" strokeLinejoin="round" />,
};

export const Glyph: React.FC<{
  name: GlyphName; size: number; color: string; glow?: number; stroke?: number; style?: React.CSSProperties;
}> = ({ name, size, color, glow = 1, stroke = 1.6, style }) => (
  <svg
    width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke}
    strokeLinecap="round" color={color}
    style={{
      overflow: 'visible',
      filter: glow > 0
        ? `drop-shadow(0 0 ${4 * glow}px ${color}) drop-shadow(0 0 ${14 * glow}px ${color})`
        : undefined,
      ...style,
    }}
  >
    {paths[name]}
  </svg>
);

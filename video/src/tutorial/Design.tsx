import React, {type CSSProperties as Style, type ReactNode} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont as geist} from '@remotion/google-fonts/Geist';
import {loadFont as roman} from '@remotion/google-fonts/InstrumentSerif';
import {loadFont as jet} from '@remotion/google-fonts/JetBrainsMono';

export const sans = geist('normal', {weights: ['400', '500', '600', '700', '800'], subsets: ['latin']}).fontFamily;
export const serif = roman('italic', {weights: ['400'], subsets: ['latin']}).fontFamily;
export const mono = jet('normal', {weights: ['400', '500'], subsets: ['latin']}).fontFamily;
export const paper = '#f5f3ec',
  ink = '#151617',
  pop = '#ff5019',
  mint = '#a1f9cf',
  blue = '#a9ceff';
export const useSeconds = () => useCurrentFrame() / useVideoConfig().fps;
export const clamp = (v: number) => Math.max(0, Math.min(1, v));
export const ease = (s: number, at = 0, len = 0.5) => 1 - (1 - clamp((s - at) / len)) ** 4;
export const glide = (s: number, at = 0, len = 0.5) => (1 - Math.cos(Math.PI * clamp((s - at) / len))) / 2;
export const pos = (left: number, top: number, width?: number, height?: number): Style => ({
  position: 'absolute',
  left,
  top,
  width,
  height,
});
export const row: Style = {display: 'flex', alignItems: 'center'};
export const center: Style = {...row, justifyContent: 'center'};
export const label: Style = {
  fontFamily: mono,
  fontSize: 23,
  fontWeight: 500,
  letterSpacing: '.035em',
  lineHeight: 1.2,
};
export const title = (fontSize: number): Style => ({
  fontSize,
  fontWeight: 600,
  letterSpacing: '-.059em',
  lineHeight: 1.01,
});
export const italic: Style = {fontFamily: serif, fontWeight: 400, fontStyle: 'italic', letterSpacing: '-.035em'};
export const lift = (s: number, at: number, amount = 52): Style => ({
  opacity: ease(s, at, 0.28),
  transform: `translateY(${amount * (1 - ease(s, at))}px)`,
});
export const type = (s: number, at: number, len: number, line: string) =>
  line.slice(0, Math.floor(line.length * clamp((s - at) / len)));
export const shadow = '0 65px 100px -40px #100d084a, 0 18px 35px -18px #090c1038, 0 3px 5px #090c1014';
export const Bars = ({size = 45, color = pop}: {size?: number; color?: string}) => (
  <svg width={size * 1.25} height={size} viewBox="0 0 50 40">
    {[0, 1, 2, 3].map((i) => (
      <path key={i} fill={color} d={`M${i * 10} 39l13 -38h7l-13 38Z`} />
    ))}
  </svg>
);
export const Cross = ({x, y}: {x: number; y: number}) => (
  <div style={{...pos(x - 9, y - 9, 18, 18), opacity: 0.52}}>
    <div style={{...pos(0, 8, 18, 1.5), background: 'currentColor'}} />
    <div style={{...pos(8, 0, 1.5, 18), background: 'currentColor'}} />
  </div>
);

export function Stage({
  children,
  dark = false,
  grid = false,
  bg,
  zoom = 1,
  focus = '50% 50%',
}: {
  children: ReactNode;
  dark?: boolean;
  grid?: boolean;
  bg?: string;
  zoom?: number;
  focus?: string;
}) {
  const c = dark ? '255,255,255' : '54,39,12';
  const line = `rgba(${c},0.055) 1px, transparent 1px`;
  return (
    <AbsoluteFill
      style={{
        background:
          bg ||
          (dark
            ? 'radial-gradient(ellipse at 66% 35%,#252729,#0c0d0e 85%)'
            : 'radial-gradient(ellipse at 34% 26%,#fffef8,#efede6 78%,#e1dfd9)'),
        color: dark ? paper : ink,
        fontFamily: sans,
        overflow: 'hidden',
      }}
    >
      {grid && (
        <AbsoluteFill
          style={{
            backgroundImage: `linear-gradient(90deg,${line}), linear-gradient(0deg,${line})`,
            backgroundSize: '96px 96px',
            backgroundPosition: '0 12px',
            maskImage: 'linear-gradient(105deg, #0003,#000)',
          }}
        />
      )}
      <AbsoluteFill style={{transform: 'scale(' + zoom + ')', transformOrigin: focus}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
}

export function Header({name, index, dark = false}: {name: string; index?: number; dark?: boolean}) {
  return (
    <div style={{...pos(90, 58, 1740), ...row, ...label, justifyContent: 'space-between', color: dark ? paper : ink}}>
      <div style={{...row, gap: 20}}>
        <Bars size={33} />
        {name.toUpperCase()}
      </div>
      {index !== undefined && (
        <div style={{...row, gap: 24}}>
          STEP 0{index} / 05
          <div style={{...row, gap: 7}}>
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                style={{
                  width: 49,
                  height: 9,
                  background: i <= index ? pop : 'currentColor',
                  opacity: i <= index ? 1 : 0.18,
                }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Distort the same closed loops that draw the resolved coil. Motion stays
// continuous in time, even when the high-frequency modes are at full strength.
export function Coil({
  s,
  x,
  y,
  scale = 1,
  count = 140,
  light = false,
  noise = 0,
}: {
  s: number;
  x: number;
  y: number;
  scale?: number;
  count?: number;
  light?: boolean;
  noise?: number;
}) {
  const tau = Math.PI * 2,
    C = Math.cos,
    S = Math.sin;
  const a = 0.51 + 0.19 * S(s * 0.81),
    ca = C(a),
    sa = S(a);
  const rings = Array.from({length: count}, (_, i) => {
    const u = (i / count) * tau + s * 0.12,
      c = C(u),
      d = S(u),
      v = 3 * u - 0.85 * s;
    const phase = 17 * u + 2.5 * s,
      jitter = S(phase) * 0.5 + C(53 * u - s * 3.4) * 0.35 + S(101 * u + 2 * s) * 0.26;
    const r = 415 + 46 * S(v) + noise * (106 * jitter + 57 * C(8 * u + 4 * s));
    const z = 116 * C(v) + noise * 149 * S(phase + s);
    const w = 142 + 32 * S(v + 0.3) + noise * 84 * C(phase),
      h = 161 + 24 * C(v) + noise * 74 * jitter;
    const p = 0.5 + 0.5 * c;
    const path = [];
    for (let j = 0; j < 88; j++) {
      const t = (tau * j) / 88,
        f = t + u * 6;
      const rough = noise * (36 * S(4 * f + 2 * s) + 22 * C(11 * t + phase) + 13 * S(24 * t + 47 * u - s * 3.2));
      const radius = r + (w + rough) * C(t);
      const lateral = noise * (81 * S(t + phase) + rough);
      const px = radius * c - lateral * d,
        py = ca * (radius * d + lateral * c) - sa * (z + (h + rough) * S(t));
      path.push((j ? 'L' : 'M') + px.toFixed(1) + ' ' + py.toFixed(1));
    }
    return (
      <path
        key={i}
        d={path.join('') + 'Z'}
        fill="none"
        strokeLinejoin="round"
        stroke={
          light ? '#fff6de' : 'rgb(255,' + Math.floor(70 + 127 * p ** 3) + ',' + Math.floor(13 + 96 * p ** 5) + ')'
        }
        opacity={light ? 0.42 + p * 0.5 : 0.96}
        strokeWidth={light ? 1.2 + p : 2.35 + 1.1 * p}
      />
    );
  });
  return (
    <svg
      viewBox="-700 -700 1400 1400"
      style={{
        ...pos(x - 700 * scale, y - 700 * scale, 1400 * scale, 1400 * scale),
        transform: 'rotate(' + (-26 + s * 4) + 'deg)',
        overflow: 'visible',
      }}
    >
      {rings}
    </svg>
  );
}

export function Cursor({x, y, click, color = ink}: {x: number; y: number; click: number; color?: string}) {
  const k = ease(click, 0, 0.45);
  return (
    <>
      {click >= 0 && click < 0.45 && (
        <div
          style={{
            ...pos(x - 80 * k, y - 80 * k, 160 * k, 160 * k),
            borderRadius: '50%',
            border: '4px solid ' + pop,
            opacity: 1 - k,
          }}
        />
      )}
      <svg
        width="76"
        height="88"
        viewBox="0 0 48 56"
        style={{
          ...pos(x - 6, y - 5),
          filter: 'drop-shadow(0 6px 8px #0005)',
          transformOrigin: '4px 3px',
          transform: `scale(${1 - 0.24 * Math.exp(-((click / 0.09) ** 2))})`,
        }}
      >
        <path
          d="M4 3L42 33L25 34L16 49Z"
          strokeLinejoin="round"
          strokeWidth="3"
          stroke={color === ink ? 'white' : ink}
          fill={color}
        />
      </svg>
    </>
  );
}

export function Window({
  children,
  name,
  dark = true,
  style,
}: {
  children: ReactNode;
  name: string;
  dark?: boolean;
  style?: Style;
}) {
  return (
    <div
      style={{
        background: dark ? 'linear-gradient(108deg,#222427,#101113)' : '#fff',
        color: dark ? paper : ink,
        borderRadius: 31,
        overflow: 'hidden',
        boxShadow: shadow,
        border: '2px solid ' + (dark ? '#383a3d' : '#e0dfd9'),
        ...style,
      }}
    >
      <div
        style={{
          ...row,
          ...label,
          height: 85,
          padding: '0 36px',
          gap: 12,
          borderBottom: '1.5px solid ' + (dark ? '#ffffff26' : '#1516171a'),
        }}
      >
        {['#fc654c', '#fbb742', '#57ca80'].map((c) => (
          <div key={c} style={{width: 18, height: 18, borderRadius: 12, background: c}} />
        ))}
        <div style={{marginLeft: 22, opacity: 0.78}}>{name}</div>
        <span style={{marginLeft: 'auto', fontSize: 30, opacity: 0.45}}>···</span>
      </div>
      {children}
    </div>
  );
}

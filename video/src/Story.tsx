import React from 'react';
import {AbsoluteFill, Easing, Sequence, interpolate, random, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {loadFont as loadMono} from '@remotion/google-fonts/JetBrainsMono';
import {Code, Plate, Window, gradText, hue, ink, plateText, plates, shadow, windowFill} from './brand';

const {fontFamily: SANS} = loadInter('normal', {weights: ['400', '500', '600', '700'], subsets: ['latin']});
const {fontFamily: MONO} = loadMono('normal', {weights: ['400', '500'], subsets: ['latin']});

// ───────────────────────── tokens ─────────────────────────

const C = {
  bg: ink.stage,
  panel: ink.panel,
  panel2: ink.panel2,
  term: '#0F0C14',
  line: ink.line,
  line2: ink.line2,
  text: ink.text,
  sub: ink.sub,
  dim: ink.dim,
  faint: ink.faint,
  accent: hue.accent,
  accentSoft: hue.accentSoft,
  green: hue.green,
  red: hue.red,
  yellow: hue.yellow,
  orange: hue.orange,
  blue: hue.blue,
};
const GRAD: React.CSSProperties = gradText();
const RAISE = shadow.raise;
const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const OUT = Easing.out(Easing.cubic);
const t = (f: number, a: number, b: number, from = 0, to = 1, easing = OUT) => interpolate(f, [a, b], [from, to], {...CL, easing});
const typed = (s: string, f: number, start: number, perFrame = 1.4) => s.slice(0, Math.max(0, Math.floor((f - start) * perFrame)));
const num = (n: number) => Math.round(n).toLocaleString('en-US');
const pop = (f: number, at: number, fps: number) => spring({frame: f - at, fps, config: {damping: 18, stiffness: 170}});

// ───────────────────────── shared pieces ─────────────────────────

/** Scene wrapper: fades and settles in, fades and lifts out. */
const Scene: React.FC<{dur: number; opening: boolean; children: React.ReactNode}> = ({dur, opening, children}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 14, dur - 12, dur], [opening ? 1 : 0, 1, 1, 0], CL);
  const s = interpolate(f, [0, 20, dur], [0.985, 1, 1.012], CL);
  const blur = interpolate(f, [0, 12, dur - 10, dur], [opening ? 0 : 6, 0, 0, 6], CL);
  return <AbsoluteFill style={{opacity: o, transform: `scale(${s})`, filter: `blur(${blur}px)`}}>{children}</AbsoluteFill>;
};

const Header: React.FC<{kicker: string; title: string; color?: string; at?: number}> = ({kicker, title, color = C.accent, at = 0}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: 100, top: 118, opacity: t(f, at + 2, at + 18), transform: `translateY(${t(f, at + 2, at + 18, 14, 0)}px)`}}>
      <div style={{display: 'inline-flex', alignItems: 'center', gap: 10, fontSize: 18, fontWeight: 500, color: C.dim, border: `1px solid ${C.line}`, background: 'rgba(255,255,255,0.03)', borderRadius: 999, padding: '6px 14px 6px 10px'}}>
        <div style={{width: 8, height: 8, borderRadius: 4, background: color, boxShadow: `0 0 10px ${color}`}} />
        {kicker}
      </div>
      <div style={{fontSize: 52, fontWeight: 600, marginTop: 12, letterSpacing: '-0.035em', lineHeight: 1.1, ...GRAD}}>{title}</div>
    </div>
  );
};

const Caption: React.FC<{at?: number; until?: number; children: React.ReactNode}> = ({at = 0, until, children}) => {
  const f = useCurrentFrame();
  const o = t(f, at, at + 14) * (until === undefined ? 1 : t(f, until - 10, until, 1, 0));
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 40, textAlign: 'center', opacity: o, transform: `translateY(${t(f, at, at + 14, 10, 0)}px)`}}>
      <span style={{fontSize: 28, fontWeight: 500, color: C.sub, letterSpacing: '-0.01em', background: 'rgba(16,17,19,0.92)', border: `1px solid ${C.line}`, padding: '12px 26px', borderRadius: 10, boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.04)'}}>
        {children}
      </span>
    </div>
  );
};

const Win: React.FC<{x: number; y: number; w: number; h: number; title: string; children?: React.ReactNode; style?: React.CSSProperties}> = ({x, y, w, h, title, children, style}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, background: C.term, border: `1px solid ${C.line}`, borderRadius: 12, overflow: 'hidden', boxShadow: RAISE, ...style}}>
    <div style={{height: 40, display: 'flex', alignItems: 'center', gap: 8, padding: '0 16px', borderBottom: `1px solid ${C.line}`, background: C.panel}}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{width: 11, height: 11, borderRadius: 6, background: 'rgba(255,255,255,0.12)'}} />
      ))}
      <div style={{marginLeft: 12, fontSize: 15, fontWeight: 500, color: C.dim}}>{title}</div>
    </div>
    <div style={{position: 'relative', height: h - 41, overflow: 'hidden'}}>{children}</div>
  </div>
);

const Logo: React.FC<{size?: number}> = ({size = 120}) => (
  <div style={{width: size, height: size, borderRadius: size * 0.26, background: plates.dusk, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 600, fontSize: size * 0.58, letterSpacing: '-0.04em', boxShadow: `inset 0 1px 0 rgba(255,255,255,0.3), 0 ${size * 0.12}px ${size * 0.5}px rgba(155,107,255,0.35)`}}>A</div>
);

const Cursor: React.FC<{x: number; y: number; pressed?: boolean; opacity?: number}> = ({x, y, pressed, opacity = 1}) => (
  <svg width={30} height={36} viewBox="0 0 34 40" style={{position: 'absolute', left: x, top: y, opacity, transform: `scale(${pressed ? 0.82 : 1})`, transformOrigin: '4px 4px', filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.6))', zIndex: 20}}>
    <path d="M4 3 L4 32 L12 25 L18 37 L23 35 L17 23 L28 23 Z" fill="#fff" stroke="#111" strokeWidth={2} strokeLinejoin="round" />
  </svg>
);

const Ripple: React.FC<{x: number; y: number; at: number}> = ({x, y, at}) => {
  const f = useCurrentFrame();
  if (f < at || f > at + 18) return null;
  const p = (f - at) / 18;
  return <div style={{position: 'absolute', left: x - 30 * p, top: y - 30 * p, width: 60 * p, height: 60 * p, borderRadius: '50%', border: `2px solid ${C.accentSoft}`, opacity: 1 - p, zIndex: 19}} />;
};

// ───────────────────────── the timeline rail (on every scene) ─────────────────────────

const ERAS = [
  {label: 'Pre-AI', sub: 'internal tools'},
  {label: '2025 – 2026', sub: 'CLIs + artifacts'},
  {label: '2027', sub: 'MCP Apps'},
];

const Rail: React.FC<{era: number; progress: number; opacity: number}> = ({era, progress, opacity}) => {
  const W = 760;
  const xs = [0, W / 2, W];
  const pos = era < 0 ? 0 : xs[era]! + (era < 2 ? (xs[era + 1]! - xs[era]!) * progress : 0);
  return (
    <div style={{position: 'absolute', left: (1920 - W) / 2, top: 44, width: W, height: 60, opacity}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 9, height: 2, background: C.line2, borderRadius: 1}} />
      <div style={{position: 'absolute', left: 0, width: pos, top: 9, height: 2, background: `linear-gradient(90deg, rgba(155,107,255,0.2), ${C.accent})`, borderRadius: 1}} />
      {ERAS.map((e, i) => {
        const active = i === era;
        const past = i < era;
        return (
          <div key={e.label} style={{position: 'absolute', left: xs[i]! - 80, width: 160, top: 0, textAlign: 'center'}}>
            <div style={{margin: '0 auto', width: 20, height: 20, borderRadius: 10, background: active ? C.accent : past ? 'rgba(155,107,255,0.5)' : C.panel2, border: `2px solid ${active ? C.accentSoft : C.line2}`, boxShadow: active ? `0 0 18px ${C.accent}` : 'none', boxSizing: 'border-box'}} />
            <div style={{marginTop: 8, fontSize: 16, fontWeight: 600, color: active ? C.text : C.dim}}>{e.label}</div>
            <div style={{fontSize: 13, color: active ? C.dim : C.faint}}>{e.sub}</div>
          </div>
        );
      })}
    </div>
  );
};

// ───────────────────────── 0. title ─────────────────────────

/** Keep the first line visible on the poster frame, then give each thought a full screen. */
const TitleScene: React.FC = () => {
  const {fps} = useVideoConfig();
  const seconds = useCurrentFrame() / fps;
  const enter = (at: number): React.CSSProperties => ({
    opacity: t(seconds, at, at + 0.25),
    transform: `translateY(${t(seconds, at, at + 0.35, 32, 0)}px)`,
  });
  const stage: React.CSSProperties = {
    alignItems: 'center', justifyContent: 'center', textAlign: 'center',
    fontSize: 100, fontWeight: 600, letterSpacing: '-0.05em', lineHeight: 1.14,
  };

  if (seconds < 3) {
    return (
      <AbsoluteFill style={stage}>
        <div style={{...GRAD, fontSize: 94}}>Internal tools were always a mess.</div>
        <div style={{...enter(1.05), fontSize: 128}}>
          AI made <span style={{...plateText('ember'), display: 'inline-block', transform: `scale(${t(seconds, 1.05, 1.4, 1.3, 1)})`}}>100x</span> the mess.
        </div>
      </AbsoluteFill>
    );
  }

  if (seconds < 7) {
    // Each new line pushes the existing stack up to make room.
    const rise = t(seconds, 4.5, 4.85) + t(seconds, 5.5, 5.85);
    return (
      <AbsoluteFill style={{...stage, lineHeight: '138px'}}>
        <div style={{transform: `translateY(${138 - 69 * rise}px)`}}>
          <div style={{fontSize: 80, color: C.sub}}>Every internal tool answers one question.</div>
          <div style={enter(4.5)}>The questions stack.</div>
          <div style={{...enter(5.5), fontSize: 120, ...plateText('ember')}}>The dashboards bloat.</div>
        </div>
      </AbsoluteFill>
    );
  }

  if (seconds < 12) {
    return (
      <AbsoluteFill style={stage}>
        <div style={{fontSize: 72, color: C.sub}}>As a founder, you never have time to clean it up.</div>
        <div style={{...enter(9), marginTop: 44}}>
          Internal tools are the<br />
          <span style={{color: C.accentSoft, fontSize: 120}}>skeletons in the closet.</span>
        </div>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={stage}>
      <div style={{position: 'absolute', width: 820, height: 150, background: plates.dusk, filter: 'blur(110px)', opacity: 0.36 * t(seconds, 12, 12.6)}} />
      <div style={enter(12)}>
        Here’s how we fixed it<br />
        <span style={{...plateText('dusk'), fontSize: 136}}>for the AI era.</span>
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────────── 1. pre-AI: the admin dashboard ─────────────────────────

const NAV = [
  'Home', 'Orders', 'Orders (v2)', 'Orders (legacy)', 'Late orders report', 'Refunds', 'Refunds v2', 'Returns', 'Returns (old)',
  'Customers', 'Customer merge tool', 'Inventory', 'Inventory sync', 'Warehouses', 'Shipping', 'Carriers', 'Invoices', 'Payouts',
  'Payouts (manual)', 'Promos', 'Promo codes (2019)', 'Reports', 'Reports (exec)', 'Reports (old)', 'Exports', 'Feature flags',
  'Webhooks', 'Cron jobs', 'Fix dupes', 'Fix dupes (again)', 'Admin users', 'Audit log', 'Settings', 'Settings (advanced)',
  'DO NOT USE – test', "Tom's page",
];
const TABS = ['All', 'Open', 'Late', 'Late (new)', 'Held', 'Exceptions', 'Refunded', 'Archived', 'Custom view 2'];
const FILTERS = ['Warehouse', 'Carrier', 'Status', 'Region', 'Channel', 'SKU', 'Promo', 'Date', 'Assigned', 'Tag'];
const KPIS = [['GMV', '$1.2M'], ['AOV', '$84'], ['Orders', '14,212'], ['Returns', '3.1%'], ['NPS', '41'], ['Late?', 'No data']];
const COLS = ['ID', 'Placed', 'Customer', 'WH', 'Carrier', 'Total', 'Promo', 'Status', 'Promised'];

const ADMIN_NAMES = ['J. Rivera', 'K. Okafor', 'L. Chen', 'S. Novak', 'M. Diaz', 'A. Patel', 'R. Kim', 'T. Brooks', 'E. Silva', 'N. Haddad', 'P. Ito'];
const adminCell = (c: string, r: number): string => {
  const x = (k: string) => random(`adm-${r}-${k}`);
  if (c === 'ID') return `#${10400 + r * 7}`;
  if (c === 'Placed') return `11-${24 + (r % 6)}`;
  if (c === 'Customer') return ADMIN_NAMES[r % ADMIN_NAMES.length]!;
  if (c === 'WH') return ['Reno', 'Dallas', 'Newark', 'Fresno'][Math.floor(x('w') * 4)]!;
  if (c === 'Carrier') return ['UPS', 'FedEx', 'USPS', 'DHL'][Math.floor(x('c') * 4)]!;
  if (c === 'Total') return `$${(20 + x('t') * 380).toFixed(2)}`;
  if (c === 'Promo') return x('p') < 0.5 ? '—' : ['FALL10', 'VIP', 'SHIPFREE'][Math.floor(x('q') * 3)]!;
  if (c === 'Status') return ['in transit', 'held', 'label', 'exception', 'shipped'][Math.floor(x('s') * 5)]!;
  return `12-0${1 + (r % 6)}`;
};

const glow = (k: number): React.CSSProperties =>
  k > 0 ? {outline: `2px solid rgba(199,168,255,${k})`, outlineOffset: 2, borderRadius: 8, boxShadow: `0 0 ${24 * k}px rgba(155,107,255,0.55)`, color: C.text} : {};

const AdminScene: React.FC = () => {
  const f = useCurrentFrame();
  const navShown = Math.min(NAV.length, Math.max(0, Math.floor((f - 16) / 2.2)));
  const navScroll = Math.max(0, navShown * 38 - 640);
  const focus = t(f, 236, 256);
  return (
    <AbsoluteFill>
      {/* the story is the text; the dashboard is only the picture of it */}
      <div style={{position: 'absolute', left: 100, top: 230, width: 720}}>
        <div style={{fontSize: 34, fontWeight: 600, letterSpacing: '0.1em', color: C.accentSoft, opacity: t(f, 2, 14)}}>BEFORE AI</div>
        <div style={{fontSize: 70, fontWeight: 600, letterSpacing: '-0.045em', lineHeight: 1.08, marginTop: 14, opacity: t(f, 4, 20), transform: `translateY(${t(f, 4, 20, 16, 0)}px)`, ...GRAD}}>
          A page for<br />every question.
        </div>
        <div style={{fontSize: 40, fontWeight: 600, letterSpacing: '-0.03em', marginTop: 40, color: C.text, opacity: t(f, 80, 96)}}>
          147 pages. <span style={{color: C.red}}>23</span> <span style={{color: C.dim, fontWeight: 500}}>used last month.</span>
        </div>
        <div style={{fontSize: 32, color: C.sub, marginTop: 18, lineHeight: 1.3, opacity: t(f, 120, 136)}}>Nothing ever gets removed. Every new hire inherits all of it.</div>
        <div style={{marginTop: 40, fontSize: 34, fontWeight: 500, lineHeight: 1.3, color: C.text, background: C.panel2, border: `1px solid ${C.line2}`, borderLeft: `4px solid ${C.accent}`, borderRadius: 14, padding: '20px 26px', opacity: t(f, 250, 264), transform: `translateY(${t(f, 250, 266, 16, 0)}px)`}}>
          “I just need the late orders. Which of the three ‘late’ pages is right?”
          <div style={{fontSize: 22, color: C.dim, marginTop: 8, fontWeight: 400}}>a new hire, week one</div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 900, top: 340, width: 1720, height: 730, transform: 'scale(0.535)', transformOrigin: '0 0', opacity: t(f, 6, 20)}}>
      <Win x={0} y={0} w={1720} h={730} title="admin.acme.internal / Orders (v3)">
        <div style={{display: 'flex', height: '100%', fontFamily: SANS}}>
          {/* sidebar */}
          <div style={{width: 300, borderRight: `1px solid ${C.line}`, background: '#0E0F11', overflow: 'hidden', position: 'relative'}}>
            <div style={{transform: `translateY(${-navScroll}px)`, padding: '12px 10px'}}>
              {NAV.slice(0, navShown).map((n, i) => (
                <div key={n} style={{height: 38, display: 'flex', alignItems: 'center', gap: 10, padding: '0 10px', fontSize: 20, color: /legacy|old|DO NOT|again|2019|Tom/.test(n) ? C.faint : i === 1 ? C.text : C.dim, background: i === 1 ? 'rgba(255,255,255,0.05)' : 'transparent', borderRadius: 6}}>
                  <div style={{width: 15, height: 15, borderRadius: 4, border: `1px solid ${C.line2}`}} />
                  {n}
                </div>
              ))}
            </div>
          </div>
          {/* main */}
          <div style={{flex: 1, padding: '18px 26px', position: 'relative', overflow: 'hidden'}}>
            <div style={{fontSize: 19, color: C.dim}}>Orders › Orders (v3)</div>
            <div style={{marginTop: 12, fontSize: 19, color: '#E8C872', background: 'rgba(242,201,76,0.08)', border: '1px solid rgba(242,201,76,0.25)', borderRadius: 8, padding: '10px 14px', opacity: t(f, 30, 40)}}>
              ⚠ Orders (v2) is deprecated. Use v3. Some reports still read v2. Ask #ops-tools first.
            </div>
            <div style={{display: 'flex', gap: 10, marginTop: 12, opacity: t(f, 40, 52), position: 'relative', zIndex: 2}}>
              {KPIS.map(([k, v]) => (
                <div key={k} style={{flex: 1, background: C.panel, border: `1px solid ${C.line}`, borderRadius: 8, padding: '10px 14px', opacity: k === 'Late?' ? 1 : 1 - 0.75 * focus, ...(k === 'Late?' ? glow(focus) : {})}}>
                  <div style={{fontSize: 16, color: C.dim}}>{k}</div>
                  <div style={{fontSize: 30, fontWeight: 600, color: v === 'No data' ? C.faint : C.text}}>{v}</div>
                </div>
              ))}
            </div>
            <div style={{display: 'flex', gap: 4, marginTop: 14, borderBottom: `1px solid ${C.line}`, opacity: t(f, 52, 62), position: 'relative', zIndex: 2}}>
              {TABS.map((tab) => (
                <div key={tab} style={{fontSize: 19, padding: '10px 12px', whiteSpace: 'nowrap', color: tab === 'All' ? C.text : C.dim, borderBottom: tab === 'All' ? `2px solid ${C.accent}` : '2px solid transparent', opacity: tab.startsWith('Late') ? 1 : 1 - 0.75 * focus, ...(tab.startsWith('Late') ? glow(focus) : {})}}>{tab}</div>
              ))}
            </div>
            <div style={{display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12, opacity: t(f, 62, 74)}}>
              {FILTERS.map((x) => (
                <div key={x} style={{fontSize: 17, color: C.dim, border: `1px solid ${C.line}`, borderRadius: 7, padding: '5px 12px'}}>{x} ▾</div>
              ))}
              <div style={{fontSize: 17, color: C.accentSoft, padding: '5px 6px'}}>More filters (14)</div>
            </div>
            <div style={{marginTop: 14, fontSize: 17, fontFamily: MONO, color: '#9AA3AE', opacity: t(f, 74, 90)}}>
              <div style={{display: 'grid', gridTemplateColumns: `repeat(${COLS.length}, 1fr)`, gap: 8, padding: '8px 0', color: C.faint, borderBottom: `1px solid ${C.line}`}}>
                {COLS.map((c) => (
                  <div key={c}>{c}</div>
                ))}
              </div>
              {Array.from({length: 11}).map((_, r) => (
                <div key={r} style={{display: 'grid', gridTemplateColumns: `repeat(${COLS.length}, 1fr)`, gap: 8, padding: '8px 0', borderBottom: `1px solid ${C.line}`}}>
                  {COLS.map((c, i) => (
                    <div key={c} style={{whiteSpace: 'nowrap', overflow: 'hidden'}}>{adminCell(c, r)}</div>
                  ))}
                </div>
              ))}
            </div>
            {/* the moment: you only needed one thing */}
            <div style={{position: 'absolute', left: 0, right: 0, top: 220, bottom: 0, background: `rgba(8,9,10,${0.7 * focus})`, pointerEvents: 'none'}} />
          </div>
        </div>
      </Win>
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────────── 2. dashboards are frozen ─────────────────────────

const FrozenScene: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const words = 'An internal dashboard becomes a series of questions someone asked once.'.split(' ');
  const asks = ['Only Reno?', 'Why are they stuck?', 'Versus last week?'];
  return (
    <AbsoluteFill style={{alignItems: 'center'}}>
      <div style={{position: 'absolute', top: 180, left: 230, right: 230, textAlign: 'center', fontSize: 66, fontWeight: 600, letterSpacing: '-0.04em', lineHeight: 1.15}}>
        {words.map((w, i) => (
          <span key={i} style={{display: 'inline-block', marginRight: 18, opacity: t(f, 4 + i * 3, 16 + i * 3), transform: `translateY(${t(f, 4 + i * 3, 16 + i * 3, 18, 0)}px)`, color: i >= 7 ? hue.accentSoft : C.text}}>
            {w}
          </span>
        ))}
      </div>
      {/* a frozen dashboard */}
      <div style={{position: 'absolute', left: 560, top: 400, width: 420, height: 300, background: C.panel, border: `1px solid ${C.line2}`, borderRadius: 12, padding: 22, boxSizing: 'border-box', boxShadow: RAISE, opacity: t(f, 30, 44)}}>
        <div style={{fontSize: 20, fontWeight: 600, color: C.text}}>Late orders</div>
        <div style={{fontSize: 14, color: C.dim}}>built March 2025 · all warehouses</div>
        <div style={{display: 'flex', alignItems: 'flex-end', gap: 10, height: 150, marginTop: 24}}>
          {[0.7, 0.45, 0.4, 0.2, 0.15].map((h, i) => (
            <div key={i} style={{flex: 1, height: `${h * 100}%`, background: C.accent, opacity: 0.6, borderRadius: 4}} />
          ))}
        </div>
        <div style={{position: 'absolute', right: 18, top: 18, fontSize: 26}}>🔒</div>
      </div>
      {asks.map((a, i) => {
        const at = 60 + i * 26;
        const s = pop(f, at, fps);
        const bounce = interpolate(f, [at + 10, at + 18, at + 26], [0, -26, 0], CL);
        return (
          <div key={a} style={{position: 'absolute', left: 1030 + bounce, top: 410 + i * 92, display: 'flex', alignItems: 'center', gap: 16, opacity: s, transform: `translateX(${(1 - s) * 80}px)`}}>
            <div style={{fontSize: 22, color: C.text, background: C.panel2, border: `1px solid ${C.line2}`, borderRadius: 10, padding: '10px 16px'}}>{a}</div>
            <div style={{fontSize: 20, color: C.red, opacity: t(f, at + 16, at + 26)}}>→ build another page</div>
          </div>
        );
      })}
      <Caption at={150}>Fixed layout, fixed questions. A new question means another page, or a ticket.</Caption>
    </AbsoluteFill>
  );
};

// ───────────────────────── 3. 2025–26: the CLI and its walls of text ─────────────────────────

const WH = ['Reno', 'Dallas', 'Newark', 'Fresno', 'Tacoma'];
const CARRIER = ['UPS', 'FedEx', 'USPS', 'DHL'];
const STATUS = ['in transit', 'label made', 'held @ hub', 'exception'];
const pad = (s: string, n: number) => (s.length >= n ? s.slice(0, n) : s + ' '.repeat(n - s.length));
const lpad = (s: string, n: number) => (s.length >= n ? s : ' '.repeat(n - s.length) + s);
const WALL = Array.from({length: 120}, (_, i) => {
  const r = (k: string) => random(`row-${i}-${k}`);
  return `| ORD-${10400 + i} | 2026-12-0${1 + Math.floor(r('d') * 6)} | ${pad(WH[Math.floor(r('w') * 5)]!, 7)} | ${lpad(String(1 + Math.floor(r('l') * 6)), 2)}d late | ${lpad('$' + (20 + r('a') * 400).toFixed(2), 8)} | ${pad(CARRIER[Math.floor(r('c') * 4)]!, 5)} | ${pad(STATUS[Math.floor(r('s') * 4)]!, 10)} |`;
});

const Stat: React.FC<{x: number; y: number; label: string; value: string; color: string; sub?: string; opacity?: number}> = ({x, y, label, value, color, sub, opacity = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 460, opacity}}>
    <div style={{fontSize: 17, color: C.dim, fontWeight: 500}}>{label}</div>
    <div style={{fontSize: 80, fontWeight: 600, color, fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.045em', lineHeight: 1.1}}>{value}</div>
    {sub ? <div style={{fontSize: 20, color: C.dim, marginTop: 2}}>{sub}</div> : null}
  </div>
);

const CliScene: React.FC = () => {
  const f = useCurrentFrame();
  const LH = 25;
  const shown = f < 70 ? 0 : Math.min(WALL.length, Math.floor((f - 70) * 0.9));
  const answer = f >= 210;
  const lines = [
    ...(['$ acme --help', 'acme: 312 commands. orders, customers, refunds, inventory, payouts, reports, flags, fix-dupes …'].map((l, i) => ({l, c: i === 0 ? C.text : C.dim, at: i === 0 ? 4 : 14}))),
    {l: '', c: C.dim, at: 0},
    {l: '> Which orders are late this week?', c: C.text, at: 30},
    {l: '● Bash(acme orders late --json)', c: C.green, at: 56},
    ...WALL.slice(0, shown).map((l) => ({l, c: '#B9ADC9', at: 0})),
    ...(answer
      ? ['● There are 42 late orders this week, up from 31. Most are from Reno (17),', '  then Dallas (11) and Newark (9). Here is the breakdown by warehouse:', '  | Reno | 17 | 3.1d | $3,412 |', '  | Dallas | 11 | 2.4d | $2,190 |', '  Want me to refund the oldest five?'].map((l) => ({l, c: C.text, at: 210}))
      : []),
  ].filter((x) => f >= x.at);
  const scroll = Math.max(0, lines.length * LH - 540);
  return (
    <AbsoluteFill>
      <Header kicker="2025 – 2026 · early AI" title="So you gave Claude a CLI for everything" />
      <Plate x={84} y={246} w={1212} h={690} name="ember" pad={32} sweep={t(f, 0, 320)}>
        <Window title="claude — ~/acme" lights="colour">
          <div style={{padding: '6px 26px', fontFamily: MONO, fontSize: 17, lineHeight: `${LH}px`, whiteSpace: 'pre', transform: `translateY(${-scroll}px)`}}>
            {lines.map((x, i) => (
              <div key={i} style={{color: x.c, height: LH}}>
                {i === 3 ? <>{'> '}{typed('Which orders are late this week?', f, 30, 1.2)}</> : x.l}
              </div>
            ))}
          </div>
        </Window>
      </Plate>
      <Stat x={1350} y={260} label="Tokens Claude read" value={num(t(f, 70, 205, 0, 31400, Easing.linear))} color={C.yellow} />
      <Stat x={1350} y={450} label="Tokens Claude wrote" value={num(t(f, 210, 280, 0, 6800, Easing.linear))} color={C.yellow} />
      <Stat x={1350} y={640} label="You see" value="text" color={C.text} sub="and you scroll" opacity={t(f, 220, 236)} />
      <Caption at={100}>Claude can run anything now. But every answer is a wall of text, and every row costs tokens.</Caption>
    </AbsoluteFill>
  );
};

// ───────────────────────── 4. 2025–26: artifacts, then sprawl ─────────────────────────

const TITLES = ['late-orders', 'Late Orders v2', 'late orders (Maya)', 'ops board copy', 'LATE-FINAL', 'refunds?', 'Q4 orders', 'warehouse health', 'late orders FINAL', 'reno only', 'orders dash 3', 'exec view', 'late orders v3', 'Tom test', 'shipping mess', 'ops board (new)'];
const PEOPLE = ['Maya', 'Dev', 'Priya', 'Tom', 'Ana', 'Luis', 'Kim', 'Sam', 'Ravi', 'Jo'];
const TILE_COLORS = [C.accent, C.blue, C.green, C.yellow, hue.pink];

// every homemade dashboard picked its own chart: no two tiles look alike
const CHART_KINDS = ['bars', 'line', 'donut', 'hbars', 'area', 'scatter', 'stat', 'table', 'pie', 'heat', 'stacked', 'gauge', 'step', 'spark'] as const;
const TileChart: React.FC<{i: number; color: string}> = ({i, color}) => {
  const kind = CHART_KINDS[(i * 5) % CHART_KINDS.length]!;
  const r = (k: string | number) => random(`c-${i}-${k}`);
  const W = 144;
  const H = 54;
  const pts = (n: number) => Array.from({length: n}, (_, k) => [(k / (n - 1)) * W, 6 + r(k) * (H - 12)] as const);
  const line = (n: number) => pts(n).map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const muted = 'rgba(255,255,255,0.14)';
  const second = color === C.yellow ? C.blue : C.yellow;
  if (kind === 'stat') return <div style={{fontSize: 34, fontWeight: 600, color, letterSpacing: '-0.03em', lineHeight: '54px'}}>{[42, 37, 51, 44, 39][i % 5]}</div>;
  if (kind === 'table') return <div style={{display: 'flex', flexDirection: 'column', gap: 5, paddingTop: 4}}>{[0, 1, 2, 3, 4].map((k) => <div key={k} style={{display: 'flex', gap: 6}}><div style={{flex: 2, height: 6, borderRadius: 2, background: k === 0 ? color : muted, opacity: k === 0 ? 0.7 : 1}} /><div style={{flex: 1, height: 6, borderRadius: 2, background: muted}} /></div>)}</div>;
  if (kind === 'bars') return <div style={{display: 'flex', alignItems: 'flex-end', gap: 4, height: H}}>{[0, 1, 2, 3, 4, 5].map((k) => <div key={k} style={{flex: 1, height: 10 + r(k) * 44, background: color, opacity: 0.85, borderRadius: 2}} />)}</div>;
  if (kind === 'hbars') return <div style={{display: 'flex', flexDirection: 'column', gap: 5, paddingTop: 2}}>{[0, 1, 2, 3].map((k) => <div key={k} style={{height: 8, width: `${30 + r(k) * 70}%`, background: color, opacity: 0.85, borderRadius: 2}} />)}</div>;
  if (kind === 'heat') return <div style={{display: 'grid', gridTemplateColumns: 'repeat(9, 1fr)', gap: 3, paddingTop: 2}}>{Array.from({length: 27}).map((_, k) => <div key={k} style={{height: 14, borderRadius: 2, background: color, opacity: 0.12 + r(k) * 0.85}} />)}</div>;
  if (kind === 'stacked') return <div style={{display: 'flex', alignItems: 'flex-end', gap: 5, height: H}}>{[0, 1, 2, 3, 4].map((k) => <div key={k} style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', height: '100%'}}><div style={{height: 6 + r(`a${k}`) * 16, background: second, opacity: 0.8}} /><div style={{height: 6 + r(`b${k}`) * 22, background: color, opacity: 0.85, borderRadius: '0 0 2px 2px'}} /></div>)}</div>;
  const svg = (children: React.ReactNode) => <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>{children}</svg>;
  if (kind === 'line' || kind === 'spark') return svg(<><polyline points={line(kind === 'spark' ? 12 : 7)} fill="none" stroke={color} strokeWidth={kind === 'spark' ? 1.6 : 2.4} strokeLinejoin="round" />{kind === 'line' ? <polyline points={line(7).split(' ').map((p) => { const [x, y] = p.split(','); return `${x},${Math.min(H - 2, Number(y) + 10)}`; }).join(' ')} fill="none" stroke={muted} strokeWidth={2} strokeDasharray="4 3" /> : null}</>);
  if (kind === 'area') { const p = line(8); return svg(<><polygon points={`0,${H} ${p} ${W},${H}`} fill={color} opacity={0.25} /><polyline points={p} fill="none" stroke={color} strokeWidth={2} /></>); }
  if (kind === 'step') { const p = pts(7); const d = p.map(([x, y], k) => (k === 0 ? `M${x},${y}` : `H${x}V${y}`)).join(''); return svg(<path d={d} fill="none" stroke={color} strokeWidth={2.2} />); }
  if (kind === 'scatter') return svg(<>{Array.from({length: 16}).map((_, k) => <circle key={k} cx={4 + r(`x${k}`) * (W - 8)} cy={4 + r(`y${k}`) * (H - 8)} r={2.6} fill={color} opacity={0.85} />)}</>);
  if (kind === 'gauge') { const v = 0.3 + r('g') * 0.6; const a = Math.PI * (1 - v); return svg(<><path d={`M ${W / 2 - 40} ${H - 4} A 40 40 0 0 1 ${W / 2 + 40} ${H - 4}`} fill="none" stroke={muted} strokeWidth={8} /><path d={`M ${W / 2 - 40} ${H - 4} A 40 40 0 0 1 ${W / 2 + 40 * Math.cos(a)} ${H - 4 - 40 * Math.sin(a)}`} fill="none" stroke={color} strokeWidth={8} /></>); }
  // pie / donut
  const slices = [0.45 + r('p0') * 0.15, 0.2 + r('p1') * 0.1];
  const cols = [color, second, muted];
  let acc = 0;
  const cx = W / 2;
  const cy = H / 2;
  const R = 25;
  return svg(<>{[...slices, 1 - slices[0]! - slices[1]!].map((s, k) => { const a0 = acc * 2 * Math.PI - Math.PI / 2; acc += s; const a1 = acc * 2 * Math.PI - Math.PI / 2; const large = s > 0.5 ? 1 : 0; return <path key={k} d={`M${cx},${cy} L${cx + R * Math.cos(a0)},${cy + R * Math.sin(a0)} A${R},${R} 0 ${large} 1 ${cx + R * Math.cos(a1)},${cy + R * Math.sin(a1)} Z`} fill={cols[k]} opacity={0.9} />; })}{kind === 'donut' ? <circle cx={cx} cy={cy} r={13} fill={C.panel} /> : null}</>);
};

const SprawlScene: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  // one artifact builds, then shrinks into the first tile of a growing grid
  const shrink = t(f, 80, 108, 0, 1, Easing.inOut(Easing.cubic));
  const dim = t(f, 196, 214, 1, 0.16);
  const BIG = [
    {title: 'late-orders v2', who: 'Maya · 3 weeks ago', n: '42', tag: 'Data pasted in on Tuesday'},
    {title: 'Late Orders FINAL', who: 'Dev · last month', n: '37', tag: 'Leaves out Newark'},
    {title: 'ops board (copy)', who: 'Priya · ?', n: '51', tag: 'Who owns this?'},
  ];
  const art = {x: interpolate(shrink, [0, 1], [560, 100]), y: interpolate(shrink, [0, 1], [270, 250]), w: interpolate(shrink, [0, 1], [800, 164]), h: interpolate(shrink, [0, 1], [560, 118])};
  return (
    <AbsoluteFill>
      <Header kicker="2025 – 2026 · early AI" title="Then you asked for artifacts. Everyone did." />
      {/* the grid */}
      <div style={{position: 'absolute', left: 100, top: 250, width: 1720, display: 'grid', gridTemplateColumns: 'repeat(10, 164px)', gap: 10, opacity: dim}}>
        {Array.from({length: 50}).map((_, i) => {
          if (i === 0) return <div key={i} style={{width: 164, height: 118}} />;
          const s = pop(f, 100 + i * 1.8, fps);
          const hue = Math.floor(random(`h${i}`) * 5);
          return (
            <div key={i} style={{width: 164, height: 118, background: C.panel, border: `1px solid ${C.line}`, borderRadius: 10, padding: 10, boxSizing: 'border-box', transform: `scale(${s})`, opacity: s}}>
              <div style={{fontSize: 12.5, color: C.text, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{TITLES[i % TITLES.length]}</div>
              <div style={{fontSize: 11, color: C.dim}}>{PEOPLE[(i * 7) % PEOPLE.length]} · {1 + (i % 9)}d ago</div>
              <div style={{height: 54, marginTop: 8}}>
                <TileChart i={i} color={TILE_COLORS[hue]!} />
              </div>
            </div>
          );
        })}
      </div>
      {/* the first artifact */}
      <div style={{position: 'absolute', left: art.x, top: art.y, width: art.w, height: art.h, background: C.panel, border: `1px solid ${C.line2}`, borderRadius: interpolate(shrink, [0, 1], [12, 10]), overflow: 'hidden', boxShadow: RAISE, opacity: t(f, 2, 14) * dim}}>
        <div style={{transform: `scale(${art.w / 800})`, transformOrigin: '0 0', width: 800, height: 560, padding: 28, boxSizing: 'border-box'}}>
          <div style={{fontSize: 30, fontWeight: 600, color: C.text}}>late-orders</div>
          <div style={{fontSize: 18, color: C.dim}}>Made by Claude for Maya · {f < 40 ? 'writing 9,400 tokens of HTML…' : 'just now'}</div>
          <div style={{display: 'flex', gap: 16, marginTop: 24, opacity: t(f, 36, 48)}}>
            {[['Late', '42'], ['Avg delay', '2.6 d'], ['At risk', '$8,221']].map(([k, v]) => (
              <div key={k} style={{flex: 1, background: C.panel2, border: `1px solid ${C.line}`, borderRadius: 10, padding: '14px 18px'}}>
                <div style={{fontSize: 16, color: C.dim}}>{k}</div>
                <div style={{fontSize: 40, fontWeight: 600, color: k === 'Late' ? C.accentSoft : C.text}}>{v}</div>
              </div>
            ))}
          </div>
          <div style={{display: 'flex', alignItems: 'flex-end', gap: 16, height: 240, marginTop: 30}}>
            {[17, 11, 9, 3, 2].map((v, i) => (
              <div key={i} style={{flex: 1, height: `${(v / 17) * 100 * t(f, 44 + i * 4, 64 + i * 4)}%`, background: C.accent, borderRadius: 6}} />
            ))}
          </div>
        </div>
      </div>
      <div style={{position: 'absolute', right: 100, top: 128, textAlign: 'right', opacity: t(f, 100, 112)}}>
        <div style={{fontSize: 72, fontWeight: 600, color: C.text, fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.04em', lineHeight: 1}}>{num(t(f, 100, 196, 1, 1284, Easing.in(Easing.quad)))}</div>
        <div style={{fontSize: 17, color: C.dim}}>artifacts</div>
      </div>
      {BIG.map((b, i) => {
        const s = pop(f, 204 + i * 9, fps);
        return (
          <div key={b.title} style={{position: 'absolute', left: 180 + i * 540, top: 330, width: 480, background: C.panel, border: `1px solid ${C.line2}`, borderRadius: 12, padding: 26, boxSizing: 'border-box', opacity: s, transform: `translateY(${(1 - s) * 40}px)`, boxShadow: '0 30px 80px rgba(0,0,0,0.6)'}}>
            <div style={{fontSize: 24, fontWeight: 600, color: C.text}}>{b.title}</div>
            <div style={{fontSize: 18, color: C.dim}}>{b.who}</div>
            <div style={{fontSize: 20, color: C.dim, marginTop: 18}}>Late orders this week</div>
            <div style={{fontSize: 100, fontWeight: 600, color: C.text, lineHeight: 1.05, letterSpacing: '-0.04em'}}>{b.n}</div>
            <div style={{display: 'inline-block', marginTop: 10, fontSize: 18, fontWeight: 500, color: C.red, background: 'rgba(235,87,87,0.1)', border: '1px solid rgba(235,87,87,0.35)', borderRadius: 999, padding: '5px 14px', opacity: t(f, 236 + i * 8, 248 + i * 8)}}>{b.tag}</div>
          </div>
        );
      })}
      <Caption at={214}>Each one is frozen: its own copy of the data, its own layout, its own answer.</Caption>
    </AbsoluteFill>
  );
};

// ───────────────────────── 5. 2027: composed, not generated ─────────────────────────

const COMPONENTS = ['Stat', 'Table', 'Bar chart', 'Timeline', 'Action button', 'Trend'];

const COMPOSE_SRC = `// Built once by your team. Reviewed once.
export const ordersLate = defineCapability({
  name: 'orders.late',
  input: z.object({ warehouse: z.string().optional() }),
  effect: 'read',
  handler: (ctx, q) => ctx.store.lateOrders(q),
});

// Claude composes it from your components, per question.
compose(ordersLate, [Stat, BarChart, Table, Timeline]);`;
const COMPOSED = ['Stat', 'Bar chart', 'Table', 'Timeline'];

const ComposeIntro: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const chars = t(f, 26, 150, 0, COMPOSE_SRC.length, Easing.linear);
  const lastLine = t(f, 156, 172);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 100, top: 118}}>
        <div style={{fontSize: 66, fontWeight: 600, letterSpacing: '-0.045em', lineHeight: 1.1, opacity: t(f, 2, 16), transform: `translateY(${t(f, 2, 16, 14, 0)}px)`}}>
          <span style={GRAD}>Not generated. </span>
          <span style={plateText('dusk')}>Composed.</span>
        </div>
        <div style={{fontSize: 26, color: C.dim, marginTop: 10, opacity: t(f, 12, 26)}}>Your team builds the components once. Claude puts them together for each question, with live data.</div>
      </div>
      <Plate x={84} y={300} w={1110} h={640} name="dusk" pad={44} sweep={t(f, 0, 240)} style={{opacity: t(f, 10, 26), transform: `translateY(${t(f, 10, 30, 30, 0)}px)`}}>
        <Window title="packages/core/src/capabilities/orders.ts">
          <div style={{padding: '14px 34px'}}>
            <Code src={COMPOSE_SRC} chars={chars} size={26} font={MONO} highlight={[10]} dimOthers={0.55 * lastLine} />
          </div>
        </Window>
      </Plate>
      <div style={{position: 'absolute', left: 1250, top: 318, width: 570}}>
        <div style={{fontSize: 16, fontWeight: 500, color: C.dim, marginBottom: 12, opacity: t(f, 30, 44)}}>ACME component library</div>
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14}}>
          {COMPONENTS.map((c, i) => {
            const s = pop(f, 34 + i * 6, fps);
            const k = COMPOSED.indexOf(c);
            const lit = k < 0 ? 0 : t(f, 160 + k * 7, 172 + k * 7);
            return (
              <div key={c} style={{height: 182, background: lit > 0 ? `${windowFill} padding-box, ${plates.dusk} border-box` : C.panel, border: lit > 0 ? '1.5px solid transparent' : `1.5px solid ${C.line2}`, borderRadius: 14, padding: 18, boxSizing: 'border-box', opacity: s * (1 - 0.45 * t(f, 160, 172) * (k < 0 ? 1 : 0)), transform: `translateY(${(1 - s) * 30}px) scale(${1 + 0.03 * lit})`, boxShadow: lit > 0 ? `0 0 ${40 * lit}px rgba(176,68,200,0.35)` : RAISE}}>
                <div style={{fontSize: 14, color: lit > 0 ? hue.pink : C.dim}}>{lit > 0 ? 'composed' : 'component'}</div>
                <div style={{fontSize: 22, fontWeight: 600, color: C.text, marginTop: 4}}>{c}</div>
                <MiniGlyph kind={c} />
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const MiniGlyph: React.FC<{kind: string}> = ({kind}) => {
  const common: React.CSSProperties = {marginTop: 14, height: 46};
  if (kind === 'Stat') return <div style={{...common, fontSize: 34, fontWeight: 600, color: C.accentSoft}}>42</div>;
  if (kind === 'Table') return <div style={{...common, display: 'flex', flexDirection: 'column', gap: 6}}>{[0, 1, 2].map((i) => <div key={i} style={{height: 8, borderRadius: 3, background: C.line2}} />)}</div>;
  if (kind === 'Bar chart') return <div style={{...common, display: 'flex', alignItems: 'flex-end', gap: 6}}>{[0.9, 0.5, 0.3, 0.7].map((h, i) => <div key={i} style={{flex: 1, height: `${h * 100}%`, background: C.accent, borderRadius: 2}} />)}</div>;
  if (kind === 'Timeline') return <div style={{...common, display: 'flex', alignItems: 'center', gap: 8}}>{[0, 1, 2, 3].map((i) => <React.Fragment key={i}><div style={{width: 10, height: 10, borderRadius: 5, background: i < 3 ? C.accent : C.line2}} />{i < 3 ? <div style={{flex: 1, height: 2, background: C.line2}} /> : null}</React.Fragment>)}</div>;
  if (kind === 'Action button') return <div style={{...common}}><span style={{display: 'inline-block', fontSize: 15, fontWeight: 500, color: '#fff', background: C.accent, borderRadius: 7, padding: '6px 12px'}}>Refund</span></div>;
  return (
    <svg width="100%" height="46" viewBox="0 0 170 46" style={{marginTop: 14}}>
      <polyline points="0,38 28,30 56,34 84,20 112,24 140,10 170,6" fill="none" stroke={C.accentSoft} strokeWidth={3} strokeLinejoin="round" />
    </svg>
  );
};

// ───────────────────────── 6. 2027: the conversation builds the dashboard ─────────────────────────

const CW = 1110; // card width inside the chat
type Block = {at: number; h: number; kind: 'user' | 'pill' | 'cardA' | 'cardB' | 'cardC' | 'cardD' | 'note'; text?: string};
const BLOCKS: Block[] = [
  {at: 0, h: 58, kind: 'user', text: 'Which orders are late this week?'},
  {at: 26, h: 40, kind: 'pill', text: 'acme · late_orders'},
  {at: 40, h: 300, kind: 'cardA'},
  {at: 150, h: 58, kind: 'user', text: 'Just Reno. Why are they stuck?'},
  {at: 172, h: 40, kind: 'pill', text: 'acme · late_orders  { warehouse: "Reno", by: "reason" }'},
  {at: 186, h: 446, kind: 'cardB'},
  {at: 412, h: 300, kind: 'cardC'},
  {at: 572, h: 58, kind: 'user', text: 'Make this a weekly trend for the ops channel.'},
  {at: 594, h: 40, kind: 'pill', text: 'acme · late_orders_trend  { weeks: 8 }'},
  {at: 608, h: 290, kind: 'cardD'},
];
const GAP = 16;
const TOPS = BLOCKS.reduce<number[]>((acc, b, i) => [...acc, i === 0 ? 0 : acc[i - 1]! + BLOCKS[i - 1]!.h + GAP], []);
const VIEW = 716 - 56 - 52 - 40; // window body inside the plate, less the top inset
const SCROLL_TARGETS = BLOCKS.map((b, i) => Math.max(0, TOPS[i]! + b.h - VIEW));

function scrollAt(f: number): number {
  let s = 0;
  for (let i = 0; i < BLOCKS.length; i++) {
    const b = BLOCKS[i]!;
    if (f < b.at) break;
    const prev = s;
    s = prev + (SCROLL_TARGETS[i]! > prev ? (SCROLL_TARGETS[i]! - prev) * t(f, b.at, b.at + 18, 0, 1, Easing.inOut(Easing.cubic)) : 0);
    s = Math.max(prev, s);
  }
  return s;
}

const CardShell: React.FC<{title: string; right?: React.ReactNode; h: number; children: React.ReactNode; lit?: number}> = ({title, right, h, children, lit = 0}) => (
  <div style={{width: CW, height: h, background: C.panel, border: `1px solid ${lit > 0 ? `rgba(199,168,255,${0.25 + 0.5 * lit})` : C.line2}`, borderRadius: 12, overflow: 'hidden', boxShadow: RAISE, position: 'relative'}}>
    <div style={{height: 50, display: 'flex', alignItems: 'center', gap: 12, padding: '0 20px', borderBottom: `1px solid ${C.line}`}}>
      <Logo size={24} />
      <div style={{fontSize: 18, fontWeight: 600, color: C.text}}>{title}</div>
      <div style={{marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, color: C.dim}}>{right ?? <><div style={{width: 7, height: 7, borderRadius: 4, background: C.green}} />Live</>}</div>
    </div>
    {children}
  </div>
);

const StatStrip: React.FC<{items: [string, string, string?][]}> = ({items}) => (
  <div style={{height: 82, display: 'flex', alignItems: 'center', gap: 44, padding: '0 20px', borderBottom: `1px solid ${C.line}`}}>
    {items.map(([v, l, c]) => (
      <div key={l}>
        <div style={{fontSize: 34, fontWeight: 600, letterSpacing: '-0.03em', color: c ?? C.text, lineHeight: 1.1}}>{v}</div>
        <div style={{fontSize: 14, color: C.dim}}>{l}</div>
      </div>
    ))}
  </div>
);

const StatusDot: React.FC<{done?: boolean}> = ({done}) =>
  done ? (
    <svg width={16} height={16} viewBox="0 0 16 16"><circle cx={8} cy={8} r={7} fill={C.accent} /><path d="M5 8.2 L7.2 10.2 L11 6" stroke="#fff" strokeWidth={1.6} fill="none" strokeLinecap="round" /></svg>
  ) : (
    <svg width={16} height={16} viewBox="0 0 16 16"><circle cx={8} cy={8} r={6.5} stroke={C.yellow} strokeWidth={1.5} fill="none" /><path d="M8 4 A4 4 0 0 1 8 12 Z" fill={C.yellow} /></svg>
  );

const Row: React.FC<{cells: React.ReactNode[]; widths: number[]; highlight?: number}> = ({cells, widths, highlight = 0}) => (
  <div style={{height: 42, display: 'flex', alignItems: 'center', padding: '0 20px', borderTop: `1px solid ${C.line}`, fontSize: 16, color: C.text, background: `rgba(155,107,255,${0.14 * highlight})`}}>
    {cells.map((c, i) => (
      <div key={i} style={{width: widths[i], display: 'flex', alignItems: 'center', gap: 10}}>{c}</div>
    ))}
  </div>
);

const ConversationScene: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const scroll = scrollAt(f);

  // click timeline
  const CLICK_BAR = 330;
  const CLICK_ROW = 396;
  const CLICK_REFUND = 520;
  const barOpen = f >= CLICK_BAR + 3;
  const refunded = f >= CLICK_REFUND + 3;

  // block geometry used for the cursor (content coordinates, before scrolling)
  const topB = TOPS[5]!;
  const topC = TOPS[6]!;
  const barTarget = {x: 24 + 170 + 260, y: topB + 50 + 82 + 46};
  const rowTarget = {x: 24 + 90, y: topB + 50 + 82 + 150 + 22 + 42 / 2};
  const refundTarget = {x: 24 + 108, y: topC + 50 + 4 * 44 + 36};
  const path: [number, {x: number; y: number}][] = [
    [290, {x: barTarget.x + 240, y: barTarget.y + 170}],
    [CLICK_BAR - 4, barTarget],
    [CLICK_ROW - 4, rowTarget],
    [CLICK_REFUND - 4, refundTarget],
    [560, {x: refundTarget.x + 200, y: refundTarget.y + 120}],
  ];
  const seg = path.findIndex(([at]) => f < at);
  const curPos = (() => {
    if (seg === 0) return path[0]![1];
    if (seg === -1) return path[path.length - 1]![1];
    const [a0, p0] = path[seg - 1]!;
    const [a1, p1] = path[seg]!;
    const k = t(f, a0 + 8, a1, 0, 1, Easing.inOut(Easing.cubic));
    return {x: p0.x + (p1.x - p0.x) * k, y: p0.y + (p1.y - p0.y) * k};
  })();
  const pressed = [CLICK_BAR, CLICK_ROW, CLICK_REFUND].some((c) => f >= c && f < c + 5);

  // which library components are in use
  const USED: [string, number][] = [['Stat', 44], ['Table', 44], ['Bar chart', 190], ['Timeline', 412], ['Action button', 412], ['Trend', 612]];
  const modelTokens = f < 44 ? 0 : f < 190 ? 120 : f < 612 ? 250 : 390;
  const clicks = [CLICK_BAR, CLICK_ROW, CLICK_REFUND].filter((c) => f >= c).length;

  const renderBlock = (b: Block, i: number) => {
    const s = pop(f, b.at, fps);
    const style: React.CSSProperties = {position: 'absolute', left: 24, top: TOPS[i], opacity: s, transform: `translateY(${(1 - s) * 18}px)`};
    if (b.kind === 'user')
      return (
        <div key={i} style={{...style, left: 0, width: CW + 24, display: 'flex', justifyContent: 'flex-end'}}>
          <div style={{fontSize: 21, fontWeight: 500, color: C.text, background: 'rgba(255,255,255,0.05)', border: `1px solid ${C.line}`, borderRadius: 10, padding: '12px 18px'}}>{typed(b.text!, f, b.at, 1.6)}</div>
        </div>
      );
    if (b.kind === 'pill')
      return (
        <div key={i} style={{...style, display: 'inline-flex', alignItems: 'center', gap: 10, fontFamily: MONO, fontSize: 15, color: C.dim, border: `1px solid ${C.line}`, borderRadius: 999, padding: '7px 14px'}}>
          <span style={{color: C.green}}>●</span> {b.text}
        </div>
      );
    if (b.kind === 'cardA')
      return (
        <div key={i} style={style}>
          <CardShell title="Late orders · this week" h={b.h}>
            <StatStrip items={[['42', 'late', C.accentSoft], ['$8,328', 'at risk'], ['Reno 17 · Dallas 11 · Newark 9', 'by warehouse']]} />
            <div style={{height: 34, display: 'flex', alignItems: 'center', padding: '0 20px', fontSize: 13, color: C.faint}}>
              {['Order', 'Customer', 'Warehouse', 'Late'].map((h, k) => <div key={k} style={{width: [200, 260, 200, 120][k]}}>{h}</div>)}
            </div>
            {[['ORD-10412', 'J. Rivera', 'Reno', 6], ['ORD-10433', 'K. Okafor', 'Reno', 5], ['ORD-10437', 'L. Chen', 'Dallas', 5]].map(([id, who, wh, d]) => (
              <Row key={String(id)} widths={[200, 260, 200, 120]} cells={[<><StatusDot /><span style={{fontFamily: MONO, fontSize: 14, color: C.dim}}>{id}</span></>, who, <span style={{color: C.dim}}>{wh}</span>, <span style={{color: C.yellow, fontWeight: 500}}>{d}d</span>]} />
            ))}
          </CardShell>
        </div>
      );
    if (b.kind === 'cardB') {
      const bars: [string, number][] = [['Held at hub', 11], ['Label made', 4], ['Exception', 2]];
      const rows = [['ORD-10412', 'J. Rivera', 'held since Dec 4'], ['ORD-10433', 'K. Okafor', 'held since Dec 5'], ['ORD-10471', 'S. Novak', 'held since Dec 5']];
      return (
        <div key={i} style={style}>
          <CardShell title="Late orders · Reno · by reason" h={b.h}>
            <StatStrip items={[['17', 'late in Reno', C.accentSoft], ['11', 'held at the hub', C.yellow], ['3.1 d', 'average delay']]} />
            <div style={{padding: '16px 20px 0', height: 150, boxSizing: 'border-box'}}>
              {bars.map(([k, v], j) => {
                const sel = barOpen && j === 0;
                return (
                  <div key={k} style={{display: 'flex', alignItems: 'center', gap: 14, height: 40}}>
                    <div style={{width: 150, fontSize: 16, color: sel ? C.text : C.dim}}>{k}</div>
                    <div style={{height: 24, borderRadius: 5, width: (v / 11) * 520 * t(f, b.at + 10 + j * 5, b.at + 30 + j * 5), background: sel ? C.accentSoft : C.accent, boxShadow: sel ? `0 0 18px rgba(199,168,255,0.6)` : 'none'}} />
                    <div style={{fontSize: 16, fontWeight: 600, color: C.text}}>{v}</div>
                  </div>
                );
              })}
            </div>
            <div style={{height: 22, padding: '0 20px', fontSize: 13, color: C.faint}}>{barOpen ? 'Held at hub · 11 orders' : 'Click a bar to see its orders'}</div>
            {barOpen
              ? rows.map(([id, who, why], j) => (
                  <div key={id} style={{opacity: t(f, CLICK_BAR + 3 + j * 3, CLICK_BAR + 12 + j * 3)}}>
                    <Row widths={[220, 240, 300]} highlight={j === 0 && f >= CLICK_ROW ? 1 : 0} cells={[<><StatusDot done={j === 0 && refunded} /><span style={{fontFamily: MONO, fontSize: 14, color: C.dim}}>{id}</span></>, who, <span style={{color: C.dim}}>{why}</span>]} />
                  </div>
                ))
              : null}
          </CardShell>
        </div>
      );
    }
    if (b.kind === 'cardC') {
      const events = [['Dec 2', 'Label created'], ['Dec 3', 'Arrived at Reno hub'], ['Dec 4', 'Held: address check'], ['Dec 10', refunded ? 'Refunded by you' : 'Still held, 6 days late']];
      return (
        <div key={i} style={style}>
          <CardShell title="ORD-10412 · J. Rivera · $184.20" h={b.h} right={<span>opened from the card · 0 tokens</span>}>
            <div style={{padding: '8px 20px'}}>
              {events.map(([d, e], j) => (
                <div key={j} style={{height: 44, display: 'flex', alignItems: 'center', gap: 16}}>
                  <div style={{width: 12, height: 12, borderRadius: 6, background: j === 3 ? (refunded ? C.green : C.yellow) : C.accent}} />
                  <div style={{width: 80, fontSize: 15, color: C.dim}}>{d}</div>
                  <div style={{fontSize: 17, color: j === 3 && refunded ? C.green : C.text}}>{e}</div>
                </div>
              ))}
              <div style={{marginTop: 4, display: 'flex', gap: 12, alignItems: 'center'}}>
                {refunded ? (
                  <div style={{fontSize: 17, fontWeight: 600, color: C.green, padding: '8px 0'}}>Refunded ✓ · one server call, as you</div>
                ) : (
                  <>
                    <div style={{fontSize: 16, fontWeight: 500, color: '#fff', background: C.accent, borderRadius: 8, padding: '8px 16px', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.2)'}}>Refund $184.20</div>
                    <div style={{fontSize: 16, fontWeight: 500, color: C.text, border: `1px solid ${C.line2}`, borderRadius: 8, padding: '7px 16px'}}>Email customer</div>
                  </>
                )}
              </div>
            </div>
          </CardShell>
        </div>
      );
    }
    if (b.kind === 'cardD') {
      const pts = [22, 26, 24, 31, 29, 35, 31, 42];
      const k = t(f, b.at + 8, b.at + 50, 0, 1, Easing.inOut(Easing.cubic));
      const W = 1060;
      const H = 170;
      const xy = pts.map((v, j) => [20 + (j * (W - 40)) / (pts.length - 1), H - 10 - ((v - 18) / 26) * (H - 30)] as const);
      const shown = xy.slice(0, Math.max(2, Math.ceil(k * xy.length)));
      return (
        <div key={i} style={style}>
          <CardShell title="Late orders · weekly · last 8 weeks" h={b.h} right={<span>posted to #ops ✓</span>}>
            <div style={{display: 'flex', gap: 40, padding: '12px 20px 0'}}>
              <div><div style={{fontSize: 30, fontWeight: 600, color: C.accentSoft}}>42</div><div style={{fontSize: 14, color: C.dim}}>this week</div></div>
              <div><div style={{fontSize: 30, fontWeight: 600, color: C.red}}>+35%</div><div style={{fontSize: 14, color: C.dim}}>vs last week</div></div>
            </div>
            <svg width={W} height={H} style={{marginLeft: 25}}>
              {[0, 1, 2].map((g) => <line key={g} x1={20} x2={W - 20} y1={20 + g * 60} y2={20 + g * 60} stroke="rgba(255,255,255,0.06)" />)}
              <polyline points={shown.map(([x, y]) => `${x},${y}`).join(' ')} fill="none" stroke={C.accentSoft} strokeWidth={3} strokeLinejoin="round" />
              {shown.map(([x, y], j) => <circle key={j} cx={x} cy={y} r={4} fill={C.accentSoft} />)}
            </svg>
          </CardShell>
        </div>
      );
    }
    return null;
  };

  return (
    <AbsoluteFill>
      <Header kicker="2027 · the MCP App" title="The conversation builds the dashboard" color={C.green} />
      <Plate x={72} y={240} w={1236} h={716} name="dusk" pad={28} sweep={t(f, 0, 760)}>
        <Window title="Claude · ACME connector">
          <div style={{position: 'absolute', left: 0, right: 0, top: 20, transform: `translateY(${-scroll}px)`}}>
            {BLOCKS.map((b, i) => (f >= b.at ? renderBlock(b, i) : null))}
            {[CLICK_BAR, CLICK_ROW, CLICK_REFUND].map((c, k) => (
              <Ripple key={k} at={c} x={[barTarget, rowTarget, refundTarget][k]!.x + 4} y={[barTarget, rowTarget, refundTarget][k]!.y + 4} />
            ))}
            {f >= 290 && f < 575 ? <Cursor x={curPos.x} y={curPos.y} pressed={pressed} opacity={t(f, 290, 300) * t(f, 556, 572, 1, 0)} /> : null}
          </div>
  </Window>
      </Plate>

      {/* the team's component library */}
      <div style={{position: 'absolute', left: 1320, top: 250, width: 500}}>
        <div style={{fontSize: 16, color: C.dim, fontWeight: 500, marginBottom: 10}}>ACME component library</div>
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10}}>
          {USED.map(([name, at]) => {
            const lit = t(f, at, at + 12);
            return (
              <div key={name} style={{height: 54, display: 'flex', alignItems: 'center', gap: 10, padding: '0 14px', background: C.panel, border: `1px solid ${lit > 0 ? `rgba(199,168,255,${0.2 + 0.6 * lit})` : C.line}`, borderRadius: 10, boxShadow: lit > 0 ? `0 0 ${20 * lit}px rgba(155,107,255,0.3)` : 'none'}}>
                <div style={{width: 8, height: 8, borderRadius: 4, background: lit > 0 ? C.accentSoft : C.faint}} />
                <div style={{fontSize: 17, fontWeight: 500, color: lit > 0 ? C.text : C.dim}}>{name}</div>
                <div style={{marginLeft: 'auto', fontSize: 13, color: C.accentSoft, opacity: lit}}>in use</div>
              </div>
            );
          })}
        </div>
        <div style={{marginTop: 30, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10}}>
          {[
            ['Claude read', `${num(modelTokens)} tokens`, C.yellow],
            ['Clicks in the cards', `${clicks} · 0 tokens`, C.accentSoft],
            ['Data', 'live from ACME', C.green],
            ['Runs as', 'you, with your access', C.text],
          ].map(([k, v, c]) => (
            <div key={k} style={{background: C.panel, border: `1px solid ${C.line}`, borderRadius: 10, padding: '12px 14px'}}>
              <div style={{fontSize: 14, color: C.dim}}>{k}</div>
              <div style={{fontSize: 20, fontWeight: 600, color: c, marginTop: 2, fontVariantNumeric: 'tabular-nums'}}>{v}</div>
            </div>
          ))}
        </div>
      </div>
      <Caption at={44} until={286}>Claude picks the components and fills them with live data. No HTML written, no rows read.</Caption>
      <Caption at={292} until={566}>Then you work in the card: filter, drill in, refund. Every click is one server call, as you.</Caption>
      <Caption at={574}>Every new question gets its own view. Nothing to maintain afterwards.</Caption>
    </AbsoluteFill>
  );
};

// ───────────────────────── 7. the timeline, recapped ─────────────────────────

const RecapScene: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cols = [
    {era: 'Pre-AI', title: 'Internal tools', points: ['A page for every feature', 'Everyone inherits the cruft', 'New question → new page'], tone: C.dim},
    {era: '2025 – 2026', title: 'CLIs + artifacts', points: ['Walls of text, ~38k tokens an answer', '1,284 frozen artifacts', 'Three answers to one question'], tone: C.dim},
    {era: '2027', title: 'MCP Apps', points: ['One component library, reviewed once', 'Composed per question, with live data', 'Every click runs on your server, as you'], tone: C.accentSoft},
  ];
  return (
    <AbsoluteFill>
      <Header kicker="The timeline" title="How your team sees the company" />
      <div style={{position: 'absolute', left: 160, right: 160, top: 430, height: 2, background: C.line2}}>
        <div style={{height: 2, width: `${t(f, 6, 60, 0, 100, Easing.inOut(Easing.cubic))}%`, background: `linear-gradient(90deg, rgba(155,107,255,0.15), ${C.accent})`}} />
      </div>
      {cols.map((c, i) => {
        const s = pop(f, 16 + i * 22, fps);
        const hot = i === 2;
        return (
          <div key={c.era} style={{position: 'absolute', left: 160 + i * 540, top: 416, width: 500, opacity: s, transform: `translateY(${(1 - s) * 24}px)`}}>
            <div style={{width: 30, height: 30, borderRadius: 15, background: hot ? C.accent : C.panel2, border: `2px solid ${hot ? C.accentSoft : C.line2}`, boxShadow: hot ? `0 0 24px ${C.accent}` : 'none', boxSizing: 'border-box', marginLeft: 0, marginTop: -14}} />
            <div style={{marginTop: 18, fontSize: 18, fontWeight: 600, ...(hot ? plateText('dusk') : {color: C.dim})}}>{c.era}</div>
            <div style={{fontSize: 40, fontWeight: 600, letterSpacing: '-0.03em', ...(hot ? {color: C.text} : {color: '#B9BEC6'})}}>{c.title}</div>
            <div style={{marginTop: 18, background: hot ? `${windowFill} padding-box, ${plates.dusk} border-box` : C.panel, border: hot ? '2px solid transparent' : `1px solid ${C.line}`, boxShadow: hot ? '0 30px 80px rgba(176,68,200,0.30)' : 'none', borderRadius: 12, padding: '18px 22px', width: 470, boxSizing: 'border-box'}}>
              {c.points.map((p, k) => (
                <div key={p} style={{fontSize: 21, color: hot ? C.text : C.sub, lineHeight: '38px', opacity: t(f, 40 + i * 22 + k * 6, 52 + i * 22 + k * 6), display: 'flex', gap: 10}}>
                  <span style={{color: hot ? hue.pink : C.faint}}>{hot ? '✓' : '·'}</span>
                  {p}
                </div>
              ))}
            </div>
          </div>
        );
      })}
      <Caption at={130}>Keep the CLI underneath. Put composed, live views on top.</Caption>
    </AbsoluteFill>
  );
};

// ───────────────────────── 8. end ─────────────────────────

const EndScene: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div style={{marginTop: 40, textAlign: 'center'}}>
        {['Build the components once.', 'Let the conversation build the dashboard.'].map((l, i) => (
          <div key={l} style={{fontSize: 70, fontWeight: 600, letterSpacing: '-0.045em', lineHeight: 1.18, opacity: t(f, 10 + i * 16, 26 + i * 16), transform: `translateY(${t(f, 10 + i * 16, 26 + i * 16, 18, 0)}px)`, ...(i === 1 ? plateText('dusk') : GRAD)}}>
            {l}
          </div>
        ))}
      </div>
      <div style={{marginTop: 40, fontSize: 28, color: C.dim, opacity: t(f, 50, 66)}}>A starter for your team's CLI and MCP App, ready to deploy</div>
    </AbsoluteFill>
  );
};

// ───────────────────────── timeline ─────────────────────────

/** [component, frames, era on the rail (-1 hides it)] */
const SCENES: [React.FC, number, number][] = [
  [TitleScene, 435, -1],
  [AdminScene, 390, 0],
  [FrozenScene, 210, 0],
  [CliScene, 320, 1],
  [SprawlScene, 330, 1],
  [ComposeIntro, 250, 2],
  [ConversationScene, 760, 2],
  [RecapScene, 300, -1],
  [EndScene, 170, -1],
];

export const STORY_TOTAL = SCENES.reduce((a, [, d]) => a + d, 0);

const RailLayer: React.FC = () => {
  const f = useCurrentFrame();
  let from = 0;
  for (const [, dur, era] of SCENES) {
    if (f < from + dur) {
      const inEra = SCENES.filter((s) => s[2] === era);
      const eraStart = SCENES.slice(0, SCENES.findIndex((s) => s[2] === era)).reduce((a, s) => a + s[1], 0);
      const eraLen = inEra.reduce((a, s) => a + s[1], 0);
      const progress = era < 0 ? 1 : Math.min(1, (f - eraStart) / eraLen);
      const railStart = SCENES[0]![1];
      const railEnd = SCENES.slice(0, SCENES.findIndex((s) => s[0] === RecapScene)).reduce((a, s) => a + s[1], 0);
      const opacity = interpolate(f, [railStart, railStart + 16, railEnd - 12, railEnd], [0, 1, 1, 0], CL);
      return <Rail era={era < 0 ? 2 : era} progress={progress} opacity={opacity} />;
    }
    from += dur;
  }
  return null;
};

export const Story: React.FC = () => {
  let from = 0;
  return (
    <AbsoluteFill style={{background: `radial-gradient(1400px 620px at 50% -12%, rgba(176,68,200,0.13), transparent 62%), radial-gradient(900px 500px at 100% 110%, rgba(106,69,238,0.10), transparent 60%), ${C.bg}`, fontFamily: SANS, color: C.text}}>
      {SCENES.map(([Comp, dur], i) => {
        const s = (
          <Sequence key={i} from={from} durationInFrames={dur}>
            <Scene dur={dur} opening={i === 0}>
              <Comp />
            </Scene>
          </Sequence>
        );
        from += dur;
        return s;
      })}
      <RailLayer />
    </AbsoluteFill>
  );
};

import React from 'react';
import {ink, plates, radius, shadow, syntax, windowFill, type PlateName} from './tokens';

/**
 * A gradient plate: the coloured frame a hero object sits on. Position it absolutely and put a <Window> inside.
 * `glow` adds a soft wash of the plate colour around it, `grain` a faint light sweep so large plates are not flat.
 */
export const Plate: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  name?: PlateName;
  pad?: number;
  glow?: number;
  sweep?: number; // 0..1, moves the light across the plate
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({x, y, w, h, name = 'dusk', pad = 56, glow = 1, sweep = 0.3, style, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, ...style}}>
    {glow > 0 ? <div style={{position: 'absolute', inset: 30, background: plates[name], filter: 'blur(70px)', opacity: 0.35 * glow, borderRadius: radius.plate}} /> : null}
    <div style={{position: 'absolute', inset: 0, background: plates[name], borderRadius: radius.plate, overflow: 'hidden', boxShadow: `${shadow.plate}, inset 0 1px 0 rgba(255,255,255,0.25), inset 0 0 0 1px rgba(255,255,255,0.10)`}}>
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(900px 500px at ${-10 + sweep * 120}% -20%, rgba(255,255,255,0.22), transparent 60%)`}} />
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(800px 500px at 100% 120%, rgba(40,10,90,0.45), transparent 60%)'}} />
    </div>
    <div style={{position: 'absolute', inset: pad}}>{children}</div>
  </div>
);

/** A window with traffic lights and a centred title. Fills its parent unless given a size. */
export const Window: React.FC<{
  title?: string;
  w?: number | string;
  h?: number | string;
  lights?: 'grey' | 'colour';
  bodyStyle?: React.CSSProperties;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({title, w = '100%', h = '100%', lights = 'grey', bodyStyle, style, children}) => {
  const dots = lights === 'colour' ? ['#FF6B8A', '#F5CF6B', '#5FD3A1'] : ['rgba(255,255,255,0.22)', 'rgba(255,255,255,0.22)', 'rgba(255,255,255,0.22)'];
  return (
    <div style={{width: w, height: h, background: windowFill, borderRadius: radius.window, border: '1px solid rgba(255,255,255,0.12)', boxShadow: shadow.window, overflow: 'hidden', display: 'flex', flexDirection: 'column', ...style}}>
      <div style={{height: 52, flexShrink: 0, position: 'relative', display: 'flex', alignItems: 'center', padding: '0 22px', gap: 10}}>
        {dots.map((c, i) => (
          <div key={i} style={{width: 14, height: 14, borderRadius: 7, background: c}} />
        ))}
        {title ? <div style={{position: 'absolute', left: 0, right: 0, textAlign: 'center', fontSize: 16, fontWeight: 500, color: 'rgba(237,230,245,0.75)', pointerEvents: 'none'}}>{title}</div> : null}
      </div>
      <div style={{flex: 1, position: 'relative', overflow: 'hidden', ...bodyStyle}}>{children}</div>
    </div>
  );
};

// ───────────── code ─────────────

type Tok = {t: string; c: string};
const KEYWORDS = new Set(['const', 'let', 'await', 'async', 'if', 'else', 'return', 'export', 'import', 'from', 'new', 'type', 'interface', 'function', 'true', 'false', 'null', 'undefined', 'as']);

/** A small TypeScript tokenizer: enough for slides, not a parser. */
export function tokenize(src: string): Tok[] {
  const out: Tok[] = [];
  const re = /(\/\/[^\n]*)|(`(?:\\.|\$\{[^}]*\}|[^`\\])*`)|('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*")|(\b\d[\d_.]*\b)|([A-Za-z_$][\w$]*)|(\s+)|(.)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    const [all, comment, tpl, str, numb, word, space] = m;
    if (comment) out.push({t: all, c: syntax.comment});
    else if (tpl) {
      // split template literals so ${...} reads as code
      for (const part of tpl.split(/(\$\{[^}]*\})/)) if (part) out.push({t: part, c: part.startsWith('${') ? syntax.interp : syntax.string});
    } else if (str) out.push({t: all, c: syntax.string});
    else if (numb) out.push({t: all, c: syntax.number});
    else if (word) {
      const rest = src.slice(re.lastIndex);
      const c = KEYWORDS.has(word)
        ? syntax.keyword
        : /^\s*\(/.test(rest)
          ? syntax.fn
          : /^\s*:(?!:)/.test(rest) && !/^\s*:\s*\w+\s*[,;)]/.test(rest)
            ? syntax.key
            : /^[A-Z]/.test(word)
              ? syntax.type
              : syntax.ident;
      out.push({t: all, c});
    } else if (space) out.push({t: all, c: syntax.plain});
    else out.push({t: all, c: syntax.punct});
  }
  return out;
}

/**
 * Syntax-coloured code. `chars` types it out (pass a growing number); `highlight` lights whole lines (1-based),
 * dimming the rest.
 */
export const Code: React.FC<{
  src: string;
  chars?: number;
  size?: number;
  lineHeight?: number;
  font: string;
  highlight?: number[];
  dimOthers?: number; // 0..1
  caret?: boolean;
}> = ({src, chars = Infinity, size = 24, lineHeight = 1.6, font, highlight = [], dimOthers = 0, caret = true}) => {
  const lines = src.split('\n');
  let budget = chars;
  const typing = chars < src.length;
  return (
    <div style={{fontFamily: font, fontSize: size, fontWeight: 500, lineHeight, whiteSpace: 'pre', fontVariantLigatures: 'none'}}>
      {lines.map((line, li) => {
        const toks = tokenize(line);
        const lit = highlight.includes(li + 1);
        const visible: Tok[] = [];
        for (const tk of toks) {
          if (budget <= 0) break;
          visible.push(budget >= tk.t.length ? tk : {t: tk.t.slice(0, budget), c: tk.c});
          budget -= tk.t.length;
        }
        const atCaret = typing && budget <= 0 && budget > -1 && visible.length > 0;
        budget -= 1; // the newline
        return (
          <div key={li} style={{minHeight: `${lineHeight}em`, opacity: highlight.length && !lit ? 1 - dimOthers : 1, background: lit && dimOthers > 0 ? `rgba(240,126,196,${0.10 * dimOthers})` : 'transparent', margin: '0 -18px', padding: '0 18px', borderRadius: 6}}>
            {visible.map((tk, i) => (
              <span key={i} style={{color: tk.c}}>
                {tk.t}
              </span>
            ))}
            {caret && atCaret ? <span style={{display: 'inline-block', width: '0.55em', height: '1.1em', verticalAlign: '-0.18em', background: syntax.fn, marginLeft: 2}} /> : null}
          </div>
        );
      })}
    </div>
  );
};

/** A small pill label, e.g. the era kicker. */
export const Pill: React.FC<{dot?: string; children: React.ReactNode; style?: React.CSSProperties}> = ({dot, children, style}) => (
  <div style={{display: 'inline-flex', alignItems: 'center', gap: 10, fontSize: 18, fontWeight: 500, color: ink.dim, border: `1px solid ${ink.line2}`, background: 'rgba(255,255,255,0.035)', borderRadius: 999, padding: '6px 14px 6px 10px', ...style}}>
    {dot ? <div style={{width: 8, height: 8, borderRadius: 4, background: dot, boxShadow: `0 0 12px ${dot}`}} /> : null}
    {children}
  </div>
);

import type React from 'react';

// The house style for every video made from this folder. Change it here and every scene follows.
//
// The look: dark near-black stage, a vivid magenta-to-indigo gradient "plate" that frames the hero object,
// and deep-purple windows on top of it with code in a warm-and-cool syntax palette.

export const ink = {
  stage: '#0B0910', // page background, a hair of purple so the plates feel at home
  panel: '#14101B',
  panel2: '#1B1524',
  line: 'rgba(255,255,255,0.08)',
  line2: 'rgba(255,255,255,0.14)',
  text: '#F6F3FA',
  sub: '#D6CFE0',
  dim: '#958CA3',
  faint: '#62596F',
} as const;

export const hue = {
  magenta: '#D4459B',
  orchid: '#B044C8',
  violet: '#8E4BE0',
  indigo: '#6A45EE',
  accent: '#9B6BFF', // the one interactive colour: buttons, selected bars, the rail
  accentSoft: '#C7A8FF',
  pink: '#F07EC4',
  cyan: '#7FD8F0',
  green: '#5FD3A1',
  yellow: '#F5CF6B',
  red: '#FF6B8A',
  orange: '#FF9F6B',
  blue: '#7AA2F7',
} as const;

/** Plate gradients. `dusk` is the signature; the others are for contrast between acts. */
export const plates = {
  dusk: `linear-gradient(135deg, ${hue.magenta} 0%, ${hue.orchid} 38%, ${hue.violet} 66%, ${hue.indigo} 100%)`,
  ember: 'linear-gradient(135deg, #FF8A5B 0%, #F0507F 45%, #B6409E 100%)',
  aurora: 'linear-gradient(135deg, #3FC6C1 0%, #5A7BEA 45%, #8E4BE0 100%)',
  mono: 'linear-gradient(135deg, #2A2233 0%, #1A1522 100%)',
} as const;
export type PlateName = keyof typeof plates;

/** The window that sits on a plate: deep purple, lit from the top left. */
export const windowFill = 'linear-gradient(160deg, #26152F 0%, #1A0F23 45%, #130B1A 100%)';

/** Syntax colours, tuned against `windowFill`. */
export const syntax = {
  plain: '#EDE6F5',
  punct: '#CFC5DC',
  comment: '#7F7290',
  keyword: '#7AA2F7',
  ident: '#8FE3F5',
  fn: '#F07EC4',
  key: '#F3A6D6',
  string: '#C9B2FF',
  interp: '#8FE3F5',
  number: '#FF9F9F',
  type: '#F5CF6B',
} as const;

export const radius = {plate: 36, window: 18, card: 12} as const;

export const shadow = {
  window: '0 1px 0 rgba(255,255,255,0.10) inset, 0 40px 90px rgba(20,4,40,0.55), 0 8px 24px rgba(0,0,0,0.35)',
  raise: 'inset 0 1px 0 rgba(255,255,255,0.05), 0 24px 70px rgba(0,0,0,0.55)',
  plate: '0 50px 120px rgba(110,40,170,0.35)',
} as const;

/** Big headline text: white fading to lilac. */
export const gradText = (from: string = ink.text, to = 'rgba(214,196,255,0.55)'): React.CSSProperties => ({
  background: `linear-gradient(to right bottom, ${from} 35%, ${to})`,
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
});

/** Text filled with a plate gradient, for the one line per scene that should glow. */
export const plateText = (name: PlateName = 'dusk'): React.CSSProperties => ({
  background: plates[name].replace('135deg', '90deg'),
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
});

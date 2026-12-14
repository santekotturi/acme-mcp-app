import React from 'react';
import {
  Bars,
  Cursor,
  Header,
  Stage,
  center,
  ease,
  glide,
  ink,
  label,
  lift,
  mono,
  mint,
  paper,
  pop,
  pos,
  row,
  title,
  type,
  useSeconds,
} from './Design';
import {money, west, growth, followUp, opsQuestion, share, westSeries} from './sales';
import {Inline, Panel, Mix, Trend, Metric, Table, panelW, type Page} from './SalesBlocks';

const clay = '#cd6846';
const edge = '#deddd7';
const muted = '#696966';
const book = 'Georgia, "Times New Roman", serif';
const question = 'Which region led Q3 sales?';
const width = 1760,
  height = 790,
  rail = 86,
  panelWidth = panelW;
const originX = 80,
  originY = 221;
const symbols = {
  panel: 'M4 3h16q2 0 2 2v14q0 2-2 2H4q-2 0-2-2V5q0-2 2-2 M9 3v18',
  plus: 'M5 12h14M12 5v14',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
  chat: 'M3 20l1-4a9 9 0 1 1 4 3z',
  projects: 'M2 7V5h8l2 2h10v13H2z',
  share: 'M12 15V2m-5 5 5-5 5 5M4 12v9h16v-9',
  close: 'M6 6l12 12M6 18 18 6',
  expand: 'M14 3h7v7m0-7-7 7M3 14v7h7m-7 0 7-7',
  up: 'M12 20V4M5 11l7-7 7 7',
  down: 'M6 9l6 6 6-6',
  check: 'M4 12l5 5L20 6',
  tool: 'M7 4L5 6q-3 3 0 6l7 7q3 3 6 0l2-2M5 17l10-10a3 3 0 0 1 4 4l-8 8m0-8 3-3a3 3 0 0 0-4-4L3 11',
  mail: 'M2 5h20v14H2zM2 6l10 7L22 6',
};
function Icon({name, size = 30}: {name: keyof typeof symbols; size?: number}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={symbols[name]} />
    </svg>
  );
}
function Spark({size = 52}: {size?: number}) {
  return (
    <svg width={size} height={size} viewBox="-30 -30 60 60" fill={clay}>
      {Array.from({length: 13}, (_, i) => (
        <path
          key={i}
          transform={'rotate(' + ((i * 360) / 13 + 4 * Math.sin(i * 8)) + ')'}
          d={'M-4 3 L-2.6 -' + (23 + ((i * 7) % 6)) + ' l5 -1 L3 4Z'}
        />
      ))}
    </svg>
  );
}
function AppRail({ops}: {ops: boolean}) {
  return (
    <div
      style={{
        ...pos(0, 0, rail, height),
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 37,
        background: '#efeee9',
        borderRight: '1px solid ' + edge,
        color: '#454340',
      }}
    >
      <div style={{...center, height: 80}}>
        <Icon name="panel" />
      </div>
      <div style={{...center, width: 47, height: 47, background: clay, borderRadius: 26, color: 'white'}}>
        <Icon name="plus" size={35} />
      </div>
      <Icon name="search" />
      <Icon name="chat" />
      <Icon name="projects" />
      <div
        style={{
          ...center,
          width: 49,
          height: 49,
          borderRadius: 30,
          background: '#33332f',
          color: paper,
          marginTop: 'auto',
          marginBottom: 29,
          fontSize: 22,
          fontWeight: 500,
        }}
      >
        {ops ? 'JL' : 'SK'}
      </div>
    </div>
  );
}
function Composer({t, w, send, ops}: {t: number; w: number; send: number; ops: boolean}) {
  const next = !ops && t >= 8.7 && t < 10.64;
  const initial = t < 2.55;
  const text = next
    ? type(t, 8.7, 1.56, followUp)
    : initial
      ? type(t, 0.2, 1.94, ops ? opsQuestion : question)
      : 'Reply to Claude…';
  const size = Math.min(w - 74, 1152);
  return (
    <div
      style={{
        ...pos((w - size) / 2, 345 + 271 * send, size, 181 - 38 * send),
        boxSizing: 'border-box',
        border: '2px solid #d7d5cf',
        background: 'white',
        borderRadius: 28,
        padding: '19px 28px',
        boxShadow: '0 4px 12px #0000000a',
        color: next || initial ? ink : muted,
        fontSize: 41 - 10 * send,
        letterSpacing: '-.034em',
        whiteSpace: 'nowrap',
      }}
    >
      {text}
      {(next || initial) && <span style={{borderRight: '3px solid ' + clay}} />}
      <div style={{...pos(27, 104 - 29 * send, size - 54, 53), ...row, gap: 20, color: '#504c46', fontSize: 24}}>
        <Icon name="plus" />
        <span style={{marginLeft: 'auto'}}>Sonnet</span>
        <Icon name="down" size={20} />
        <div
          style={{
            ...center,
            width: 48,
            height: 48,
            borderRadius: 16,
            background: next || initial ? clay : '#e7e5df',
            color: 'white',
          }}
        >
          <Icon name="up" />
        </div>
      </div>
    </div>
  );
}
function Bubble({children}: {children: React.ReactNode}) {
  return (
    <div style={{...row, justifyContent: 'flex-end'}}>
      <div
        style={{
          borderRadius: 21,
          background: '#ebeae5',
          fontSize: 31,
          letterSpacing: '-.03em',
          padding: '16px 24px',
        }}
      >
        {children}
      </div>
    </div>
  );
}
const answer = {fontFamily: book, fontSize: 37, lineHeight: 1.2, letterSpacing: '-.026em'};
function Conversation({t, ops, open}: {t: number; ops: boolean; open: number}) {
  const w = width - rail - open * panelWidth,
    pad = Math.max(35, (w - 1120) / 2),
    send = glide(t, 2.52, 0.51);
  const result = ops
    ? 'San Francisco and Seattle drove ' + share + '% of West growth.'
    : 'West led with ' + money(west) + '.';
  return (
    <div style={{...pos(rail, 0, w, height), overflow: 'hidden'}}>
      <div style={{...pos(32, 0, w - 64, 76), ...row, gap: 12}}>
        <Spark size={39} />
        <span style={{fontFamily: book, fontWeight: 600, fontSize: 39, letterSpacing: '-.05em'}}>Claude</span>
        <div style={{marginLeft: 'auto', ...row, gap: 10, fontSize: 23, color: muted}}>
          <Icon name="share" size={23} />
          Share
        </div>
      </div>
      <div
        style={{
          ...pos(0, 184, w),
          ...center,
          gap: 18,
          opacity: 1 - send,
          transform: `translateY(${-send * 45}px)`,
          fontFamily: book,
          fontSize: 68,
          letterSpacing: '-.05em',
        }}
      >
        <Spark size={70} />
        How can I help?
      </div>
      <div style={{...pos(pad, 99, w - 2 * pad), opacity: send, transform: `translateY(${(1 - send) * 217}px)`}}>
        <Bubble>{ops ? opsQuestion : question}</Bubble>
        <div style={{margin: '24px 0 16px', ...row, ...lift(t, 2.93, 16), color: muted, gap: 12, fontSize: 24}}>
          <Icon name="tool" size={26} />
          <span style={{fontFamily: mono}}>sales_regions</span> · Q3 2026
          {t > 3.42 && (
            <span style={{color: '#098368'}}>
              <Icon name="check" size={24} />
            </span>
          )}
        </div>
        <div style={{...answer, ...lift(t, ops ? 4.03 : 3.43, 14)}}>{result}</div>
        {!ops && open < 1 && (
          <div
            style={{
              ...pos(0, 244, 1120, 212),
              opacity: ease(t, 3.38, 0.4) * (1 - glide(t, 5.76, 0.38)),
              transformOrigin: 'top left',
              transform: `translate(${open * 470}px,${35 * (1 - ease(t, 3.38, 0.54)) - open * 111}px) scale(${1 - 0.32 * open})`,
            }}
          >
            <Inline t={t - 3.4} />
          </div>
        )}
        {!ops && (
          <div style={{...lift(t, 10.64, 14), marginTop: 40}}>
            <Bubble>{followUp}</Bubble>
            <div style={{...answer, marginTop: 31, ...lift(t, 11.46, 15)}}>Up {growth} from last year.</div>
          </div>
        )}
        <div
          style={{
            ...pos(0, (ops ? 329 : 236) + 174 * (!ops ? glide(t, 10.48, 0.42) : 0)),
            opacity: ops ? ease(t, 4.18) : open,
            transform: `rotate(${t * 80}deg)`,
          }}
        >
          <Spark size={39} />
        </div>
      </div>
      <Composer t={t} ops={ops} w={w} send={send} />
    </div>
  );
}
function Pointer({t, ops}: {t: number; ops: boolean}) {
  const clicks = ops
    ? [
        [2.54, 1445, 470],
        [5.98, 1438, 388],
        [9.78, 862, 38],
      ]
    : [
        [2.54, 1445, 470],
        [5.76, 1370, 448],
        [10.63, 718, 711],
      ];
  return (
    <>
      {clicks.map(([at, x, y], i) => {
        const a = glide(t, at - 0.92, 0.9),
          out = glide(t, at + 0.16, 0.48);
        if (t < at - 0.92 || t > at + 0.64) return null;
        return (
          <div key={at} style={{opacity: (1 - out) * ease(a, 0, 0.55)}}>
            <Cursor
              x={x + (1 - a) * (i === 2 ? 235 : -228) + out * 100}
              y={y + (1 - a) * (i === 0 ? 439 : 213) + out * 167}
              click={t - at}
            />
          </div>
        );
      })}
    </>
  );
}
function Chat({t, ops}: {t: number; ops: boolean}) {
  const open = glide(t, ops ? 3.1 : 5.76, 0.85);
  const zoom = ops
    ? 0.82 +
      0.09 * glide(t, 0.24, 1.7) -
      0.09 * glide(t, 2.85, 1) +
      0.105 * glide(t, 4.94, 1.75) -
      0.085 * glide(t, 8.6, 1.6)
    : 0.82 +
      0.11 * glide(t, 0.2, 2) -
      0.09 * glide(t, 5.4, 1.34) +
      0.073 * glide(t, 7, 1.3) -
      0.071 * glide(t, 8.45, 1.5) +
      0.06 * glide(t, 11, 1.9);
  const city = ops && t >= 5.98 && t < 9.78;
  const page: Page = ops ? (city ? 'San Francisco' : 'Cities') : t < 10.73 ? 'Regions' : 'Growth';
  const load = ops ? (city ? 6.53 : 4.05) : page === 'Regions' ? 6.1 : 11.46;
  const busy = t < load;
  const at = ops ? (t < 3.1 ? 0 : t < 5.98 ? 3.1 : t < 9.78 ? 5.98 : 9.78) : t < 5.76 ? 0 : t < 8.7 ? 5.76 : 8.7;
  const pieces = ops
    ? city
      ? 'METRICS + TREND'
      : 'BREAKDOWN + TABLE'
    : page === 'Regions'
      ? 'SHARE + RANKING'
      : 'METRICS + TREND';
  const headline = ops
    ? at === 0
      ? 'Which cities drove the growth?'
      : at === 3.1
        ? 'The app assembles a city breakdown.'
        : at === 5.98
          ? 'Open San Francisco in a new tab.'
          : 'Back to the same breakdown.'
    : at === 0
      ? 'The CEO asks. A chart appears in chat.'
      : at === 5.76
        ? 'Open the report beside the chat.'
        : 'Ask a follow-up. The view changes.';
  return (
    <>
      <div
        style={{
          ...pos(0, 167, 1920, 990),
          background: 'radial-gradient(ellipse at 76% 54%,#ed5a2666,transparent 67%)',
        }}
      />
      <Header name={ops ? 'Sales Ops Lead   /   Claude' : 'CEO   /   Claude'} index={ops ? 5 : 4} dark />
      <div style={{...pos(121, 143), ...title(65), ...lift(t, at === 0 ? -0.6 : at, 18)}}>{headline}</div>
      {open === 1 && (
        <div
          style={{
            ...pos(1360, 164, 441),
            ...label,
            color: mint,
            textAlign: 'right',
            ...lift(t, ops ? (city ? 5.98 : t >= 9.78 ? 9.78 : 3.95) : page === 'Regions' ? 6.55 : 10.73, 12),
          }}
        >
          {pieces}
        </div>
      )}
      <div style={{...pos(0, 0, 1920, 1080), transformOrigin: '50% 56%', transform: `scale(${zoom})`}}>
        <div
          style={{
            ...pos(originX, originY, width, height),
            background: '#faf9f5',
            color: ink,
            borderRadius: 31,
            overflow: 'hidden',
            boxShadow: '0 37px 96px #0008,0 0 0 2px #ffffff35',
          }}
        >
          <AppRail ops={ops} />
          <Conversation t={t} ops={ops} open={open} />
          <div
            style={{
              ...pos(width - panelWidth * open, 0, panelWidth, height),
              boxShadow: '-13px 0 30px #0000000a',
              opacity: Math.min(1, open * 8),
            }}
          >
            <Panel
              page={page}
              busy={busy}
              t={busy ? t - load + 0.76 : t - load}
              hover={ops && ((t > 5.5 && t < 5.98) || t >= 9.78)}
              back={city && t > 9.34}
            />
          </div>
        </div>
        <div style={pos(originX, originY)}>
          <Pointer t={t} ops={ops} />
        </div>
      </div>
    </>
  );
}

// The very same chart, KPI and table components lift out of the app, then
// appear in different combinations for the two questions.
function Kit({t}: {t: number}) {
  const blocks = [
    {
      name: 'Metric',
      x: 169,
      y: 362,
      w: 374,
      h: 153,
      render: <Metric name="West · Q3" value={money(west)} sub="Net sales" />,
    },
    {
      name: 'Comparison',
      x: 591,
      y: 362,
      w: 374,
      h: 153,
      render: <Metric name="Year over year" value={'+' + growth} sub="vs. Q3 2025" accent />,
    },
    {name: 'Trend', x: 169, y: 622, w: 796, h: 342, render: <Trend time={t - 0.2} />},
    {name: 'Breakdown', x: 1015, y: 362, w: 746, h: 122, render: <Mix time={t - 0.22} />},
    {name: 'Table', x: 1015, y: 597, w: 746, h: 324, render: <Table time={t - 0.3} />},
  ];
  return (
    <>
      <Header name="MCP App   /   Component library" dark />
      <div style={{...pos(162, 145), ...title(78)}}>
        Build the components <span style={{color: '#ff7543'}}>once.</span>
      </div>
      {blocks.map(({name, x, y, w, h, render}, i) => {
        const p = glide(t, 0.07 * i, 0.7),
          q = glide(t, 3.23 + 0.05 * i, 0.54);
        return (
          <div
            key={name}
            style={{
              ...pos(x, y, w, h),
              opacity: Math.min(1, 3 * p) * (1 - q),
              transform: `translate(${(1 - p) * (1180 - x) + q * (810 - x)}px,${(1 - p) * (450 - y) + q * (490 - y)}px) rotate(${(1 - p) * (i - 2) * 8}deg) scale(${0.67 + 0.33 * p - 0.5 * q})`,
            }}
          >
            <div style={{...pos(3, -46), ...row, ...label, gap: 14, color: mint}}>
              <Bars size={20} />
              {name.toUpperCase()}
            </div>
            <div style={{...pos(0, 0, w, h), boxShadow: '0 18px 48px #0004', borderRadius: 21}}>{render}</div>
          </div>
        );
      })}
    </>
  );
}
function Pair({t}: {t: number}) {
  return (
    <Stage grid>
      <Header name="One MCP App   /   Two questions" />
      <div style={{...pos(100, 137), ...title(74)}}>
        One MCP App. <span style={{color: '#d6410a'}}>Two different views.</span>
      </div>
      {['CEO', 'SALES OPS LEAD'].map((who, i) => {
        const p = ease(t, i * 0.27, 0.85);
        return (
          <div
            key={who}
            style={{
              ...pos(101 + i * 881, 282, 836, 639),
              opacity: p,
              transform: `translateY(${(1 - p) * 90}px) scale(${0.93 + 0.07 * p})`,
              transformOrigin: 'top',
            }}
          >
            <div style={{...row, gap: 14, ...label}}>
              <Bars size={24} />
              {who}
            </div>
            <div style={{...title(43), marginTop: 16}}>
              {i ? 'Which cities drove it?' : 'How much did the West grow?'}
            </div>
            <div
              style={{
                ...pos(0, 114, 836, 492),
                background: 'white',
                borderRadius: 24,
                boxShadow: '0 14px 44px #2319001a',
                border: '2px solid #e5e3dd',
                overflow: 'hidden',
              }}
            >
              <div style={{...pos(31, 25, 773, 84), ...row, gap: 25}}>
                <div style={{...title(61), color: '#007f63'}}>{i ? share + '%' : '+' + growth}</div>
                <div style={{...title(29), letterSpacing: '-.03em', lineHeight: 1.14}}>
                  {i
                    ? 'From San Francisco and Seattle'
                    : money(westSeries.previous) + ' → ' + money(west) + ' in Q3'}
                </div>
              </div>
              <div style={pos(27, 123, 782, i ? 324 : 343)}>
                {i ? <Table time={t - 0.35} /> : <Trend time={t - 0.27} />}
              </div>
            </div>
          </div>
        );
      })}
      <div style={{...pos(0, 937, 1920), ...center, ...title(50), ...lift(t, 1.91, 24)}}>
        Same components. No new dashboard tickets.
      </div>
    </Stage>
  );
}
export function ClaudeDemo() {
  const s = useSeconds();
  if (s >= 30) return <Pair t={s - 30} />;
  const ops = s >= 18;
  return (
    <Stage dark grid>
      {s < 14 || ops ? <Chat ops={ops} t={ops ? s - 18 : s} /> : <Kit t={s - 14} />}
    </Stage>
  );
}

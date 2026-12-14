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
import {money, west, growth, share, salesSnapshot, projectWest} from './sales';
import {
  Inline,
  Panel,
  ScenarioMetrics,
  Projection,
  Slider,
  Save,
  Editor,
  Approve,
  AccountRows,
  Action,
  rateAt,
  railX,
  panelW,
  Territory,
} from './SalesBlocks';

const clay = '#cd6846';
const edge = '#deddd7';
const muted = '#696966';
const book = 'Georgia, "Times New Roman", serif';

const width = 1760,
  height = 790,
  rail = 86;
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
type Turn = [number, number, string, string];
const ceo: Turn[] = [
  [
    0.2,
    2.06,
    'How are sales looking this quarter?',
    'West led with ' + money(west) + ', up ' + growth + ' YoY.',
  ],
  [
    6.58,
    8.15,
    'What’s driving West growth?',
    'San Francisco and Seattle account for ' + share + '% of the gain.',
  ],
  [11.25, 13.08, 'What if San Francisco stops growing?', 'Drag the slider to test a different growth rate.'],
];
const opsFlow: Turn[] = [
  [0.15, 1.86, 'Which cities need attention this quarter?', 'Portland is flat. The other three cities grew.'],
  [6, 7.6, 'Which accounts haven’t reordered?', 'Seven Portland accounts, ranked by last order value.'],
  [9.92, 11.42, 'Draft follow-ups for the top five.', 'I’ve selected the five largest accounts.'],
];
function Conversation({t, ops, open}: {t: number; ops: boolean; open: number}) {
  const turns = ops ? opsFlow : ceo;
  const focuses = ops ? ['attention', 'accounts', 'drafts'] : ['regions', 'cities', 'scenario'];
  const w = width - rail - open * panelW,
    pad = Math.max(38, (w - 1120) / 2),
    size = Math.min(w - 74, 1152);
  const send = glide(t, turns[0][1], 0.5);
  const typing = turns.find(([start, at]) => t >= start && t < at);
  const scroll = glide(t, turns[2][1] - 0.15, 0.52);
  const flat = projectWest(salesSnapshot, 0);
  return (
    <div style={{...pos(rail, 0, w, height), overflow: 'hidden'}}>
      <div style={{...pos(32, 0, w - 64, 76), ...row, gap: 12}}>
        <Spark size={39} />
        <span style={{fontFamily: book, fontWeight: 600, fontSize: 39, letterSpacing: '-.05em'}}>Claude</span>
        <div style={{marginLeft: 'auto', ...row, gap: 10, fontSize: 23, color: muted}}>
          <Icon name="share" size={23} /> Share
        </div>
      </div>
      <div
        style={{
          ...pos(0, 174, w),
          ...center,
          gap: 18,
          opacity: 1 - send,
          fontFamily: book,
          fontSize: 66,
          letterSpacing: '-.045em',
        }}
      >
        <Spark size={72} />
        How can I help?
      </div>
      <div style={{...pos(pad, 96, w - 2 * pad, 496), overflow: 'hidden'}}>
        {turns.map(([, at, q, a], i) => {
          const enter = glide(t, at, 0.37);
          return (
            <div
              key={q}
              style={{...pos(0, 246 * (i - scroll) + 44 * (1 - enter), w - 2 * pad), opacity: enter}}
            >
              <div style={{...row, justifyContent: 'flex-end'}}>
                <div
                  style={{
                    padding: '14px 22px',
                    fontSize: 30,
                    letterSpacing: '-.032em',
                    background: '#ebeae5',
                    borderRadius: 20,
                  }}
                >
                  {q}
                </div>
              </div>
              <div
                style={{
                  ...row,
                  ...lift(t, at + 0.27, 14),
                  margin: '19px 0 11px',
                  fontSize: 22,
                  color: muted,
                  gap: 11,
                }}
              >
                <Icon name="tool" size={24} />
                <span style={{fontFamily: mono}}>sales_regions</span> ·
                <span style={{fontFamily: mono, color: '#a63710'}}>focus: {focuses[i]}</span>
                {t > at + 0.53 && <span style={{color: '#078164'}}>✓</span>}
              </div>
              <div
                style={{
                  fontFamily: book,
                  fontSize: 35,
                  lineHeight: 1.13,
                  letterSpacing: '-.023em',
                  ...lift(t, at + 0.52, 14),
                }}
              >
                {!ops && i === 2 && t >= 17.35
                  ? 'With San Francisco flat, West sales fall to ' +
                    money(flat.value) +
                    ' (+' +
                    flat.growth +
                    ' YoY).'
                  : a}
              </div>
            </div>
          );
        })}
        {!ops && open < 1 && (
          <div
            style={{
              ...pos(0, 236, 1120, 204),
              opacity: ease(t, 2.7) * (1 - glide(t, 4.9, 0.34)),
              transformOrigin: 'top left',
              transform:
                'translate(' +
                open * 465 +
                'px,' +
                (42 * (1 - ease(t, 2.7)) - open * 108) +
                'px) scale(' +
                (1 - open * 0.3) +
                ')',
            }}
          >
            <Inline t={t - 2.7} />
          </div>
        )}
      </div>
      <div
        style={{
          ...pos((w - size) / 2, 344 + 261 * send, size, 182 - 26 * send),
          border: '2px solid ' + edge,
          background: 'white',
          borderRadius: 26,
          padding: '18px 25px',
          boxShadow: '0 6px 12px #15110009',
          color: typing ? ink : muted,
          fontSize: 39 - 12 * send,
          letterSpacing: '-.031em',
          lineHeight: 1.13,
        }}
      >
        {typing ? type(t, typing[0], typing[1] - typing[0] - 0.17, typing[2]) : 'Reply to Claude…'}
        {typing && <span style={{borderRight: '3px solid ' + clay}} />}
        <div
          style={{...pos(25, 107 - 20 * send, size - 50, 53), ...row, gap: 21, color: '#504c46', fontSize: 24}}
        >
          <Icon name="plus" />
          <span style={{marginLeft: 'auto'}}>Sonnet</span>
          <Icon name="down" size={20} />
          <div
            style={{
              ...center,
              width: 48,
              height: 48,
              borderRadius: 15,
              background: typing ? clay : '#e7e5df',
              color: 'white',
            }}
          >
            <Icon name="up" />
          </div>
        </div>
      </div>
    </div>
  );
}
function Pointer({t, ops}: {t: number; ops: boolean}) {
  const clicks = ops
    ? [
        [1.86, 1444, 477],
        [4.5, 1042, 565],
        [7.6, 716, 718],
        [11.42, 716, 718],
        [12.68, 1570, 704],
        [16.35, 1577, 687],
      ]
    : [
        [2.06, 1444, 477],
        [4.9, 1337, 435],
        [8.15, 716, 718],
        [13.08, 716, 718],
        [15, 844 + railX(rateAt(t)), 389, 2.35],
        [20.85, 1535, 718],
      ];
  return (
    <>
      {clicks.map(([at, x, y, hold = 0]) => {
        const start = glide(t, at - 0.8, 0.78),
          end = glide(t, at + hold + 0.13, 0.48);
        if (t < at - 0.8 || end === 1) return null;
        return (
          <div key={at} style={{opacity: (1 - end) * ease(start, 0, 0.6)}}>
            <Cursor
              x={x + (1 - start) * (x > 1200 ? -188 : 182) + end * 117}
              y={y + (1 - start) * 158 + end * 117}
              click={t - at}
            />
          </div>
        );
      })}
    </>
  );
}
function Chat({t, ops}: {t: number; ops: boolean}) {
  const open = glide(t, ops ? 1.9 : 4.9, 0.83);
  const zoom = ops
    ? 0.83 +
      0.092 * glide(t, 0.2, 1.5) -
      0.08 * glide(t, 1.84, 0.84) +
      0.09 * glide(t, 3.6, 1.7) -
      0.06 * glide(t, 6, 1.4) +
      0.075 * glide(t, 11.65, 1.98)
    : 0.83 +
      0.102 * glide(t, 0.2, 2.4) -
      0.096 * glide(t, 4.68, 1.19) +
      0.06 * glide(t, 8, 1.54) -
      0.05 * glide(t, 11.28, 1.28) +
      0.11 * glide(t, 13.45, 2.9) -
      0.077 * glide(t, 19.8, 1.45);
  const beats: [number, string, string][] = ops
    ? [
        [0, 'Sales Ops has a different question.', ''],
        [4.38, 'Open Portland right in the table.', 'MONTHLY GROWTH'],
        [7.62, 'Which accounts went quiet?', '7 ACCOUNTS'],
        [11.35, 'Select the five largest accounts.', 'TOP 5 BY VALUE'],
        [13.5, 'Edit a draft. Review before approval.', 'LOCAL DEMO'],
      ]
    : [
        [0, 'Ask about sales. Get a chart in chat.', 'CEO'],
        [4.8, 'Open it beside the conversation.', 'REGIONS'],
        [8.14, 'Ask what drove the growth.', 'WEST  /  CITIES'],
        [13.08, 'A “what if” adds a slider.', 'SCENARIO'],
        [17.46, 'If SF stays flat, West growth falls to 9%.', '20.5% → 9.0%'],
        [20.83, 'Save the answer for the board.', 'SAVED LOCALLY'],
      ];
  const [at, headline, pieces] = beats.filter((b) => t >= b[0]).at(-1)!;
  return (
    <>
      <div
        style={{
          ...pos(0, 167, 1920, 990),
          background: 'radial-gradient(ellipse at 76% 54%,#ed5a2666,transparent 67%)',
        }}
      />
      <Header name={ops ? 'Sales Ops Lead   /   Claude' : 'CEO   /   Claude'} index={ops ? 3 : 2} dark />
      <div style={{...pos(120, 135), ...title(64), ...lift(t, at === 0 ? -0.5 : at, 20)}}>{headline}</div>
      <div style={{...pos(1385, 158, 410), ...label, textAlign: 'right', color: mint, ...lift(t, at, 12)}}>
        {pieces}
      </div>
      <div style={{...pos(0, 0, 1920, 1080), transformOrigin: '50% 56%', transform: 'scale(' + zoom + ')'}}>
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
              ...pos(width - panelW * open, 0, panelW, height),
              boxShadow: '-13px 0 30px #0000000a',
              opacity: Math.min(1, open * 8),
            }}
          >
            <Panel t={t} ops={ops} />
          </div>
        </div>
        <div style={pos(originX, originY)}>
          <Pointer t={t} ops={ops} />
        </div>
      </div>
    </>
  );
}
// Each floating piece is the component from the preceding shot. They move into
// two independent layouts while the shared navigation stays out of the way.
function Kit({t}: {t: number}) {
  const join = glide(t, 2.65, 1.69);
  const blocks = [
    <ScenarioMetrics rate={0} />,
    <Slider rate={0} />,
    <Projection rate={0} />,
    <Save />,
    <AccountRows t={13} limit={2} />,
    <Action />,
    <Editor t={16} />,
    <Approve approved={false} />,
  ];
  const start = [
    [105, 285, -5],
    [1052, 249, 5],
    [408, 467, 3],
    [135, 856, -4],
    [967, 785, -6],
    [120, 692, 5],
    [1170, 475, -4],
    [916, 926, 2],
  ];
  const heights = [122, 144, 198, 72, 126, 82, 317, 70];
  return (
    <Stage dark grid>
      <Header name="MCP Apps   /   Components" dark />
      <div style={{...pos(108, 124), ...title(73), opacity: 1 - join}}>Build the components once.</div>
      <div style={{...pos(108, 124), ...title(73), opacity: join}}>Let each question shape the interface.</div>
      <div
        style={{
          ...pos(770, 253, 262, 165),
          opacity: (1 - join) * ease(t, 0.2),
          transform: 'rotate(-11deg) scale(' + (1 - 0.65 * join) + ')',
        }}
      >
        <Territory />
      </div>
      {['CEO   /   MODEL GROWTH', 'SALES OPS   /   FOLLOW UP'].map((heading, i) => (
        <div
          key={heading}
          style={{
            ...pos(101 + i * 886, 290, 831, 675),
            background: 'white',
            color: ink,
            borderRadius: 29,
            opacity: join,
            boxShadow: '0 36px 80px #0005',
            transform: 'scale(' + (0.95 + 0.05 * join) + ')',
          }}
        >
          <div style={{...row, ...label, gap: 15, margin: '25px 34px'}}>
            <Bars size={30} />
            {heading}
          </div>
        </div>
      ))}
      {blocks.map((piece, i) => {
        const [x, y, angle] = start[i],
          ops = i >= 4;
        const j = glide(t, 2.47 + (i % 4) * 0.13, 1.65),
          enter = ease(t, 0.06 * i, 0.96);
        const left = ops ? 1026 : 138,
          top = ops ? [376, 497, 580, 868][i - 4] : [388, 510, 654, 842][i];
        const scale = (0.72 + 0.04 * Math.cos(t + i)) * (1 - j) + 0.86 * j;
        return (
          <div
            key={i}
            style={{
              ...pos(
                x + (left - x) * j,
                y + (top - y) * j + (1 - j) * (Math.sin(2 * t + i) * 12 + 160 * (1 - enter)),
                878,
                heights[i],
              ),
              opacity: enter,
              background: 'white',
              padding: 0,
              color: ink,
              transformOrigin: 'top left',
              transform: 'rotate(' + angle * (1 - j) + 'deg) scale(' + scale + ')',
              borderRadius: 19,
              boxShadow: '0 16px 34px rgba(0,0,0,' + 0.3 * (1 - j) + ')',
            }}
          >
            {piece}
          </div>
        );
      })}
    </Stage>
  );
}
export function ClaudeDemo() {
  const s = useSeconds();
  if (s >= 42) return <Kit t={s - 42} />;
  return (
    <Stage dark grid>
      <Chat t={s >= 24 ? s - 24 : s} ops={s >= 24} />
    </Stage>
  );
}

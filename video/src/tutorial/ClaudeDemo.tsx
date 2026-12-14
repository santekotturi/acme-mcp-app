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
  paper,
  pop,
  pos,
  row,
  title,
  type,
  useSeconds,
} from './Design';
import {cities, regions, money, west, growth, lastYear, total} from './sales';

const clay = '#cd6846';
const edge = '#deddd7';
const muted = '#696966';
const book = 'Georgia, "Times New Roman", serif';
const question = 'Which region led Q3 sales?';
const followUp = 'How much did the West grow?';
const width = 1760,
  height = 790,
  rail = 86,
  panelWidth = 934;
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
function AppRail() {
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
        SK
      </div>
    </div>
  );
}
function Composer({s, w, send}: {s: number; w: number; send: number}) {
  const follow = s >= 14.05 && s < 16.04;
  const text = follow ? type(s, 14.05, 1.48, followUp) : s < 2.94 ? type(s, 0.31, 1.92, question) : '';
  const active = s < 2.94 || follow;
  const boxWidth = Math.min(w - 78, 1148);
  return (
    <div
      style={{
        ...pos((w - boxWidth) / 2, 358 + 242 * send, boxWidth, 183 - 26 * send),
        boxSizing: 'border-box',
        border: '1.5px solid #d0cfc9',
        borderRadius: 31,
        background: 'white',
        boxShadow: '0 5px 13px #0000000c,0 1px 4px #00000008',
        padding: '22px 30px',
        color: active ? ink : muted,
        fontSize: 44 - 10 * send,
        letterSpacing: '-.035em',
        whiteSpace: 'nowrap',
      }}
    >
      {active ? text : 'Reply to Claude…'}
      {active && <span style={{borderRight: '3px solid ' + clay, marginLeft: 3}} />}
      <div
        style={{
          position: 'absolute',
          bottom: 17,
          left: 24,
          right: 19,
          ...row,
          gap: 20,
          color: '#4f4c49',
          fontSize: 25,
          letterSpacing: '-.025em',
        }}
      >
        <Icon name="plus" size={33} />
        <span style={{marginLeft: 'auto'}}>Sonnet</span>
        <Icon name="down" size={22} />
        <div
          style={{
            ...center,
            width: 54,
            height: 54,
            borderRadius: 16,
            background: active ? clay : '#e6e4de',
            color: active ? 'white' : '#a09d94',
          }}
        >
          <Icon name="up" size={34} />
        </div>
      </div>
    </div>
  );
}

function Conversation({s, w}: {s: number; w: number}) {
  const send = glide(s, 2.9, 0.61),
    refresh = ease(s, 16.75, 0.44);
  const pad = Math.max(38, (w - 1120) / 2);
  return (
    <div style={{...pos(rail, 0, w, height), overflow: 'hidden'}}>
      <div style={{...pos(33, 0, w - 66, 80), ...row, gap: 14}}>
        <Spark size={41} />
        <span style={{fontFamily: book, fontWeight: 600, letterSpacing: '-.05em', fontSize: 40}}>Claude</span>
        <div style={{...row, gap: 10, marginLeft: 'auto', fontSize: 24, color: muted}}>
          <Icon name="share" size={25} /> Share
        </div>
      </div>
      <div
        style={{
          ...pos(0, 195, w),
          ...center,
          gap: 20,
          opacity: 1 - send,
          transform: 'translateY(' + -send * 52 + 'px)',
          fontFamily: book,
          fontSize: 71,
          letterSpacing: '-.05em',
        }}
      >
        <Spark size={73} />
        How can I help?
      </div>
      <div
        style={{
          ...pos(pad, 104, w - 2 * pad, 465),
          opacity: send,
          transform: 'translateY(' + 268 * (1 - send) + 'px)',
        }}
      >
        <div style={{...row, justifyContent: 'flex-end'}}>
          <span
            style={{
              background: '#edebe6',
              borderRadius: 22,
              padding: '19px 26px',
              fontSize: 33,
              letterSpacing: '-.037em',
              whiteSpace: 'nowrap',
            }}
          >
            {question}
          </span>
        </div>
        <div style={{...row, ...lift(s, 3.53, 16), gap: 13, fontSize: 26, color: muted, marginTop: 36}}>
          <Icon name="tool" size={29} />
          <span style={{fontFamily: mono}}>sales_regions</span>
          <span style={{color: '#aba9a1'}}>·</span> Q3 2026
          {s >= 4.59 && (
            <span style={{...center, color: '#168364'}}>
              <Icon name="check" size={26} />
            </span>
          )}
        </div>
        <div
          style={{
            ...lift(s, 4.65, 18),
            marginTop: 21,
            fontFamily: book,
            fontSize: 39,
            letterSpacing: '-.03em',
            lineHeight: 1.23,
          }}
        >
          The West led with {money(west)}.
        </div>
        <div style={{...lift(s, 16.04, 16), ...row, justifyContent: 'flex-end', marginTop: 39}}>
          <span
            style={{
              background: '#edebe6',
              borderRadius: 22,
              padding: '17px 26px',
              fontSize: 33,
              letterSpacing: '-.037em',
            }}
          >
            {followUp}
          </span>
        </div>
        <div
          style={{
            opacity: refresh,
            transform: 'translateY(' + 18 * (1 - refresh) + 'px)',
            marginTop: 26,
            fontFamily: book,
            fontSize: 39,
            lineHeight: 1.15,
            letterSpacing: '-.024em',
          }}
        >
          Up {growth} year over year.
        </div>
        <div
          style={{
            ...pos(0, 248 + 174 * glide(s, 15.89, 0.46)),
            opacity: ease(s, 3.3, 0.23),
            transform: 'rotate(' + (s < 4.68 ? s * 115 : 0) + 'deg)',
          }}
        >
          <Spark size={38} />
        </div>
      </div>
      <Composer s={s} w={w} send={send} />
    </div>
  );
}

const chartY = 329;
const gap = 94;
function Rankings({s, detail}: {s: number; detail: boolean}) {
  const data = detail ? cities : regions;
  const hover = !detail && s >= 11.46;
  return (
    <div
      style={{
        ...pos(0, chartY, panelWidth, 4 * gap),
        opacity: detail ? 1 - glide(s, 16.35, 0.36) : 1 - glide(s, 12, 0.29),
      }}
    >
      {data.map(([name, value], i) => {
        const grow = ease(s, (detail ? 12.21 : 5.03) + i * 0.09, 0.76);
        const tint = i === 0 && hover;
        return (
          <div
            key={name}
            style={{
              ...pos(28, gap * i, panelWidth - 56, 85),
              ...row,
              boxSizing: 'border-box',
              padding: '0 15px',
              borderRadius: 14,
              background: tint ? '#ffe6d6' : i === 0 && !detail ? '#fff5ee' : 'white',
              transform: `scale(${tint ? 1 - 0.023 * Math.exp(-(((s - 12) / 0.11) ** 2)) : 1})`,
              opacity: grow,
            }}
          >
            <span style={{fontWeight: 550, width: 225, fontSize: 31, letterSpacing: '-.04em'}}>{name}</span>
            <div style={{width: 422, height: 37, borderRadius: 8, background: '#f0efeb'}}>
              <div
                style={{
                  height: 37,
                  borderRadius: 8,
                  width: `${((100 * value) / data[0][1]) * grow}%`,
                  background: i === 0 ? pop : '#353940',
                }}
              />
            </div>
            <span style={{fontSize: 32, width: 133, textAlign: 'right', fontWeight: 550, letterSpacing: '-.04em'}}>
              {money(value)}
            </span>
            {!detail && (
              <span style={{marginLeft: 25, fontSize: 42, lineHeight: 1, color: i === 0 ? '#bd390e' : muted}}>›</span>
            )}
          </div>
        );
      })}
    </div>
  );
}
function Compare({s}: {s: number}) {
  return (
    <div style={{...pos(44, 325, 842, 414), ...lift(s, 16.66)}}>
      <div style={{...row, gap: 25, marginBottom: 26}}>
        <span style={{...title(49), color: '#007d53'}}>↗ {growth}</span>
        <span style={{color: muted, fontSize: 27, letterSpacing: '-.03em'}}>
          +{money(west - lastYear)} year over year
        </span>
      </div>
      {[lastYear, west].map((v, i) => (
        <div key={v} style={{marginTop: 29}}>
          <div
            style={{
              ...row,
              justifyContent: 'space-between',
              marginBottom: 10,
              fontSize: 31,
              fontWeight: 500,
              letterSpacing: '-.036em',
            }}
          >
            Q3 {2025 + i}
            <b>{money(v)}</b>
          </div>
          <div
            style={{
              width: `${((100 * v) / west) * ease(s, 16.89 + 0.23 * i, 0.86)}%`,
              height: 55,
              background: i === 0 ? '#383d44' : pop,
              borderRadius: 10,
            }}
          />
        </div>
      ))}
    </div>
  );
}
function SalesPanel({s, open}: {s: number; open: number}) {
  const detail = s >= 12.24,
    compare = s >= 16.68;
  return (
    <div
      style={{
        ...pos(width - panelWidth * open, 0, panelWidth, height),
        background: 'white',
        borderLeft: '2px solid ' + edge,
        boxSizing: 'border-box',
        boxShadow: '-9px 0 27px #30211108',
      }}
    >
      <div
        style={{
          ...row,
          height: 79,
          padding: '0 34px',
          gap: 19,
          borderBottom: '1px solid ' + edge,
          background: '#fbfbfa',
        }}
      >
        <Bars size={30} />
        <div style={{fontSize: 31, fontWeight: 600, letterSpacing: '-.037em'}}>Sales {detail ? ' / West' : ''}</div>
        <div style={{...row, marginLeft: 'auto', color: muted, gap: 28}}>
          <Icon name="expand" size={27} />
          <Icon name="close" />
        </div>
      </div>
      <div style={{...pos(45, 125), ...row, gap: 22, fontSize: 34, fontWeight: 500, letterSpacing: '-.04em'}}>
        {compare ? 'West · Q3 comparison' : detail ? 'West · Sales by city' : 'Net sales by region'}
      </div>
      <div style={{...pos(46, 199), ...row, alignItems: 'baseline', gap: 27}}>
        <div style={{...title(72)}}>{detail ? money(west) : '$' + (total / 1000).toFixed(2) + 'M'}</div>
        <span style={{fontSize: 30, color: muted, letterSpacing: '-.036em'}}>Q3 2026</span>
      </div>
      <div style={{...pos(44, 295, 842, 2), background: edge}} />
      {compare ? <Compare s={s} /> : <Rankings s={s} detail={detail} />}
      {!compare && (
        <div style={{...pos(48, 722), fontSize: 24, color: muted}}>
          {detail ? '4 cities  ·  Ranked by net sales' : 'Select a region to see its cities'}
        </div>
      )}
    </div>
  );
}
function Pointer({s}: {s: number}) {
  const send = s < 4,
    drill = s >= 4 && s < 14;
  const click = send ? 2.9 : drill ? 12 : 16.04;
  const p = glide(s, click - (drill ? 1.73 : 0.94), drill ? 1.43 : 0.87);
  const x = send ? 1530 : drill ? originX + width - 215 : 820;
  const y = send ? 720 : drill ? originY + chartY + 48 : 936;
  const startX = send ? 1850 : drill ? 1050 : 1070;
  return (
    <div style={{opacity: 1 - glide(s, click + (drill ? 0.15 : 0.07), 0.23)}}>
      <Cursor
        x={startX + (x - startX) * p}
        y={1240 + (y - 1240) * p - 55 * Math.sin(Math.PI * p)}
        click={s - click}
      />
    </div>
  );
}

export function ClaudeDemo() {
  const s = useSeconds(),
    open = glide(s, 4.54, 0.82);
  const caption =
    s < 4.54
      ? 'Ask Claude which region led Q3.'
      : s < 10
        ? 'The MCP App opens beside the chat.'
        : s < 14.05
          ? 'Select West to see sales by city.'
          : 'Compare sales with last year.';
  // Keep pointer and window in one camera plane. Widen as the panel slides
  // in, follow the selected region, then pull back for the follow-up.
  const zoom =
    0.82 +
    0.1 * glide(s, 0.28, 2.06) -
    0.09 * glide(s, 3.89, 1.55) +
    0.105 * glide(s, 9.82, 1.97) -
    0.11 * glide(s, 12.85, 1.64) +
    0.055 * glide(s, 16.2, 1.6) -
    0.05 * glide(s, 18.31, 1.52);
  return (
    <Stage dark grid>
      <div
        style={{
          ...pos(0, 162, 1920, 1010),
          background: 'radial-gradient(ellipse at 75% 55%,#ed5a2660,transparent 67%)',
        }}
      />
      <Header name={s < 10 ? 'Claude  /  MCP App' : 'Claude  /  Explore'} index={s < 10 ? 4 : 5} dark />
      <div
        style={{
          ...pos(130, 149),
          ...title(65),
          ...lift(s, s < 4.54 ? -0.5 : s < 10 ? 4.54 : s < 14.05 ? 10 : 14.05, 16),
        }}
      >
        {caption}
      </div>
      <div style={{...pos(0, 0, 1920, 1080), transformOrigin: '50% 57%', transform: `scale(${zoom})`}}>
        <div
          style={{
            ...pos(originX, originY, width, height),
            background: '#faf9f5',
            color: ink,
            borderRadius: 31,
            overflow: 'hidden',
            boxShadow: '0 37px 96px #0008, 0 0 0 2px #ffffff35',
          }}
        >
          <AppRail />
          <Conversation s={s} w={width - rail - panelWidth * open} />
          <SalesPanel s={s} open={open} />
        </div>
        <Pointer s={s} />
      </div>
    </Stage>
  );
}

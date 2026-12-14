import React from 'react';
import {
  Bars,
  Coil,
  Header,
  Stage,
  Window,
  center,
  useSeconds,
  ease,
  glide,
  ink,
  italic,
  label,
  lift,
  mint,
  mono,
  paper,
  pop,
  pos,
  row,
  title,
  type,
} from './Design';
import {Dashboard, Artifact} from './Dashboard';
import {followUp} from './sales';
import {saleAt} from '../../../packages/core/src/capabilities/salesRows';
import counts from './tokens.json';

// A scatter of competing admin windows, already in disarray on the poster frame.
const pile = [
  [1400, 434, -34, 0.87],
  [1140, 311, -17, 0.66],
  [1604, 745, 26, 0.62],
  [1360, 760, -12, 0.65],
  [1608, 279, 18, 0.54],
  [1143, 678, 11, 0.5],
  [1480, 555, -8, 0.72],
  [1335, 324, 23, 0.43],
  [1586, 747, -22, 0.55],
  [1204, 530, -17, 0.56],
  [1500, 435, 11, 0.6],
];
export function Hook() {
  const s = useSeconds();
  if (s >= 3) {
    const t = s - 3;
    return (
      <Stage bg={pop}>
        <div
          style={{
            ...pos(0, 0, 1920, 1080),
            maskImage: 'radial-gradient(ellipse 48% 56% at center, transparent 27%, #0003 43%, #000 67%)',
          }}
        >
          <Coil
            x={960}
            y={540}
            s={t}
            count={172}
            scale={1.45 - 0.22 * glide(t, 0, 2.7)}
            light
            noise={0.96 + 0.16 * Math.sin(4 * t)}
          />
        </div>
        <div
          style={{
            ...pos(0, 239, 1920),
            textAlign: 'center',
            ...title(81),
            transform: `scale(${0.86 + 0.14 * ease(t, 0, 0.47) - 0.07 * glide(t, 0.8, 2)})`,
          }}
        >
          AI made<div style={{...title(347), letterSpacing: '-.085em', marginLeft: -32}}>100×</div>
          <div style={{...italic, fontSize: 123}}>the mess.</div>
        </div>
      </Stage>
    );
  }
  const fly = glide(s, 2.64, 0.48);
  return (
    <Stage grid>
      <Header name="Internal tools" />
      <div
        style={{
          ...pos(138, 315, 825),
          ...title(120),
          transform: `translateX(${-1000 * fly}px) scale(${0.94 + 0.07 * glide(s, 0.2, 2)})`,
        }}
      >
        Internal tools
        <br />
        were always
        <br />
        <span style={{...italic, color: pop, fontSize: 166}}>a mess.</span>
      </div>
      <div
        style={{
          ...pos(0, 0, 1920, 1080),
          transformOrigin: '72% 50%',
          transform: `scale(${0.93 - 0.13 * glide(s, 0, 2.2) + fly * 0.32})`,
        }}
      >
        {pile.map(([x, y, r, k], i) => {
          const appear = i < 7 ? 1 : ease(s, (i - 7) * 0.43 + 0.18, 0.48);
          return (
            <div
              key={i}
              style={{
                ...pos(x - 430, y - 285, 860, 570),
                opacity: appear,
                transform: `translate(${(1 - appear) * 400 + Math.cos(i + s * 1.6) * 16 + fly * Math.cos(i * 4) * 950}px,${-470 * (1 - appear) + Math.sin(s * 2 + i) * 22 + fly * Math.sin(i * 4) * 1400}px) rotate(${r + Math.sin(i + s * 2) * 3 + 63 * (1 - appear)}deg) scale(${k})`,
              }}
            >
              <Dashboard i={(i + 1) % 8} />
            </div>
          );
        })}
        {['Which version?', 'Data out of date', 'Duplicate report'].map((v, i) => (
          <div
            key={v}
            style={{
              ...pos([948, 1466, 1120][i], [251, 566, 827][i]),
              ...row,
              ...lift(s, i * 0.53 - 0.34, 45),
              gap: 13,
              background: i === 1 ? '#b92424' : ink,
              color: paper,
              boxShadow: '0 18px 36px #0004',
              padding: '14px 21px',
              borderRadius: 11,
              fontWeight: 500,
              fontSize: 30,
              rotate: [-9, 6, -5][i] + 'deg',
            }}
          >
            <span style={{...center, border: '2px solid', borderRadius: 22, width: 27, height: 27, fontSize: 20}}>
              !
            </span>
            {v}
          </div>
        ))}
      </div>
    </Stage>
  );
}

// Requests arrive faster and faster. The last one waits until the Claude demo.
const requests = [
  {at: 0, text: 'What were Q3 sales?'},
  {at: 1.2, text: 'How much went to refunds?'},
  {at: 2.2, text: 'And partial refunds?'},
  {at: 3, text: 'Which orders ran late?'},
  {at: 3.65, text: 'Which went missing?'},
  {at: 4.5, text: followUp},
];
const views = requests.slice(0, -1);

export function Bloat() {
  const s = useSeconds();
  const pull = glide(s, 0.85, 3.7);
  const change = glide(s, 2.35, 0.32);
  const active = requests.filter(({at}) => s >= at).length - 1;
  const waiting = active === views.length;
  const request = requests[active];
  return (
    <Stage grid>
      <Header name="Before AI" />
      <div style={{...pos(112, 285), ...title(89), opacity: 1 - change, transform: `translateY(${-80 * change}px)`}}>
        At a startup,
        <br />
        every question
        <div style={{...italic, fontSize: 114}}>gets its own view.</div>
      </div>
      <div style={{...pos(112, 265), ...title(86), opacity: change, transform: `translateY(${65 * (1 - change)}px)`}}>
        The questions
        <br />
        change faster
        <div style={{...italic, fontSize: 109}}>than the dashboard.</div>
        <div style={{...title(56), marginTop: 70, ...lift(s, 4.12, 32), color: '#d73e0a'}}>Old views pile up.</div>
      </div>
      {views.map(({at}, i) => {
        const on = i ? ease(s, at + 0.08, 0.46) : 1;
        const depth = views.slice(i + 1).reduce((z, next) => z + glide(s, next.at + 0.08, 0.4), 0);
        return (
          <div
            key={i}
            style={{
              ...pos(925, 191, 860, 570),
              opacity: on,
              transform: `translate(${83 * pull - depth * 50 + 670 * (1 - on)}px,${87 * pull - depth * 54 - 126 * (1 - on)}px) rotate(${5 * (1 - on) - depth * 1.3}deg) scale(${1 - 0.19 * pull - 0.018 * depth})`,
            }}
          >
            <Dashboard i={i} viewCount={i + 1} />
          </div>
        );
      })}
      <div
        style={{
          ...pos(905, 808, 900, 114),
          ...row,
          justifyContent: 'space-between',
          padding: '0 32px',
          background: ink,
          color: paper,
          borderRadius: 19,
          boxShadow: '0 18px 35px -15px #15161755',
          transform: `scale(${1 + 0.035 * Math.sin(Math.PI * glide(s, 4.5, 0.42))})`,
        }}
      >
        <span style={{...title(39), letterSpacing: '-.036em', ...lift(s, request.at - 0.03, 22)}}>{request.text}</span>
        <span style={{...row, ...label, gap: 12, color: waiting ? '#ff8655' : mint, ...lift(s, request.at + 0.17, 12)}}>
          <svg width="31" height="31" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.5">
            <circle cx="16" cy="16" r="13" />
            <path d={waiting ? 'M16 7v10l6 3' : 'M9 16l5 5 9-10'} />
          </svg>
          {waiting ? 'IN BACKLOG' : 'VIEW ADDED'}
        </span>
      </div>
    </Stage>
  );
}

export function Founder() {
  const s = useSeconds();
  return (
    <Stage dark zoom={0.82 + 0.095 * glide(s, 0.55, 3.5)}>
      <div style={{...pos(90, 157), ...title(86), color: '#c0c1be'}}>
        As a founder, you never have
        <br />
        time to clean it up.
      </div>
      <div style={{...pos(90, 455, 1740), ...title(108), ...lift(s, 1.69)}}>
        Internal tools are the
        <div style={{...italic, color: '#ff6938', fontSize: 158}}>skeletons in the closet.</div>
      </div>
      <div style={{...pos(95, 885, 1730), ...row, gap: 8}}>
        {Array.from({length: 72}, (_, i) => (
          <div
            key={i}
            style={{flex: 1, height: 35, background: i < (72 * s) / 5 ? pop : '#393a3a', transform: 'skewX(-19deg)'}}
          />
        ))}
      </div>
    </Stage>
  );
}

const output = Array.from({length: 86}, (_, j) => {
  const {id, region, channel, net} = saleAt(Math.round(j / 85 * (counts.rows - 1)));
  return [id, region.padEnd(9), channel.padEnd(6), ('$' + (net / 100).toFixed(2)).padStart(9)].join('   ');
}).join('\n');
export function Agent() {
  const s = useSeconds(),
    back = glide(s, 2.35, 1.84);
  return (
    <Stage dark grid>
      <Header name="2025 — 2026" dark />
      <div style={{...pos(121, 277, 718), ...title(79)}}>
        First, we gave
        <br />
        AI a CLI.
        <div style={{...title(49), color: '#c3c5cb', lineHeight: 1.16, marginTop: 65, ...lift(s, 2.4)}}>
          We asked for four totals.
        </div>
        <div style={{...italic, color: '#ff7446', fontSize: 73, lineHeight: 1.04, marginTop: 14, ...lift(s, 3.97)}}>
          We got a wall of text.
        </div>
      </div>
      <Window
        name="Claude Code   /   acme"
        style={{
          ...pos(798, 166, 1070, 760),
          transform: `scale(${0.86 + 0.1 * glide(s, 0, 2) - 0.089 * back}) translateX(${-50 * back}px)`,
        }}
      >
        <div style={{fontFamily: mono, fontSize: 26, padding: '25px 40px', color: '#e8e7e5'}}>
          <div style={{...row, gap: 25, color: '#f89b70', marginBottom: 21}}>
            <pre style={{margin: 0, fontSize: 21, lineHeight: 1.08}}>{' ▄██████▄ \n▀██▀██▀██▀\n  ▀ ▀▀ ▀  '}</pre>
            <div>
              Claude Code<div style={{fontSize: 19, color: '#aca9a2'}}>Sonnet · ~/acme</div>
            </div>
          </div>
          <div style={{padding: '13px 16px', background: '#3c3d43', color: paper}}>
            ❯ {type(s, 0.11, 1.6, counts.question)}
            {s < 1.78 ? '▌' : ''}
          </div>
          <div style={{...lift(s, 1.89, 12), margin: '22px 0', fontSize: 25}}>
            <span style={{color: mint}}>● </span>Bash(acme sales list --quarter 2026-Q3)
          </div>
          <div
            style={{
              height: 297,
              overflow: 'hidden',
              opacity: ease(s, 2.24),
              maskImage: 'linear-gradient(transparent,#000 10%,#000 92%,transparent)',
            }}
          >
            <div
              style={{
                fontSize: 26,
                color: '#c8cbd1',
                lineHeight: '34px',
                whiteSpace: 'pre',
                transform: `translateY(${-2627 * glide(s, 2.3, 3.8)}px)`,
              }}
            >
              {output}
            </div>
          </div>
          <div
            style={{
              marginTop: 22,
              borderTop: '1px solid #56595f',
              paddingTop: 18,
              fontSize: 25,
              color: '#ffa679',
              opacity: ease(s, 2.33),
            }}
          >
            ✳ {Math.round(counts.rows * glide(s, 2.29, 3.8)).toLocaleString('en-US')} rows
            <span style={{color: mint, marginLeft: 42}}>
              ≈ {Math.round(counts.rawCli.input * glide(s, 2.29, 3.8)).toLocaleString('en-US')} input tokens
            </span>
          </div>
        </div>
      </Window>
    </Stage>
  );
}

export function Artifacts() {
  const s = useSeconds(),
    crowd = glide(s, 1.64, 1.24),
    final = glide(s, 4.18, 0.94);
  return (
    <Stage>
      <Header name="2025 — 2026" />
      <div style={{...pos(0, 151, 1920), ...title(80), textAlign: 'center'}}>
        {s < 2.1 ? (
          'Then we asked for artifacts.'
        ) : (
          <div style={lift(s, 2.1, 22)}>
            Then <span style={{color: '#d53b0a'}}>EVERYONE</span> asked for artifacts.
          </div>
        )}
      </div>
      <div style={{...pos(0, 322, 1920, 600), transform: `scale(${1.14 - 0.38 * crowd + 0.06 * final})`}}>
        {Array.from({length: 28}, (_, j) => {
          const i = j === 27 ? 0 : j + 1;
          const k = i === 0 ? 1 : ease(s, 2.12 + ((i * 11) % 27) * 0.062, 0.36);
          if (k === 0) return null;
          const col = j % 7,
            r = Math.floor(j / 7);
          const x = i === 0 ? 0 : (col - 3) * 363 + (r % 2) * 100 - 58,
            y = i === 0 ? 0 : (r - 1.5) * 209 + Math.max(0, 1 - crowd) * 171 + 23;
          return (
            <div
              key={j}
              style={{
                ...pos(726 + x * k, 140 + y * k),
                opacity: k * (1 - 0.81 * final),
                transform: `rotate(${Math.sin(i * 21) * 8}deg) scale(${i === 0 ? 1.25 - 0.39 * crowd : 0.81})`,
              }}
            >
              <Artifact i={i} s={s} />
            </div>
          );
        })}
      </div>
      {['Sales', 'Finance', 'Operations'].map((v, i) => (
        <div
          key={v}
          style={{
            ...pos(212 + 515 * i, 345, 468, 320),
            opacity: final,
            transform: `translateY(${105 * (1 - final)}px) scale(${0.8 + 0.23 * final})`,
          }}
        >
          <Artifact i={i} s={s} />
        </div>
      ))}
      <div style={{...pos(0, 777, 1920), ...center, opacity: final, transform: `translateY(${40 * (1 - final)}px)`}}>
        <div style={{...title(54), color: paper, background: ink, borderRadius: 14, padding: '19px 38px'}}>
          Same quarter. Three sales totals.
        </div>
      </div>
    </Stage>
  );
}

export function Turn() {
  const s = useSeconds(),
    resolve = glide(s, 1.64, 2.78),
    reveal = glide(s, 2.57, 0.53);
  return (
    <Stage dark bg={`rgb(${255 - 241 * reveal},${80 - 65 * reveal},${25 - 9 * reveal})`}>
      <Coil
        s={s + 2}
        x={1370 + 44 * resolve}
        y={548}
        scale={0.59 + 0.12 * resolve}
        count={160}
        noise={1 - resolve}
        light={s < 2.92}
      />
      {s < 2.89 ? (
        <div style={{...pos(128, 317, 930), ...title(118), color: ink, opacity: 1 - glide(s, 2.52, 0.37)}}>
          Here’s how we
          <br />
          fixed it{' '}
          <span style={{...italic, color: paper}}>
            for the
            <br />
            AI era.
          </span>
        </div>
      ) : (
        <>
          <Header name="2027   /   MCP Apps" dark />
          <div style={{...pos(136, 315), ...title(127), ...lift(s, 2.88)}}>
            Build an
            <br />
            <span style={{...italic, fontSize: 171}}>MCP App.</span>
          </div>
          <div style={{...pos(143, 756), ...row, gap: 16, fontSize: 36, letterSpacing: '-.04em', ...lift(s, 3.41)}}>
            <Bars size={29} /> One metric. Two different questions.
          </div>
        </>
      )}
    </Stage>
  );
}

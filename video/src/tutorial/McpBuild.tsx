import React, {type ReactNode} from 'react';
import {
  Bars,
  Header,
  Stage,
  Window,
  blue,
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
  shadow,
  title,
  type,
  useSeconds,
} from './Design';
import {Projection, ScenarioMetrics, Slider} from './SalesBlocks';
import {money, regions, west} from './sales';

const accent = '#bb390f';
const uri = 'ui://acme/app.html';
const code = {fontFamily: mono, fontSize: 34, lineHeight: 1.55, letterSpacing: '-.035em'};
const tile = {borderRadius: 29, background: 'white', boxShadow: shadow, color: ink};
const sub = {...title(38), letterSpacing: '-.035em', lineHeight: 1.22};
const panel = pos(116, 322, 772, 536);
const output = pos(1032, 322, 772, 536);

function Flow({t}: {t: number}) {
  const phase = Math.max(0, t) % 1.75;
  return (
    <svg style={pos(886, 566, 150, 48)} viewBox="0 0 150 48">
      <path d="M0 24H150" stroke="#ac542d" strokeOpacity=".32" strokeWidth="5" />
      <path
        d="M0 24H150"
        stroke={pop}
        strokeWidth="6"
        pathLength="1"
        strokeDasharray="1"
        strokeDashoffset={1 - glide(t, 0, 0.5)}
      />
      <circle
        cx={150 * glide(phase, 0, 0.84)}
        cy={24}
        r={11}
        opacity={ease(t)}
        fill={pop}
        stroke={paper}
        strokeWidth="4"
      />
    </svg>
  );
}

function Logic({t}: {t: number}) {
  return (
    <>
      <Flow t={t - 1.25} />
      <Window name="sales.sql   /   Example query" style={{...panel, ...lift(t, 0)}}>
        <div style={{...code, padding: '38px 40px', fontSize: 32}}>
          <span style={{color: blue}}>SELECT</span> region,
          <br />
          <div
            style={{
              margin: '9px -40px',
              padding: '6px 34px',
              borderLeft: '6px solid ' + pop,
              background: '#ff501930',
            }}
          >
            SUM(paid - refunded) AS sales
          </div>
          <span style={{color: blue}}>FROM</span> q3_orders
          <br />
          <span style={{color: blue}}>WHERE</span> paid_at IS NOT NULL
          <br />
          <span style={{color: blue}}>GROUP BY</span> region
        </div>
      </Window>
      <div style={{...output, ...tile, ...lift(t, 0.48)}}>
        <div style={{...row, gap: 17, ...pos(43, 37), ...label}}>
          <Bars size={28} /> MCP TOOL
        </div>
        <div style={{...pos(42, 81), ...code, fontSize: 52, lineHeight: 1.2}}>sales_regions</div>
        <div style={{...pos(44, 174, 680), borderTop: '2px solid #e5e5e4', paddingTop: 13}}>
          {regions.map(([name, value], i) => (
            <div key={name} style={{...row, height: 76, ...sub, fontSize: 34, ...lift(t, 1.51 + i * 0.1, 18)}}>
              <span style={{width: 186}}>{name}</span>
              <div
                style={{
                  background: i === 0 ? pop : '#32343b',
                  borderRadius: 5,
                  height: 28,
                  width: ((345 * value) / west) * ease(t, 1.62 + i * 0.1, 0.96),
                }}
              />
              <span style={{marginLeft: 'auto'}}>{money(value)}</span>
            </div>
          ))}
        </div>
      </div>
      <div style={{...pos(119, 923), ...sub, ...lift(t, 2.12, 20)}}>
        Every view uses the same definition of net sales.
      </div>
    </>
  );
}

function Library({t}: {t: number}) {
  const slider = glide(t, 1.3, 1.9);
  return (
    <>
      <Flow t={t - 1.8} />
      <Window name="sales_regions   /   Tool definition" style={{...panel, ...lift(t, 0)}}>
        <div style={{...code, padding: '42px 42px', fontSize: 33}}>
          <div>
            <span style={{color: blue}}>name</span>: "sales_regions",
          </div>
          <div>
            <span style={{color: blue}}>_meta</span>: {'{'}
          </div>
          <div style={{paddingLeft: 40}}>
            <span style={{color: blue}}>ui</span>: {'{'}
          </div>
          <div
            style={{
              margin: '5px -42px',
              padding: '5px 0 5px 116px',
              borderLeft: '6px solid ' + pop,
              background: '#ff501930',
            }}
          >
            <span style={{color: blue}}>resourceUri</span>:<br />
            <span style={{color: mint, paddingLeft: 34}}>"{uri}"</span>
          </div>
          <div style={{paddingLeft: 40}}>{'}'}</div>
          {'}'}
        </div>
      </Window>
      <div style={{...output, ...tile, ...lift(t, 0.25)}}>
        <div style={{...pos(41, 30), ...label, color: '#626266'}}>BUILT HTML RESOURCE</div>
        <div style={{...pos(40, 70), ...code, fontSize: 45, color: accent}}>{uri}</div>
        {['ranking', 'simulator', 'heatmap'].map((block, i) => (
          <div
            key={block}
            style={{
              ...pos(38, 159 + i * 118, 696, 106),
              ...row,
              ...lift(t, 0.5 + i * 0.24, 25),
              padding: '0 26px',
              borderRadius: 16,
              background: '#f6f5f0',
              justifyContent: 'space-between',
            }}
          >
            <div style={{...code, fontSize: 33}}>{block}</div>
            <div style={{position: 'relative', width: 305, height: 78}}>
              {i === 0 &&
                regions.map(([name, v], j) => (
                  <div
                    key={name}
                    style={{
                      ...pos(0, 6 + j * 19, ((305 * v) / west) * ease(t, 0.58 + j * 0.09, 0.85), 12),
                      borderRadius: 3,
                      background: j ? ink : pop,
                    }}
                  />
                ))}
              {i === 1 && (
                <>
                  <div style={{...pos(0, 34, 305, 10), borderRadius: 10, background: '#dad9d6'}} />
                  <div style={{...pos(0, 34, 238 - 150 * slider, 10), borderRadius: 10, background: pop}} />
                  <div
                    style={{
                      ...pos(218 - 150 * slider, 19, 40, 40),
                      borderRadius: '50%',
                      background: pop,
                      border: '5px solid white',
                      boxShadow: '0 2px 8px #0002',
                    }}
                  />
                </>
              )}
              {i === 2 &&
                Array.from({length: 24}, (_, j) => (
                  <div
                    key={j}
                    style={{
                      ...pos((j % 8) * 39, Math.floor(j / 8) * 26 + 3, 34, 20),
                      borderRadius: 4,
                      background: ['#266e63', '#8eceb2', '#dce8de', '#ef9d78', '#4da789'][
                        (j * 7 + Math.floor(j / 3)) % 5
                      ],
                      opacity: ease(t, 1.15 + j * 0.035),
                    }}
                  />
                ))}
            </div>
          </div>
        ))}
      </div>
      <div style={{...pos(119, 923), ...sub, ...lift(t, 2.05, 20)}}>
        The tool points to one app with reusable components.
      </div>
    </>
  );
}

function Skill({t}: {t: number}) {
  return (
    <>
      <Flow t={t - 1.85} />
      <Window name="sales-brief / SKILL.md" dark={false} style={{...panel, ...lift(t, 0)}}>
        <div style={{...pos(40, 125), ...sub}}>
          Use <span style={{...code, color: accent}}>sales_regions</span> for Q3 sales.
        </div>
        <div style={{...pos(40, 221, 689), ...label, color: '#606064', ...row, justifyContent: 'space-between'}}>
          <span>QUESTION</span>
          <span>FOCUS</span>
        </div>
        {['Regional sales', 'What if SF stays flat?', 'Cities needing attention'].map((q, i) => {
          const hi = i === 1 ? glide(t, 0.71, 0.44) : 0;
          return (
            <div
              key={q}
              style={{
                ...pos(21, 267 + i * 79, 726, 77),
                ...row,
                ...sub,
                fontSize: 32,
                padding: '0 20px',
                background: 'rgba(255,80,25,' + hi * 0.14 + ')',
                borderRadius: 12,
                justifyContent: 'space-between',
              }}
            >
              {q}
              <span style={{...code, fontSize: 29, color: hi ? accent : ink}}>
                {['regions', 'scenario', 'attention'][i]}
              </span>
            </div>
          );
        })}
      </Window>
      <div style={{...output, ...tile, background: ink, color: paper, ...lift(t, 1.23)}}>
        <div style={{...pos(45, 43), ...label, ...row, gap: 17}}>
          <Bars size={28} /> tools/call · ARGUMENTS
        </div>
        <div style={{...pos(45, 100), ...code, fontSize: 50}}>sales_regions</div>
        <div style={{...pos(45, 211), ...code, fontSize: 36}}>
          {'{'}
          <br />
          <div style={{paddingLeft: 43}}>
            <span style={{color: blue}}>"quarter"</span>: "2026-Q3",
          </div>
          <div style={{paddingLeft: 43}}>
            <span style={{color: blue}}>"focus"</span>:{' '}
            <span style={{color: mint}}>"{type(t, 2.45, 0.4, 'scenario')}"</span>
          </div>
          {'}'}
        </div>
      </div>
      <div style={{...pos(119, 923), ...sub, ...lift(t, 0.16, 20)}}>“What if San Francisco stops growing?”</div>
    </>
  );
}

function Render({t}: {t: number}) {
  const rate = Math.round(33 * (1 - glide(t, 2.1, 1.47)));
  return (
    <>
      <svg style={pos(884, 435, 151, 312)} viewBox="0 0 151 312">
        {[16, 296].map((y, i) => (
          <path
            key={y}
            d={'M0 ' + y + ' C85 ' + y + ' 50 156 133 156 H151'}
            stroke={pop}
            strokeWidth={6}
            fill="none"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - glide(t, 0.45 + i * 0.67, 0.64)}
          />
        ))}
      </svg>
      {[
        ['resources/read', 'Load the app', uri],
        ['ui/notifications/tool-result', 'Pass in the sales data', '_meta["acme/view"]'],
      ].map(([method, action, value], i) => (
        <div
          key={method}
          style={{
            ...pos(116, 322 + i * 280, 772, 256),
            ...tile,
            ...lift(t, 0.05 + i * 0.77),
            background: ink,
            color: paper,
            padding: '32px 42px',
          }}
        >
          <div style={{...label, color: mint, fontSize: 25}}>{method}</div>
          <div style={{...title(48), margin: '22px 0 12px'}}>{action}</div>
          <div style={{...code, fontSize: 32, color: blue}}>{value}</div>
        </div>
      ))}
      <div style={{...output, ...tile, ...lift(t, 0.48)}}>
        <div style={{...pos(33, 31, 706), ...label, ...row, gap: 14}}>
          <Bars size={28} /> SANDBOXED IFRAME <span style={{marginLeft: 'auto', color: accent}}>simulator</span>
        </div>
        <div style={{...pos(34, 90, 878), transform: 'scale(.80)', transformOrigin: 'top left'}}>
          <div style={{...lift(t, 1.42, 16)}}>
            <ScenarioMetrics rate={rate} />
          </div>
          <div style={{margin: '16px 0', ...lift(t, 1.57, 16)}}>
            <Slider rate={rate} />
          </div>
          <div style={{...lift(t, 1.72, 16)}}>
            <Projection rate={rate} />
          </div>
        </div>
      </div>
      <div style={{...pos(119, 923), ...sub, ...lift(t, 1.81, 20)}}>
        The sales tool returns the simulator layout. The app renders it.
      </div>
    </>
  );
}

const beats = [
  [0, 'Expose your sales logic as ', 'an MCP tool.', Logic],
  [4.5, 'Bundle the components. ', 'Link the app.', Library],
  [10, 'A skill guides ', 'the agent’s choice.', Skill],
  [15, 'Claude loads the app ', 'inside chat.', Render],
] as const;

function Beat({t, children}: {t: number; children: ReactNode}) {
  return (
    <div
      style={{
        ...pos(0, 0, 1920, 1080),
        transform: 'scale(' + (0.962 + 0.038 * glide(t, 0, 3.95)) + ')',
        transformOrigin: '50% 54%',
      }}
    >
      {children}
    </div>
  );
}

export function McpBuild() {
  const s = useSeconds();
  return (
    <Stage grid>
      <Header name="How MCP Apps work" index={1} />
      {beats.map(([start, plain, emphasis, Body], i) => {
        const t = s - start,
          out = glide(s, (beats[i + 1]?.[0] ?? 21) - 0.27, 0.31);
        if (t < 0 || out === 1) return null;
        return (
          <div
            key={start}
            style={{...pos(0, 0, 1920, 1080), opacity: 1 - out, transform: 'translateY(' + -64 * out + 'px)'}}
          >
            <Beat t={t}>
              <div style={{...pos(114, 151, 1710), ...title(84), ...lift(t, 0, 25), whiteSpace: 'nowrap'}}>
                {plain}
                <span style={{...italic, fontSize: 108, color: accent}}>{emphasis}</span>
              </div>
              <Body t={t} />
            </Beat>
          </div>
        );
      })}
    </Stage>
  );
}

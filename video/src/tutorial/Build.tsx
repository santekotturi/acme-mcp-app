import React from 'react';
import {
  Bars,
  Coil,
  Header,
  Stage,
  Window,
  blue,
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
  shadow,
  title,
  type,
} from './Design';
import {money, regions, total, west} from './sales';

export function Rule() {
  const s = useSeconds(),
    active = Math.min(2, Math.floor(s / 2.1));
  return (
    <Stage grid>
      <Header name="Business logic" index={1} />
      <div style={{...pos(128, 188), ...title(91)}}>
        Define <span style={{...italic, fontSize: 118, color: '#d03e13'}}>net sales</span> once.
      </div>
      <div style={{...pos(132, 423, 600)}}>
        {['Start with paid sales.', 'Subtract refunds.', 'Group by region.'].map((v, i) => (
          <div
            key={v}
            style={{
              ...row,
              ...title(46),
              gap: 20,
              marginBottom: 42,
              ...lift(s, 0.13 * i),
              opacity: 0.36 + 0.64 * ease(s, i * 2.1),
            }}
          >
            <div style={{...label, fontSize: 25, color: '#bb3c16'}}>0{i + 1}</div>
            {v}
          </div>
        ))}
        <div style={{...label, ...lift(s, 5.79), fontSize: 30, color: '#ae340b', marginTop: 72}}>
          → sales.regions
        </div>
      </div>
      <Window
        name="sales.sql   /   Q3"
        style={{
          ...pos(750, 341, 1040, 530),
          transform: `scale(${0.84 + 0.13 * glide(s, 0.12, 2.95) - 0.07 * glide(s, 5.7, 2)})`,
        }}
      >
        <div style={{fontFamily: mono, fontSize: 32, lineHeight: '60px', paddingTop: 29}}>
          {[
            ['SELECT', 'region,'],
            ['  SUM', '(paid - refunded) AS sales'],
            ['FROM', 'q3_orders'],
            ['WHERE', 'paid_at IS NOT NULL'],
            ['GROUP BY', 'region'],
            ['ORDER BY', 'sales DESC'],
          ].map(([cmd, body], i) => (
            <div
              key={i}
              style={{
                paddingLeft: 57,
                whiteSpace: 'pre',
                background: [3, 1, 4][active] === i ? '#ff601730' : 'transparent',
                borderLeft: '6px solid ' + ([3, 1, 4][active] === i ? pop : 'transparent'),
              }}
            >
              <span style={{color: blue}}>{cmd}</span> {body}
            </div>
          ))}
        </div>
      </Window>
    </Stage>
  );
}

const rankingCommand = 'acme sales regions';

export function Terminal() {
  const s = useSeconds(),
    inward = glide(s, 0.31, 2.34),
    pull = glide(s, 2.91, 1.2),
    westFocus = glide(s, 5.12, 0.92);
  return (
    <Stage dark grid>
      <Header name="Terminal" index={2} dark />
      <div style={{...pos(142, 170), ...title(81)}}>Test the ranking in the CLI.</div>
      <div
        style={{...pos(0, 320, 1920, 720), background: 'radial-gradient(ellipse,#ff621c75,transparent 64%)'}}
      />
      <Window
        name="~/acme"
        style={{
          ...pos(228, 310, 1464, 654),
          transform: `scale(${0.84 + 0.16 * inward - 0.13 * pull + 0.06 * westFocus})`,
        }}
      >
        <div style={{fontFamily: mono, fontSize: 42, padding: '33px 62px'}}>
          <span style={{color: '#ff7842'}}>❯ </span>
          {type(s, 0.35, 2.06, rankingCommand + ' --quarter 2026-Q3')}
          {s < 2.67 ? '▌' : ''}
          <div style={{...lift(s, 2.75, 16), color: mint, fontSize: 35, margin: '23px 0 29px'}}>
            Q3 net sales　${(total / 1000).toFixed(2)}M
          </div>
          {[
            ['Rank', 'Region', 'Net sales', 'Share'],
            ...regions.map(([n, v], i) => ['0' + (i + 1), n, money(v), ((100 * v) / total).toFixed(1) + '%']),
          ].map((line, i) => (
            <div
              key={i}
              style={{
                ...lift(s, 3.12 + i * 0.14, 18),
                display: 'grid',
                gridTemplateColumns: '1fr 2fr 2fr 1fr',
                fontSize: 34,
                lineHeight: '63px',
                padding: '0 23px',
                color: i === 0 ? '#a6a8b1' : paper,
                background: i === 1 ? `rgba(255,113,52,${westFocus * 0.26})` : '',
              }}
            >
              {line.map((v, j) => (
                <span key={j}>{v}</span>
              ))}
            </div>
          ))}
        </div>
      </Window>
      <div style={{...pos(1326, 201), ...label, fontSize: 29, color: mint, ...lift(s, 5.32)}}>
        West leads at {money(west)}
      </div>
    </Stage>
  );
}

export function Route() {
  const s = useSeconds();
  if (s < 4)
    return (
      <Stage grid zoom={0.85 + 0.075 * glide(s, 0.32, 2.31) - 0.04 * glide(s, 2.84, 1)}>
        <Header name="MCP server" index={3} />
        <div style={{...pos(92, 166), ...title(88)}}>Use the same logic in both tools.</div>
        <svg width="1920" height="1080">
          {[403, 657].map((y, i) => (
            <path
              key={i}
              d={`M635 ${y} H720 C811 ${y} 760 530 869 530 H942`}
              fill="none"
              stroke={i ? pop : ink}
              strokeWidth="7"
              strokeLinecap="round"
              pathLength="1"
              strokeDasharray="1"
              strokeDashoffset={1 - glide(s, 0.25 + i * 1.24, 1)}
            />
          ))}
        </svg>
        {[rankingCommand, 'sales_regions'].map((n, i) => (
          <div
            key={i}
            style={{
              ...pos(96, 315 + i * 254, 552, 176),
              ...lift(s, i * 1.25),
              background: i ? pop : 'white',
              borderRadius: 24,
              boxShadow: shadow,
            }}
          >
            <div style={{...label, margin: '30px 38px 16px'}}>{i ? 'MCP TOOL' : 'CLI COMMAND'}</div>
            <div style={{fontFamily: mono, fontSize: 40, marginLeft: 38, whiteSpace: 'nowrap'}}>{n}</div>
          </div>
        ))}
        <div
          style={{
            ...pos(929, 354, 826, 352),
            ...lift(s, 0.25),
            background: ink,
            color: paper,
            borderRadius: 34,
            boxShadow: shadow,
          }}
        >
          <div style={{...row, ...label, gap: 16, margin: '60px 62px 30px'}}>
            <Bars size={33} /> SHARED CAPABILITY
          </div>
          <div style={{fontFamily: mono, fontSize: 90, letterSpacing: '-.06em', marginLeft: 57}}>
            sales.regions
          </div>
        </div>
        <div style={{...pos(100, 852), ...title(57), ...lift(s, 2.35)}}>
          Change the rule once. Both answers update.
        </div>
      </Stage>
    );
  const t = s - 4;
  return (
    <Stage dark grid zoom={0.92 - 0.073 * glide(t, 0.7, 2.74)}>
      <Header name="MCP server" index={3} dark />
      <div style={{...pos(92, 170), ...title(89)}}>Send each part where it belongs.</div>
      {['content', '_meta'].map((field, i) => (
        <div
          key={field}
          style={{
            ...pos(96 + i * 883, 365, 837, 520),
            ...lift(t, 0.06 + i * 0.45),
            borderRadius: 30,
            background: i ? paper : '#222426',
            color: i ? ink : paper,
            border: '1px solid #ffffff30',
          }}
        >
          <div style={{...row, ...label, gap: 15, margin: '47px 48px 32px'}}>
            <span style={{color: i ? '#c63809' : mint, fontSize: 36}}>{field}</span> → {i ? 'CARD' : 'MODEL'}
          </div>
          <div style={{...title(68), margin: '0 48px'}}>{i ? 'Sales by region' : 'A short summary'}</div>
          {i ? (
            <div style={{margin: '36px 48px'}}>
              {regions.map(([name, v], j) => (
                <div
                  key={j}
                  style={{
                    ...row,
                    ...lift(t, 0.75 + j * 0.12),
                    justifyContent: 'space-between',
                    borderTop: '1px solid #0003',
                    fontSize: 31,
                    height: 58,
                  }}
                >
                  {name}
                  <span style={{...label, fontSize: 28}}>{money(v)}</span>
                </div>
              ))}
            </div>
          ) : (
            <div
              style={{
                margin: '55px 48px',
                fontSize: 48,
                lineHeight: 1.22,
                color: '#d0d1d1',
                letterSpacing: '-.036em',
              }}
            >
              “The West led Q3 sales
              <br />
              with {money(west)}.”
            </div>
          )}
        </div>
      ))}
    </Stage>
  );
}

export function Outro() {
  const s = useSeconds();
  const t = s - 6;
  const change = glide(t, -0.42, 0.9);
  const exit = glide(t, -0.38, 0.38);
  return (
    <Stage dark>
      <Coil
        s={s + 1}
        x={1398 + 40 * change}
        y={531 - 102 * change}
        scale={0.79 - 0.14 * glide(s, 0.25, 4.8) - 0.14 * change + 0.045 * glide(t, 0.8, 5)}
      />
      <Header name="MCP Apps" dark />
      {t >= 0 ? (
        <AgentSetup t={t} />
      ) : (
        <div style={{opacity: 1 - exit, transform: `translateY(${-72 * exit}px)`}}>
          <div
            style={{
              ...pos(138, 205, 1200),
              ...title(98),
              transform: `scale(${0.94 + 0.05 * glide(s, 0, 3)})`,
              transformOrigin: 'left',
            }}
          >
            Your questions
            <br />
            change every day.
            <br />
            <div style={{...italic, fontSize: 122, color: '#ff6a34', ...lift(s, 0.8)}}>
              Now your interface
              <br />
              can too.
            </div>
          </div>
          <div
            style={{
              ...pos(145, 855),
              ...row,
              gap: 21,
              fontSize: 38,
              letterSpacing: '-.036em',
              ...lift(s, 2.67),
            }}
          >
            <Bars size={33} /> Start with one question your team asks every week.
          </div>
        </div>
      )}
    </Stage>
  );
}

function AgentSetup({t}: {t: number}) {
  return (
    <>
      <div style={{...pos(138, 251, 1000), ...title(139), ...lift(t, 0)}}>
        Set this up
        <div style={{...italic, fontSize: 146, color: '#ff6a34', ...lift(t, 0.18)}}>for your company</div>
      </div>
      <div
        style={{
          ...pos(145, 760, 1630, 145),
          ...row,
          ...lift(t, 0.52, 32),
          borderTop: '2px solid #ffffff38',
          gap: 32,
          whiteSpace: 'nowrap',
          fontSize: 52,
          letterSpacing: '-.04em',
        }}
      >
        Tell your agent to use this
        <svg width="64" height="48" viewBox="0 0 64 48" style={{flexShrink: 0}}>
          <path
            d="M3 24 H60 M40 4 L60 24 L40 44"
            fill="none"
            stroke={pop}
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - glide(t, 0.76, 0.44)}
          />
        </svg>
        <span
          style={{...lift(t, 1.15, 16), fontFamily: mono, color: mint, fontSize: 46, letterSpacing: '-.035em'}}
        >
          github.com/santekotturi/acme-mcp-app
        </span>
      </div>
    </>
  );
}

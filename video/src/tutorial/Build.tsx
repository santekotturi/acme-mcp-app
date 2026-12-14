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
  title,
} from './Design';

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

import React from 'react';
import {
  Bars,
  Coil,
  Header,
  Stage,
  useSeconds,
  glide,
  italic,
  label,
  lift,
  mint,
  mono,
  pop,
  pos,
  row,
  title,
} from './Design';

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

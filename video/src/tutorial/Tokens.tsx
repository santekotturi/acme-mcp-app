import React from 'react';
import {
  Header,
  Stage,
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
  useSeconds,
} from './Design';
import counts from './tokens.json';

const num = (n: number) => n.toLocaleString('en-US');
const entries = [
  ['Raw CLI', counts.rawCli],
  ['Grouped CLI', counts.groupedCli],
  ['MCP App', counts.app],
] as const;

// Rows converge on the sales calculation. Only a digest continues into the model.
function Stream({t}: {t: number}) {
  return (
    <>
      <div style={{...pos(111, 172), ...title(85)}}>
        Keep the rows out of <span style={{...italic, fontSize: 111, color: '#ff784a'}}>the prompt.</span>
      </div>
      <svg style={pos(0, 345, 1920, 432)} viewBox="0 0 1920 432">
        {Array.from({length: 33}, (_, i) => {
          const y = 16 + i * 12.5;
          const d = 'M-80 ' + y + ' H395 C700 ' + y + ' 609 216 870 216';
          return (
            <g key={i}>
              <path d={d} stroke="#ff7542" strokeOpacity=".2" strokeWidth="2" fill="none" />
              <path
                d={d}
                stroke={i % 4 === 0 ? paper : pop}
                opacity={0.52 + (i % 3) * 0.22}
                strokeWidth="4.5"
                fill="none"
                pathLength="1"
                strokeLinecap="round"
                strokeDasharray=".026 .134"
                strokeDashoffset={-(t * 0.54 + i * 0.047)}
              />
            </g>
          );
        })}
        <path d="M1060 216 H1990" stroke={mint} strokeOpacity=".25" strokeWidth="4" />
        <path
          d="M1060 216 H1990"
          stroke={mint}
          strokeWidth="7"
          pathLength="1"
          strokeLinecap="round"
          strokeDasharray=".05 .4"
          strokeDashoffset={-t * 0.51}
          opacity={ease(t, 0.82)}
        />
      </svg>
      <div
        style={{
          ...pos(745, 487, 430, 146),
          ...row,
          justifyContent: 'center',
          fontFamily: mono,
          fontSize: 42,
          letterSpacing: '-.045em',
          background: pop,
          borderRadius: 25,
          color: ink,
          boxShadow: '0 0 90px #ff501942',
          ...lift(t, 0.07, 16),
        }}
      >
        sales_regions
      </div>
      <div style={{...pos(1241, 407), ...label, color: mint, ...lift(t, 0.63)}}>MODEL SUMMARY</div>
      <div style={{...pos(1240, 457), ...title(47), ...lift(t, 0.77)}}>West leads at $482,000.</div>
      <div style={{...pos(119, 810), ...title(53), ...lift(t, 0.02)}}>{num(counts.rows)} sales rows</div>
      <div
        style={{
          ...pos(955, 633, 10, 114),
          background: pop,
          transformOrigin: 'top',
          transform: 'scaleY(' + glide(t, 1.14, 0.4) + ')',
        }}
      />
      <div
        style={{
          ...pos(741, 744, 438, 92),
          ...row,
          justifyContent: 'center',
          ...title(35),
          background: paper,
          color: ink,
          borderRadius: 18,
          ...lift(t, 1.42, 20),
        }}
      >
        App gets the breakdown
      </div>
    </>
  );
}

function Totals({t}: {t: number}) {
  const settle = glide(t, 1.8, 0.94);
  return (
    <>
      <div style={{...pos(112, 163), ...title(80), ...lift(t, 0, 25)}}>
        Same four regions. <span style={{...italic, fontSize: 103, color: '#ff784a'}}>Same answer.</span>
      </div>
      <div style={{...pos(111, 355, 633, 480), ...lift(t, 0.26, 20)}}>
        <div style={{...label, color: '#d0d0cf', fontSize: 27}}>MCP APP / VS. RAW CLI</div>
        <div style={{...pos(-10, 61), ...title(217), letterSpacing: '-.085em', color: mint, whiteSpace: 'nowrap'}}>
          {(counts.reduction * settle).toFixed(1)}
          <span style={{fontSize: 146}}>%</span>
        </div>
        <div style={{...pos(0, 305), ...title(66)}}>fewer tokens</div>
        <div style={{...pos(2, 406), ...label, fontSize: 30, color: mint, ...lift(t, 2.54, 16)}}>
          {num(counts.rawCli.total)} → {num(counts.app.total)} TOTAL
        </div>
      </div>
      <div style={{...pos(829, 354, 975, 480), ...lift(t, 0.05, 30)}}>
        <div style={{...row, ...label, fontSize: 26, color: '#c6c5c3', padding: '0 30px 22px'}}>
          <span style={{flex: 1}}>AGENT TOKENS</span>
          {['INPUT', 'OUTPUT', 'TOTAL'].map((k) => (
            <div key={k} style={{width: 190, textAlign: 'right'}}>
              {k}
            </div>
          ))}
        </div>
        {entries.map(([name, stats], i) => {
          const at = 0.23 + i * 0.61;
          return (
            <div
              key={name}
              style={{
                ...row,
                ...lift(t, at, 20),
                position: 'relative',
                height: 132,
                padding: '0 30px',
                background: i === 2 ? '#18382f' : '#ffffff08',
                borderTop: '2px solid #ffffff29',
                color: i === 2 ? mint : paper,
              }}
            >
              <div style={{...title(44), flex: 1}}>{name}</div>
              {[stats.input, stats.output, stats.total].map((v, j) => (
                <div
                  key={j}
                  style={{
                    fontFamily: mono,
                    fontSize: 45,
                    width: 190,
                    letterSpacing: '-.05em',
                    textAlign: 'right',
                    color: j === 2 && i === 0 ? '#ff865e' : undefined,
                  }}
                >
                  {num(v)}
                </div>
              ))}
              <div
                style={{
                  ...pos(0, 125, ((975 * stats.total) / counts.rawCli.total) * ease(t, at, 0.8), 6),
                  background: i === 0 ? pop : mint,
                }}
              />
            </div>
          );
        })}
      </div>
      <div style={{...pos(116, 903), ...label, fontSize: 26, color: '#cccbc8', ...lift(t, 0.15, 16)}}>
        {num(counts.rows)} SAMPLE ROWS / ESTIMATED INPUT + OUTPUT / {counts.encoding} / EXCLUDES HOST OVERHEAD
      </div>
    </>
  );
}

export function Tokens() {
  const t = useSeconds(),
    out = glide(t, 3.23, 0.29);
  return (
    <Stage dark grid>
      <Header name="MCP Apps   /   Token comparison" dark />
      {t < 3.52 && (
        <div
          style={{
            ...pos(0, 0, 1920, 1080),
            opacity: 1 - out,
            transform: 'scale(' + (1 + 0.02 * t + 0.09 * out) + ')',
          }}
        >
          <Stream t={t} />
        </div>
      )}
      {t >= 3.48 && (
        <div style={{...pos(0, 0, 1920, 1080), transform: 'scale(' + (0.95 + 0.05 * glide(t, 3.5, 3.1)) + ')'}}>
          <Totals t={t - 3.48} />
        </div>
      )}
    </Stage>
  );
}

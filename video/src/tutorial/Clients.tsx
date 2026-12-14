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
import {accounts, money, projectWest, salesSnapshot, west} from './sales';

const spread = {...row, justifyContent: 'space-between'} as const;
const hosts = [
  ['Claude', 'Web + desktop'],
  ['ChatGPT', 'Web'],
  ['T3 Code', 'With Codex'],
  ['VS Code', 'Copilot · Experimental'],
];
const endpoint = 'https://tools.example.org/mcp';

function Connect({s}: {s: number}) {
  const ready = s >= 2.04;
  return (
    <div
      style={{
        ...pos(0, 0, 1920, 1080),
        opacity: 1 - glide(s, 3.55, 0.4),
        transform: 'translateY(' + -80 * glide(s, 3.55, 0.55) + 'px)',
      }}
    >
      <div style={{...pos(111, 214), ...title(94)}}>
        Connect your own
        <br />
        <span style={{...italic, fontSize: 132, color: '#d04210'}}>MCP server.</span>
      </div>
      <div
        style={{
          ...pos(115, 549, 785, 273),
          borderRadius: 29,
          padding: '32px 36px',
          boxShadow: shadow,
          background: 'white',
          ...lift(s, 0.13),
        }}
      >
        <div style={{...row, ...label, gap: 14}}>
          <Bars size={27} />
          CUSTOM CONNECTOR
        </div>
        <div
          style={{
            ...row,
            marginTop: 23,
            background: '#f6f6f5',
            borderRadius: 13,
            height: 79,
            paddingLeft: 21,
            fontFamily: mono,
            letterSpacing: '-.03em',
            fontSize: 34,
          }}
        >
          {type(s, 0.42, 1.16, endpoint)}
          {s < 1.8 && <span style={{height: 42, borderRight: '3px solid ' + pop}} />}
        </div>
        <div style={{...spread, marginTop: 19, fontSize: 25, letterSpacing: '-.025em', color: '#585960'}}>
          <span>Company sign-in · OAuth</span>
          <div
            style={{
              ...center,
              width: 240,
              height: 64,
              borderRadius: 12,
              fontWeight: 600,
              background: ready ? '#123131' : ink,
              color: ready ? mint : 'white',
            }}
          >
            {ready ? '✓ Connected' : 'Connect ↗'}
          </div>
        </div>
      </div>
      {s > 1 && s < 2.44 && (
        <div style={{opacity: glide(s, 1, 0.36) * (1 - glide(s, 1.97, 0.43))}}>
          <Cursor
            x={758 + 100 * (1 - glide(s, 1, 0.78))}
            y={779 + 190 * (1 - glide(s, 1, 0.78))}
            click={s - 1.8}
          />
        </div>
      )}
      <div style={{...pos(1025, 245, 761), ...label, color: '#58595a'}}>INTERACTIVE MCP APPS</div>
      {hosts.map(([name, context], i) => (
        <div
          key={name}
          style={{
            ...pos(1025, 311 + i * 133, 761, 132),
            ...spread,
            ...lift(s, 0.19 + i * 0.16, 36),
            borderTop: '2px solid #19191a27',
          }}
        >
          <div style={{...row, gap: 24, ...title(54)}}>
            <div
              style={{
                ...center,
                width: 48,
                height: 48,
                borderRadius: 24,
                background: s > 2.02 + i * 0.125 ? ink : '#e5e2d9',
                color: mint,
                fontSize: 27,
              }}
            >
              {s > 2.02 + i * 0.125 ? (
                '✓'
              ) : (
                <span style={{fontFamily: mono, fontSize: 20, color: '#555'}}>0{i + 1}</span>
              )}
            </div>
            {name}
          </div>
          <span style={{fontSize: 30, letterSpacing: '-.038em', color: '#54575a'}}>{context}</span>
        </div>
      ))}
    </div>
  );
}
function Touch({x, y, t}: {x: number; y: number; t: number}) {
  const k = glide(t, 0, 0.48);
  return (
    <div
      style={{
        ...pos(x - 30, y - 30, 60, 60),
        borderRadius: '50%',
        background: '#ff6a3240',
        border: '2px solid ' + pop,
        opacity: 1 - k,
        transform: 'scale(' + (0.52 + 1.3 * k) + ')',
      }}
    />
  );
}
function Forecast({s}: {s: number}) {
  const rate = Math.round(30 * (1 - glide(s, 4.9, 1.52)));
  const scenario = projectWest(salesSnapshot, rate);
  const x = 27 + ((rate + 20) * 306) / 70;
  return (
    <>
      <div style={{...spread, fontSize: 23, fontWeight: 600}}>
        West sales <span style={{...label, fontSize: 16, color: '#666'}}>Q3</span>
      </div>
      <div style={{...row, gap: 17, marginTop: 13, ...title(50)}}>
        {money(Math.round(scenario.value))}
        <span style={{fontSize: 26, color: '#007d62', letterSpacing: '-.03em'}}>+{scenario.growth}</span>
      </div>
      <div style={{...spread, marginTop: 25, fontSize: 20, fontWeight: 600}}>
        San Francisco growth <span style={{color: '#cb400e'}}>{rate}%</span>
      </div>
      <div style={{...pos(27, 179, 306, 8), background: '#e4e5e6', borderRadius: 8}} />
      <div style={{...pos(27, 179, x - 27, 8), background: pop, borderRadius: 8}} />
      <div
        style={{
          ...pos(x - 13, 170, 26, 26),
          border: '3px solid white',
          boxShadow: '0 2px 7px #18181855',
          background: pop,
          borderRadius: 20,
        }}
      />
      <div
        style={{
          ...pos(22, 224, 316, 112),
          background: '#f5f6f7',
          borderRadius: 14,
          padding: '17px 18px',
          fontSize: 19,
        }}
      >
        <div style={spread}>
          Actual <b>{money(west)}</b>
        </div>
        <div style={{...spread, marginTop: 11}}>
          Scenario <b>{money(Math.round(scenario.value))}</b>
        </div>
      </div>
      <div
        style={{
          ...pos(25, 361, 310, 56),
          ...center,
          background: ink,
          color: paper,
          borderRadius: 13,
          fontSize: 20,
          fontWeight: 600,
        }}
      >
        ＋ Save for board meeting
      </div>
      {s > 4.85 && s < 6.75 && (
        <div
          style={{
            ...pos(x - 30, 153, 60, 60),
            background: '#ff501936',
            border: '2px solid ' + pop,
            borderRadius: '50%',
            opacity: ease(s, 4.85, 0.15) * (1 - glide(s, 6.42, 0.3)),
          }}
        />
      )}
    </>
  );
}
function Customers({s}: {s: number}) {
  const count = [5.24, 5.52, 5.77, 6, 6.32].filter((at) => at <= s).length;
  return (
    <>
      <div style={{...title(26), letterSpacing: '-.035em'}}>Portland accounts</div>
      <div style={{color: '#68676b', fontSize: 19, marginTop: 5}}>No repeat order in Q3</div>
      {accounts.slice(0, 5).map((a, i) => (
        <div
          key={i}
          style={{
            ...pos(19, 90 + 51 * i, 322, 51),
            ...row,
            borderTop: '1px solid #e3e3e4',
            fontSize: 20,
            gap: 12,
            fontWeight: 500,
          }}
        >
          <div
            style={{
              ...center,
              width: 24,
              height: 24,
              borderRadius: 7,
              background: i < count ? pop : 'white',
              border: i < count ? 'none' : '2px solid #cbced2',
              color: 'white',
              fontSize: 17,
            }}
          >
            {i < count ? '✓' : ''}
          </div>
          {a.name}
          <span style={{marginLeft: 'auto'}}>${a.amount.toLocaleString('en-US')}</span>
        </div>
      ))}
      <div
        style={{
          ...pos(23, 361, 314, 56),
          ...center,
          background: count ? pop : '#ececef',
          color: ink,
          borderRadius: 13,
          fontSize: 20,
          fontWeight: 600,
        }}
      >
        {count ? 'Draft ' + count + ' follow-up' + (count === 1 ? '' : 's') + ' →' : 'Select accounts'}
      </div>
      {count > 0 && <Touch x={31} y={115 + 51 * (count - 1)} t={s - [5.24, 5.52, 5.77, 6, 6.32][count - 1]} />}
    </>
  );
}
function Phone({s, ops}: {s: number; ops: boolean}) {
  const enter = ease(s, ops ? 3.98 : 3.71, 0.9);
  const dark = ops ? '#1a1b1f' : '#faf8f3';
  return (
    <div
      style={{
        ...pos(ops ? 1363 : 886, (ops ? 144 : 79) + 490 * (1 - enter), 438, 861),
        padding: 10,
        background: '#0b0b0d',
        boxShadow: '0 44px 65px -20px #25160f55, 0 0 0 3px #9b9a95, inset 0 0 0 3px #333',
        borderRadius: 68,
        opacity: enter,
        transform: 'rotate(' + (1 - enter) * (ops ? 12 : -12) + 'deg)',
      }}
    >
      <div
        style={{
          position: 'relative',
          height: '100%',
          color: ops ? paper : ink,
          background: dark,
          borderRadius: 59,
          overflow: 'hidden',
          letterSpacing: '-.03em',
        }}
      >
        <div style={{...pos(40, 16, 338, 30), ...spread, fontSize: 19, fontWeight: 650}}>
          9:41
          <span style={{width: 117, height: 32, background: 'black', borderRadius: 25, marginLeft: 20}} />
          <svg width="65" height="22" fill="currentColor" viewBox="0 0 65 22">
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x={6 * i} y={15 - 4 * i} width="4" height={4 + 4 * i} rx={1} />
            ))}
            <rect x="31" y="4" width="30" height="15" rx="4" stroke="currentColor" fill="none" />
            <rect x="34" y="7" width="24" height="9" rx="2" />
            <rect x="63" y="9" width="2" height="5" />
          </svg>
        </div>
        <div style={{...pos(29, 65, 360, 45), ...spread, fontWeight: 650, fontSize: 27}}>
          <span>☰</span>
          <span style={{fontFamily: ops ? mono : 'Georgia', fontSize: ops ? 22 : 31}}>
            {ops ? 'T3 Code · Codex' : 'Claude'}
          </span>
          •••
        </div>
        <div style={{...pos(25, 143, 368), ...row, justifyContent: 'end'}}>
          <span
            style={{
              background: ops ? '#303138' : '#ebe9e3',
              padding: '15px 19px',
              borderRadius: 21,
              fontSize: 22,
            }}
          >
            {ops ? 'Who hasn’t reordered?' : 'What if SF stays flat?'}
          </span>
        </div>
        <div
          style={{
            ...pos(29, 226),
            ...row,
            gap: 12,
            fontSize: 17,
            fontFamily: mono,
            color: ops ? '#c6c9d0' : '#676561',
          }}
        >
          <Bars size={21} />
          sales_regions　✓
        </div>
        <div
          style={{
            ...pos(29, 271, 360, 442),
            ...lift(s, ops ? 4.42 : 4.13, 34),
            background: 'white',
            color: ink,
            borderRadius: 23,
            boxShadow: '0 2px 8px #11111110,0 0 0 1px #10121818',
            padding: '22px',
          }}
        >
          {ops ? <Customers s={s} /> : <Forecast s={s} />}
        </div>
        <div
          style={{
            ...pos(27, 739, 364, 57),
            borderRadius: 24,
            ...row,
            gap: 18,
            padding: '0 18px',
            background: ops ? '#303138' : 'white',
            fontSize: 20,
            color: ops ? '#cbced3' : '#737375',
          }}
        >
          ＋　{ops ? 'Message Codex' : 'Reply to Claude…'}
          <span style={{marginLeft: 'auto'}}>↑</span>
        </div>
        <div style={{...pos(142, 822, 134, 5), background: 'currentColor', borderRadius: 9}} />
      </div>
    </div>
  );
}
export function Clients() {
  const s = useSeconds();
  return (
    <Stage grid>
      <Header name="MCP Apps   /   Connect" />
      <Connect s={s} />
      <div style={{...pos(0, 0, 1920, 1080), transform: 'scale(' + (0.96 + 0.04 * glide(s, 4.1, 3.2)) + ')'}}>
        <div style={{...pos(123, 264, 763), ...title(104), ...lift(s, 3.99)}}>
          The same app,
          <br />
          <span style={{...italic, color: '#d04210', fontSize: 139}}>on your iPhone.</span>
        </div>
        <div
          style={{
            ...pos(131, 633, 678),
            ...lift(s, 4.4),
            fontSize: 40,
            lineHeight: 1.34,
            letterSpacing: '-.038em',
          }}
        >
          Model growth in <b>Claude</b>.
          <br />
          Select accounts in <b>T3 Code</b>.
        </div>
        <div style={{...pos(135, 840), ...label, color: '#686462', ...lift(s, 4.6)}}>
          iOS　 /　 ILLUSTRATIVE UI
        </div>
        <Phone s={s} ops={false} />
        <Phone s={s} ops />
      </div>
    </Stage>
  );
}

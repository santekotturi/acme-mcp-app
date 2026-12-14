import React from 'react';
import {Bars, center, ease, glide, ink, label, lift, mint, pop, pos, row, title, type} from './Design';
import {
  accounts,
  cityPins,
  followup,
  growth,
  markets,
  money,
  navigation,
  projectWest,
  regions,
  salesSnapshot,
  share,
  territories,
  total,
  west,
  westSeries,
} from './sales';

const line = '#e4e5e6',
  muted = '#64676c',
  green = '#00785e',
  night = '#122629',
  colors = [pop, '#6764d7', '#18a58c', '#a8b6c7'];
export const panelW = 954;
const card = {borderRadius: 20, background: 'white', boxShadow: 'inset 0 0 0 2px ' + line, overflow: 'hidden'};
const text = (size: number) => ({...title(size), letterSpacing: '-.035em'});
const tag = {...label, fontSize: 21, letterSpacing: '.01em'};
const bar = {...row, justifyContent: 'space-between'} as const;
const dollars = (v: number) => '$' + v.toLocaleString('en-US', {maximumFractionDigits: 1}) + 'k';
const millions = '$' + (total / 1000).toFixed(2) + 'M';
const sf = markets[0];
const actual = projectWest(salesSnapshot, 0);
export const rateAt = (t: number) => Math.round(33 * (1 - glide(t, 15, 2.35)));
export const railX = (rate: number) => 40 + ((rate + 20) * 798) / 70;
export function Inline({t}: {t: number}) {
  return (
    <div style={{...pos(0, 0, 1120, 204), ...card, ...row, gap: 46, padding: '0 46px'}}>
      <div>
        <div style={{...tag, color: muted}}>Q3 NET SALES</div>
        <div style={{...title(71), marginTop: 10}}>{millions}</div>
      </div>
      <svg width="208" height="104" viewBox="0 0 208 104">
        <path d="M4 92 L102 58 L203 8V104H4Z" fill="#ddf5eb" opacity={ease(t)} />
        <path
          d="M4 92 L102 58 L203 8"
          stroke={green}
          strokeWidth="6"
          fill="none"
          pathLength="1"
          strokeDasharray="1"
          strokeDashoffset={1 - ease(t, 0.03, 0.85)}
        />
        {[
          [4, 92],
          [102, 58],
          [203, 8],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={5 * ease(t, 0.16 * i)} fill={green} />
        ))}
      </svg>
      <div>
        <div style={{...tag, color: muted}}>WEST · {money(west)}</div>
        <div style={{...text(44), color: green, marginTop: 14}}>+{growth} YoY</div>
      </div>
      <div
        style={{
          marginLeft: 'auto',
          ...center,
          ...text(32),
          borderRadius: 15,
          background: ink,
          color: 'white',
          width: 201,
          height: 77,
        }}
      >
        Explore ↗
      </div>
    </div>
  );
}
export function Metric({name, value, dark = false}: {name: string; value: string; dark?: boolean}) {
  return (
    <div
      style={{
        ...card,
        width: 282,
        height: 122,
        background: dark ? night : '#f6f7f8',
        boxShadow: 'none',
        padding: '18px 23px',
      }}
    >
      <div style={{color: dark ? '#cee2da' : muted, fontSize: 24, letterSpacing: '-.025em'}}>{name}</div>
      <div style={{...text(46), color: dark ? mint : ink, marginTop: 6}}>{value}</div>
    </div>
  );
}
export function Territory({zoom = 0, t = 2}: {zoom?: number; t?: number}) {
  return (
    <svg width="100%" height="100%" viewBox="0 0 500 300">
      <g transform={'translate(' + zoom * 85 + ' ' + (8 - zoom * 8) + ') scale(' + (1 + zoom * 0.51) + ')'}>
        {territories.map((d, i) => (
          <path
            key={i}
            d={d}
            fill={colors[i]}
            stroke="white"
            strokeWidth={3}
            strokeLinejoin="round"
            opacity={ease(t, i * 0.08) * (1 - zoom * (i ? 0.96 : 0.8))}
          />
        ))}
        <g opacity={1 - zoom}>
          <circle cx="95" cy="88" r={15 + 7 * Math.sin(t * 4)} fill="white" opacity=".4" />
          <circle cx="95" cy="88" r="7" fill="white" />
          <text x="95" y="129" textAnchor="middle" fontSize="24" fontWeight="650">
            West
          </text>
        </g>
        {markets.map((m, i) => {
          const [x, y] = cityPins[m.label];
          return (
            <g key={i} opacity={zoom}>
              <circle
                cx={x}
                cy={y}
                r={Math.sqrt(m.value) * 0.83}
                fill={colors[i]}
                stroke="white"
                strokeWidth={2}
              />
              <text x={x + 16} y={y + 4} fontWeight="600" fontSize={13} letterSpacing="-.4">
                {m.label}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
function Geo({t}: {t: number}) {
  const z = glide(t, 8.25, 0.8);
  return (
    <>
      <div style={{...pos(0, 0, 878), ...bar, ...lift(t, 5)}}>
        {[
          ['Net sales', millions],
          ['West', money(west)],
          ['West growth', '+' + growth],
        ].map(([k, v], i) => (
          <Metric key={k} name={k} value={v} dark={i === 2} />
        ))}
      </div>
      <div style={{...pos(0, 142, 878, 334), ...card, ...lift(t, 5.22)}}>
        <div style={pos(0, 30, 457, 284)}>
          <Territory zoom={z} t={t - 5.22} />
        </div>
        {[false, true].map((city, i) => (
          <div
            key={i}
            style={{
              ...pos(450, 30, 394, 275),
              opacity: city ? z : 1 - z,
              transform: 'translateY(' + (city ? 1 - z : -z) * 36 + 'px)',
            }}
          >
            <div style={{...tag, color: muted, marginBottom: 14}}>
              {city ? 'WEST · NET GAIN' : 'SALES BY REGION'}
            </div>
            {(city ? markets.map((m) => [m.label, m.delta] as const) : regions).map(([name, v], j) => (
              <div
                key={name}
                style={{...bar, height: 57, ...text(city ? 24 : 26), borderTop: '1px solid ' + line}}
              >
                <span style={{...row, gap: 11}}>
                  <i style={{width: 13, height: 13, borderRadius: 4, background: colors[j]}} />
                  {name}
                </span>
                <span
                  style={{
                    background: colors[j],
                    height: 12,
                    borderRadius: 5,
                    width:
                      (((city ? 89 : 117) * v) / (city ? sf.delta : west)) * ease(t, city ? 8.45 : 5.45, 0.9),
                    marginLeft: 'auto',
                    marginRight: 17,
                  }}
                />
                <span style={{width: 80, textAlign: 'right'}}>
                  {city && v > 0 ? '+' : ''}
                  {money(v)}
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
      <div
        style={{
          ...pos(0, 495, 878, 96),
          ...row,
          ...card,
          background: z > 0.5 ? night : '#fff2e9',
          boxShadow: 'none',
          color: z > 0.5 ? 'white' : ink,
          padding: '0 26px',
          gap: 25,
          ...lift(t, 5.4),
        }}
      >
        {z > 0.5 ? (
          <>
            <b style={{...title(52), color: mint}}>{share}%</b>
            <span style={{...text(27)}}>of West growth came from San Francisco and Seattle.</span>
          </>
        ) : (
          <>
            <Bars size={34} />
            <span style={text(30)}>West led Q3 with {money(west)} in sales.</span>
          </>
        )}
      </div>
    </>
  );
}
export function ScenarioMetrics({rate}: {rate: number}) {
  const proj = projectWest(salesSnapshot, rate);
  return (
    <div style={{...bar, width: 878}}>
      <Metric name="West actual" value={money(west)} />
      <Metric name="West scenario" value={dollars(proj.value)} dark />
      <Metric name="Growth YoY" value={proj.growth} />
    </div>
  );
}
export function Slider({rate}: {rate: number}) {
  const x = railX(rate);
  return (
    <div style={{...card, width: 878, height: 144, position: 'relative'}}>
      <div style={{...pos(34, 20, 810), ...bar, ...text(28)}}>
        San Francisco growth <span style={{color: '#cb420c'}}>{rate}%</span>
      </div>
      <div style={{...pos(40, 81, 798, 10), borderRadius: 9, background: '#e7e7ea'}} />
      <div style={{...pos(40, 81, x - 40, 10), background: pop, borderRadius: 9}} />
      <div
        style={{
          ...pos(x - 17, 69, 34, 34),
          borderRadius: 30,
          background: pop,
          border: '5px solid white',
          boxShadow: '0 2px 10px #241d1840',
        }}
      />
      <div style={{...pos(36, 106, 806), ...bar, ...tag, color: muted}}>
        −20% <span style={{...pos(224, 0)}}>0</span>
        <span>+50%</span>
      </div>
    </div>
  );
}
export function Projection({rate}: {rate: number}) {
  const data = projectWest(salesSnapshot, rate);
  const points = (v: readonly number[]) => v.map((k, i) => [64 + i * 374, 169 - (k - 100) * 1.44]);
  const a = points(westSeries.current),
    b = points(data.current);
  return (
    <div style={{...card, width: 878, height: 198, position: 'relative'}}>
      <svg width="878" height="198">
        <path d="M48 57H830M48 108H830M48 160H830" stroke={line} strokeWidth="2" strokeDasharray="4 7" />
        <polygon points={[...a, ...[...b].reverse()].map((p) => p.join(',')).join(' ')} fill="#ffeadf" />
        {[a, b].map((arr, i) => (
          <g key={i}>
            <polyline
              points={arr.map((p) => p.join(',')).join(' ')}
              fill="none"
              stroke={i ? pop : ink}
              strokeDasharray={i ? undefined : '9 7'}
              strokeWidth="5"
            />
            {arr.map(([x, y], j) => (
              <circle key={j} cx={x} cy={y} r="7" fill={i ? pop : ink} />
            ))}
          </g>
        ))}
        {['Jul', 'Aug', 'Sep'].map((m, i) => (
          <text key={m} x={64 + 374 * i} y={185} fill={muted} fontSize={21} textAnchor="middle">
            {m}
          </text>
        ))}
      </svg>
      <div style={{...pos(33, 19), ...row, ...tag, gap: 26}}>
        ┄ Actual <span style={{color: '#c3400d'}}>━ Scenario</span>
      </div>
    </div>
  );
}
export function Save() {
  return (
    <div style={{...bar, width: 878, height: 72, ...text(25)}}>
      <span style={{color: muted}}>All other cities held constant</span>
      <span style={{...center, background: ink, color: 'white', borderRadius: 14, width: 366, height: 70}}>
        ＋ Save for board meeting
      </span>
    </div>
  );
}
function Simulator({t}: {t: number}) {
  const rate = rateAt(t);
  return (
    <>
      {[<ScenarioMetrics rate={rate} />, <Slider rate={rate} />, <Projection rate={rate} />, <Save />].map(
        (el, i) => (
          <div key={i} style={{...pos(0, [0, 139, 300, 515][i]), ...lift(t, 13.65 + 0.09 * i, 38)}}>
            {el}
          </div>
        ),
      )}
    </>
  );
}
function Board({t}: {t: number}) {
  return (
    <div
      style={{
        ...pos(0, 20, 878, 515),
        ...card,
        background: night,
        color: 'white',
        padding: 47,
        ...lift(t, 20.95),
      }}
    >
      <div style={{...tag, color: mint}}>✓ SAVED FOR BOARD MEETING　 /　 THIS SESSION</div>
      <div style={{...text(48), marginTop: 46}}>If San Francisco stays flat</div>
      <div style={{...row, ...title(94), gap: 30, marginTop: 32}}>
        {money(west)} <span style={{color: pop}}>→</span>{' '}
        <span style={{color: mint}}>{money(actual.value)}</span>
      </div>
      <div style={{fontSize: 31, marginTop: 18, letterSpacing: '-.03em'}}>
        West growth falls from {growth} to {actual.growth}.
      </div>
      <div style={{...text(26), marginTop: 46, color: mint}}>Reopen scenario ↗</div>
    </div>
  );
}
export function Heat({t}: {t: number}) {
  const show = glide(t, 4.5, 0.5);
  return (
    <div style={{...pos(0, 0, 878), ...lift(t, 2.35)}}>
      <div style={{...bar, ...text(38), height: 64}}>
        West · growth by city <span style={{...tag, color: muted}}>Q3 / YEAR OVER YEAR</span>
      </div>
      <div style={{...row, ...tag, height: 61, color: muted}}>
        {['CITY', 'OWNER', 'JUL', 'AUG', 'SEP', 'YOY'].map((v, i) => (
          <span
            key={v}
            style={{width: [285, 133, 115, 115, 115, 108][i], textAlign: i < 2 ? 'left' : 'center'}}
          >
            {v}
          </span>
        ))}
      </div>
      {markets.map((m, i) => (
        <div
          key={i}
          style={{
            ...row,
            ...text(27),
            height: 83 - 8 * show,
            borderTop: '2px solid ' + line,
            ...lift(t, 2.43 + i * 0.08),
          }}
        >
          <span style={{width: 285}}>
            {m.label} {i === 3 ? (show > 0.5 ? '−' : '+') : ''}
          </span>
          <span style={{width: 133, color: muted}}>{salesSnapshot.owners[m.label]}</span>
          {m.current.map((v, j) => {
            const pct = (v / m.prior[j] - 1) * 100;
            return (
              <div
                key={j}
                style={{
                  ...center,
                  width: 105,
                  height: 55,
                  margin: '0 5px',
                  borderRadius: 10,
                  fontSize: 23,
                  background: pct > 0 ? 'rgba(0,169,121,' + (0.09 + pct / 85) + ')' : '#ffdbc8',
                  color: pct > 0 ? night : '#942c00',
                }}
              >
                {pct > 0 ? '+' : ''}
                {Math.round(pct)}%
              </div>
            );
          })}
          <span style={{width: 108, textAlign: 'center', color: i === 3 ? '#c93d0a' : green}}>{m.growth}</span>
        </div>
      ))}
      <div
        style={{
          ...pos(0, 443, 878, 139),
          ...card,
          ...row,
          padding: '0 30px',
          background: '#fff0e6',
          boxShadow: 'none',
          opacity: show,
          transform: 'translateY(' + (1 - show) * 32 + 'px)',
        }}
      >
        <div>
          <div style={text(32)}>Portland · $66k</div>
          <div style={{fontSize: 25, color: muted, marginTop: 7}}>Flat year over year</div>
        </div>
        <div
          style={{
            ...center,
            ...text(25),
            marginLeft: 'auto',
            background: ink,
            color: 'white',
            height: 68,
            width: 425,
            borderRadius: 14,
          }}
        >
          {accounts.length} accounts haven’t reordered →
        </div>
      </div>
    </div>
  );
}
export function AccountRows({t, limit = 7}: {t: number; limit?: number}) {
  return (
    <div style={{...card, width: 878, padding: '10px 19px'}}>
      {accounts.slice(0, limit).map((a, i) => {
        const on = i < 5 && t > 11.46 + 0.105 * i;
        return (
          <div
            key={i}
            style={{
              ...row,
              ...text(24),
              borderBottom: i === limit - 1 ? 'none' : '1px solid ' + line,
              height: 53,
              background: on ? '#fff4ee' : 'white',
              ...lift(t, 8.12 + i * 0.05, 17),
            }}
          >
            <div
              style={{
                ...center,
                width: 27,
                height: 27,
                borderRadius: 7,
                margin: '0 17px',
                background: on ? pop : 'white',
                border: on ? 'none' : '2px solid #ccc',
                color: 'white',
                fontSize: 20,
              }}
            >
              {on ? '✓' : ''}
            </div>
            <div style={{width: 302}}>{a.name}</div>
            <div style={{width: 154, color: muted}}>{a.owner}</div>
            <div style={{color: muted}}>{a.last}</div>
            <div style={{marginLeft: 'auto', marginRight: 17}}>${a.amount.toLocaleString('en-US')}</div>
          </div>
        );
      })}
    </div>
  );
}
export function Action() {
  return (
    <div
      style={{
        ...bar,
        width: 878,
        background: night,
        height: 82,
        borderRadius: 17,
        color: mint,
        padding: '0 19px 0 32px',
        ...text(26),
      }}
    >
      ✓　5 selected
      <span style={{...center, background: pop, color: ink, borderRadius: 12, width: 283, height: 59}}>
        Draft follow-ups →
      </span>
    </div>
  );
}
function List({t}: {t: number}) {
  return (
    <div style={lift(t, 8.05)}>
      <div style={{...text(36)}}>Portland · no Q3 reorder</div>
      <div style={{...row, ...tag, color: muted, margin: '21px 34px 12px 80px'}}>
        <span style={{width: 302}}>ACCOUNT</span>
        <span style={{width: 154}}>OWNER</span>LAST ORDER<span style={{marginLeft: 'auto'}}>VALUE</span>
      </div>
      <AccountRows t={t} />
      <div style={{marginTop: 18, ...lift(t, 11.7)}}>
        <Action />
      </div>
    </div>
  );
}
export function Editor({t}: {t: number}) {
  const a = accounts[0];
  const message = followup(a).replace(
    'Would that help?',
    t < 14.5 ? 'Would that help?' : type(t, 14.5, 1.08, 'Would Friday work?'),
  );
  return (
    <div
      style={{
        ...card,
        width: 878,
        height: 317,
        padding: '20px 26px',
        fontSize: 26,
        letterSpacing: '-.024em',
        lineHeight: 1.21,
      }}
    >
      <div
        style={{...bar, ...text(25), paddingBottom: 16, borderBottom: '2px solid ' + line, marginBottom: 16}}
      >
        To　{a.contact} · {a.name}
        <span style={{color: green}}>{t > 15.6 ? 'Edited ✓' : 'Draft 1 / 5'}</span>
      </div>
      <div style={{whiteSpace: 'pre-wrap'}}>
        {message.split('\n\nAri')[0]}
        {t >= 14.5 && t < 15.65 && <span style={{borderRight: '3px solid ' + pop}} />}
        <br />
        <br />
        {a.owner}
      </div>
    </div>
  );
}
export function Approve({approved}: {approved: boolean}) {
  return (
    <div style={{...bar, width: 878, ...text(24), color: muted}}>
      Sample only · no email sent
      <span
        style={{
          ...center,
          background: approved ? night : pop,
          color: approved ? mint : ink,
          width: 300,
          height: 70,
          borderRadius: 15,
          ...text(28),
        }}
      >
        {approved ? '✓ Approved locally' : 'Approve 5 locally'}
      </span>
    </div>
  );
}
function Drafts({t}: {t: number}) {
  return (
    <div style={lift(t, 13.05)}>
      <div style={text(38)}>Review five follow-ups</div>
      <div style={{...bar, margin: '27px 0', ...text(22)}}>
        {accounts.slice(0, 5).map((a, i) => (
          <span
            key={i}
            style={{
              borderRadius: 12,
              padding: '13px 16px',
              background: i ? '#f1f2f3' : ink,
              color: i ? ink : 'white',
            }}
          >
            {a.name}
          </span>
        ))}
      </div>
      <Editor t={t} />
      <div style={{marginTop: 30}}>
        <Approve approved={t >= 16.35} />
      </div>
    </div>
  );
}
export function Panel({t, ops}: {t: number; ops: boolean}) {
  const stages = ops
    ? [
        [2.35, 7.6],
        [8.05, 12.68],
        [13.05, 18.5],
      ]
    : [
        [5, 13.1],
        [13.65, 20.85],
        [20.95, 25],
      ];
  const section = ops && t >= 7.7 ? 2 : !ops && t > 20.93 ? 0 : 1;
  return (
    <div style={{...pos(0, 0, panelW, 790), background: 'white', borderLeft: '2px solid ' + line}}>
      <div
        style={{
          ...pos(0, 0, panelW, 76),
          ...row,
          padding: '0 35px',
          gap: 19,
          borderBottom: '2px solid ' + line,
          ...text(31),
        }}
      >
        {t >= (ops ? 4.5 : 8.3) && (
          <span style={{...center, width: 46, height: 40, borderRadius: 10, background: '#f3f3f2'}}>←</span>
        )}
        <Bars size={31} /> Operations
        <span style={{...tag, color: muted, marginLeft: 'auto'}}>Q3 2026　 ↗　 ×</span>
      </div>
      <div
        style={{...pos(0, 76, panelW, 63), ...row, gap: 46, paddingLeft: 38, borderBottom: '2px solid ' + line}}
      >
        {navigation.map((k, i) => (
          <div
            key={k}
            style={{
              ...center,
              ...text(26),
              height: 63,
              color: i === section ? ink : muted,
              borderBottom: '5px solid ' + (i === section ? pop : 'transparent'),
            }}
          >
            {k}
          </div>
        ))}
      </div>
      {stages.map(([start, end], i) => {
        if (t < start - 0.45 || t >= end + 0.24) return null;
        const exit = glide(t, end - 0.14, 0.36);
        return (
          <div
            key={i}
            style={{
              ...pos(38, 163, 878, 600),
              opacity: 1 - exit,
              transform: 'translateY(' + -26 * exit + 'px) scale(' + (1 - 0.045 * exit) + ')',
            }}
          >
            {t < start ? (
              <div
                style={{
                  opacity: glide(t, start - 0.46, 0.13) * (1 - glide(t, start - 0.1, 0.1)),
                  ...tag,
                  color: muted,
                }}
              >
                Loading sales data…
                {[0, 1, 2].map((j) => (
                  <div
                    key={j}
                    style={{background: '#f1f1f2', height: j === 1 ? 233 : 96, marginTop: 19, borderRadius: 16}}
                  />
                ))}
              </div>
            ) : ops ? (
              [<Heat t={t} />, <List t={t} />, <Drafts t={t} />][i]
            ) : (
              [<Geo t={t} />, <Simulator t={t} />, <Board t={t} />][i]
            )}
          </div>
        );
      })}
    </div>
  );
}

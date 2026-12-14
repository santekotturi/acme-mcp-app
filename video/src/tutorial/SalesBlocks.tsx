import React from 'react';
import {Bars, center, ease, ink, label, pop, pos, row, title} from './Design';
import {markets, money, months, regions, share, topGain, total, westSeries} from './sales';

const green = '#007f63',
  dim = '#62646c',
  border = '2px solid #e8e7e4';
const colors = [pop, '#5459db', '#198f85', '#b5bbc9'];
const card = {
  background: 'white',
  borderRadius: 21,
  border,
  color: ink,
  overflow: 'hidden',
  boxSizing: 'border-box',
} as const;
const text = (size: number) => ({...title(size), letterSpacing: '-.032em'});
export const panelW = 954;
export type Page = 'Regions' | 'Growth' | 'Cities' | 'San Francisco';

export function Ring({time, size = 152}: {time: number; size?: number}) {
  let start = 0;
  return (
    <div style={{...center, width: size, height: size, position: 'relative'}}>
      <svg width={size} height={size} viewBox="0 0 160 160" style={pos(0, 0)}>
        {regions.map(([name, value], i) => {
          const offset = start;
          start += value / total;
          return (
            <circle
              key={name}
              cx="80"
              cy="80"
              r="65"
              fill="none"
              transform="rotate(-90 80 80)"
              stroke={colors[i]}
              strokeWidth={i === 0 ? 27 : 20}
              pathLength={1}
              strokeDasharray={`${(value / total - 0.009) * ease(time, i * 0.085, 0.68)} 1`}
              strokeDashoffset={-offset}
            />
          );
        })}
      </svg>
      <div style={{...title(size * 0.177)}}>{((westSeries.value / total) * 100).toFixed(1)}%</div>
    </div>
  );
}
export function Inline({t}: {t: number}) {
  return (
    <div style={{...card, ...row, padding: '0 36px', gap: 32, height: 212, boxShadow: '0 8px 24px #14141409'}}>
      <Ring time={t} />
      <div>
        <div style={{...text(26), color: dim}}>West · Q3 leader</div>
        <div style={{...title(68), marginTop: 8}}>{money(westSeries.value)}</div>
      </div>
      <div style={{marginLeft: 'auto', display: 'grid', gap: 12}}>
        {regions.map(([name, value], i) => (
          <div key={name} style={{...row, gap: 12, ...text(22)}}>
            <span style={{background: colors[i], width: 13, height: 13, borderRadius: 4}} />
            {name}
            <span style={{marginLeft: 'auto', paddingLeft: 20}}>{money(value)}</span>
          </div>
        ))}
      </div>
      <div
        style={{
          ...row,
          ...text(26),
          padding: '18px 24px',
          borderRadius: 14,
          color: 'white',
          background: ink,
          gap: 16,
          marginLeft: 20,
        }}
      >
        Explore ↗
      </div>
    </div>
  );
}
export function Metric({
  name,
  value,
  sub,
  accent = false,
}: {
  name: string;
  value: string;
  sub: string;
  accent?: boolean;
}) {
  return (
    <div
      style={{
        ...card,
        background: accent ? '#172324' : '#f7f7f6',
        color: accent ? 'white' : ink,
        border: 'none',
        height: '100%',
        padding: '19px 24px',
      }}
    >
      <div style={{...text(23), fontWeight: 500, color: accent ? '#dce6df' : dim}}>{name}</div>
      <div style={{...title(48), margin: '8px 0', color: accent ? '#89f4c2' : ink}}>{value}</div>
      <div style={{fontSize: 21, letterSpacing: '-.025em', color: accent ? '#c5d4cd' : dim}}>{sub}</div>
    </div>
  );
}
export function Trend({time, series = westSeries}: {time: number; series?: typeof westSeries}) {
  const max = Math.max(...series.current, ...series.prior) * 1.08;
  const base = Math.min(...series.current, ...series.prior) * 0.86;
  const y = (v: number) => 196 - (168 * (v - base)) / (max - base);
  const xs = [67, 402, 737];
  const p = ease(time, 0, 1.24);
  return (
    <div style={{...card, width: '100%', height: '100%', padding: '21px 26px'}}>
      <div style={{...row, ...text(27), gap: 22}}>
        Monthly net sales
        {['2025', '2026'].map((name, i) => (
          <span key={name} style={{...row, gap: 10, fontSize: 21, marginLeft: i ? '0' : 'auto', color: dim}}>
            <i style={{width: 28, height: 6, borderRadius: 5, background: i ? pop : '#969fba'}} />
            {name}
          </span>
        ))}
      </div>
      <svg viewBox="0 0 810 237" width="100%" height="245" style={{marginTop: 12, overflow: 'visible'}}>
        {[46, 112, 178].map((v) => (
          <path key={v} d={`M0 ${v}H810`} stroke="#dcdfe4" strokeDasharray="6 7" fill="none" />
        ))}
        {[series.prior, series.current].map((vals, i) => {
          const color = i ? pop : '#969fba';
          const yy = vals.map(y);
          const path = `M67 ${yy[0]} C220 ${yy[0]} 260 ${yy[1]} 402 ${yy[1]} S595 ${yy[2]} 737 ${yy[2]}`;
          return (
            <g key={i}>
              {i === 1 &&
                Array.from({length: 65}, (_, j) => {
                  const f = j / 32,
                    a = Math.min(Math.floor(f), 1),
                    k = f - a;
                  const h = yy[a] + (yy[a + 1] - yy[a]) * k * k * (3 - 2 * k);
                  return (
                    <path
                      key={j}
                      d={`M${67 + 335 * f} ${h}V196`}
                      stroke="#ffd5bd"
                      strokeWidth="4"
                      opacity={f <= 2 * p ? 0.85 : 0}
                    />
                  );
                })}
              <path
                d={path}
                fill="none"
                stroke={color}
                strokeWidth={i ? 7 : 4}
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray={`${p} 1`}
              />
              {vals.map((v, j) => (
                <g key={j} opacity={ease(time, j * 0.22, 0.3)}>
                  <circle cx={xs[j]} cy={yy[j]} r={i ? 9 : 7} fill={color} stroke="white" strokeWidth={3} />
                  {i === 1 && (
                    <text x={xs[j]} y={yy[j] - 18} fill={ink} fontSize="24" fontWeight="600" textAnchor="middle">
                      {money(v)}
                    </text>
                  )}
                </g>
              ))}
            </g>
          );
        })}
        {months.map((name, i) => (
          <text key={name} x={xs[i]} y={230} fontSize="22" textAnchor="middle" fill={dim}>
            {name}
          </text>
        ))}
      </svg>
    </div>
  );
}
export function Mix({time}: {time: number}) {
  return (
    <div style={{...card, height: '100%', padding: '19px 24px'}}>
      <div style={{...row, ...text(24)}}>
        Share of West growth <span style={{marginLeft: 'auto', color: green}}>+{money(westSeries.delta)}</span>
      </div>
      <div style={{...row, marginTop: 16, height: 27, gap: 5, overflow: 'hidden', borderRadius: 7}}>
        {markets
          .filter((m) => m.delta)
          .map((m, i) => (
            <div
              key={m.label}
              style={{
                flex: m.delta,
                background: colors[i],
                height: '100%',
                transformOrigin: 'left',
                transform: 'scaleX(' + ease(time, i * 0.12, 0.6) + ')',
              }}
            />
          ))}
      </div>
    </div>
  );
}
export function Table({time, hover = false}: {time: number; hover?: boolean}) {
  return (
    <div style={{...card, height: '100%', padding: '8px 12px'}}>
      {['City', ...markets.map((m) => m.label)].map((v, i) => {
        const m = markets[i - 1];
        return (
          <div
            key={v}
            style={{
              display: 'grid',
              alignItems: 'center',
              gridTemplateColumns: '2fr 1fr 1fr 1fr 36px',
              height: i ? 63 : 48,
              borderRadius: 10,
              padding: '0 19px',
              background: i === 1 && hover ? '#fff1e7' : 'white',
              ...text(i ? 25 : 20),
              color: i ? ink : dim,
              opacity: ease(time, i * 0.065, 0.3),
              textAlign: 'right',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            <div style={{...row, gap: 14}}>
              {m && <span style={{width: 14, height: 14, background: colors[i - 1], borderRadius: 4}} />}
              {v}
            </div>
            <div>{m ? money(m.value) : 'Sales'}</div>
            <div style={{color: m?.delta ? green : dim}}>{m ? (m.delta ? '+' : '') + money(m.delta) : 'Gain'}</div>
            <div>{m ? m.growth : 'YoY'}</div>
            <div style={{color: '#898a91'}}>{m ? '›' : ''}</div>
          </div>
        );
      })}
    </div>
  );
}
function Ranking({t}: {t: number}) {
  return (
    <div style={{...card, ...row, height: '100%', padding: '20px 38px', gap: 44}}>
      <Ring size={205} time={t} />
      <div style={{flex: 1}}>
        {regions.map(([name, value], i) => (
          <div
            key={name}
            style={{
              display: 'grid',
              gridTemplateColumns: '146px 1fr 100px',
              alignItems: 'center',
              height: 71,
              ...text(26),
            }}
          >
            {name}
            <div style={{height: 20, borderRadius: 6, background: '#efefef'}}>
              <div
                style={{
                  background: colors[i],
                  width: (100 * ease(t, 0.08 * i, 0.75) * value) / westSeries.value + '%',
                  height: '100%',
                  borderRadius: 6,
                }}
              />
            </div>
            <span style={{textAlign: 'right'}}>{money(value)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
export function DashboardBody({page, time, hover = false}: {page: Page; time: number; hover?: boolean}) {
  const market = page === 'San Francisco' ? markets[0] : westSeries;
  const regional = page === 'Regions',
    ops = page === 'Cities';
  const items = regional
    ? [
        ['Q3 net sales', '$' + (total / 1000).toFixed(2) + 'M', 'All regions'],
        ['Top region', 'West', money(westSeries.value) + ' net sales'],
        ['West share', ((westSeries.value / total) * 100).toFixed(1) + '%', 'Of Q3 sales'],
      ]
    : [
        [market.label + ' · Q3', money(market.value), 'Net sales'],
        ['Year over year', '+' + market.growth, 'vs. Q3 2025'],
        ['Net gain', '+' + money(market.delta), 'From ' + money(market.previous)],
      ];
  const note = regional
    ? 'West leads by ' + money(westSeries.value - regions[1][1]) + '.'
    : market === westSeries
      ? 'West added ' + money(market.delta) + ' in Q3.'
      : 'San Francisco drove ' + Math.round((100 * market.delta) / westSeries.delta) + '% of West growth.';
  return (
    <div style={{...pos(34, 161, 886, 605)}}>
      {ops ? (
        <>
          <div style={{...pos(0, 0, 886, 109), ...arrive(time, 0)}}>
            <Mix time={time} />
          </div>
          <div style={{...pos(0, 123, 886, 322), ...arrive(time, 0.1)}}>
            <Table time={time - 0.1} hover={hover} />
          </div>
          <div
            style={{
              ...pos(0, 459, 886, 135),
              ...row,
              gap: 22,
              ...arrive(time, 0.21),
              borderRadius: 19,
              padding: '0 30px',
              background: '#172324',
              color: 'white',
            }}
          >
            <span style={{...title(64), color: '#89f4c2'}}>{share}%</span>
            <div style={{...text(28), lineHeight: 1.2}}>
              San Francisco and Seattle added {money(topGain)}
              <br />
              of the West’s {money(westSeries.delta)} gain.
            </div>
          </div>
        </>
      ) : (
        <>
          <div style={{display: 'grid', gridTemplateColumns: '1.18fr 1fr 1fr', gap: 15, height: 148}}>
            {items.map(([name, value, sub], i) => (
              <div key={i} style={arrive(time, 0.075 * i)}>
                <Metric name={name} value={value} sub={sub} accent={i === 1} />
              </div>
            ))}
          </div>
          <div style={{...pos(0, 166, 886, 346), ...arrive(time, 0.15)}}>
            {regional ? <Ranking t={time - 0.15} /> : <Trend time={time - 0.15} series={market} />}
          </div>
          <div style={{...pos(0, 534, 886, 52), ...row, gap: 14, ...text(25), ...arrive(time, 0.28)}}>
            <span style={{color: green}}>↗</span>
            {note}
          </div>
        </>
      )}
    </div>
  );
}
const arrive = (t: number, at: number) => ({
  opacity: ease(t, at, 0.33),
  transform: `translateY(${32 * (1 - ease(t, at, 0.55))}px)`,
});
export function Panel({
  page,
  t,
  hover = false,
  busy = false,
  back = false,
}: {
  page: Page;
  t: number;
  hover?: boolean;
  busy?: boolean;
  back?: boolean;
}) {
  const city = page === 'San Francisco';
  const tabs =
    city || (page === 'Cities' && hover && t > 5)
      ? ['Regions', 'Growth', 'Cities', 'San Francisco  ×']
      : ['Regions', 'Growth', 'Cities'];
  return (
    <div style={{...pos(0, 0, panelW, 790), background: 'white', color: ink, borderLeft: border}}>
      <div
        style={{
          ...pos(0, 0, panelW, 76),
          ...row,
          gap: 18,
          padding: '0 34px',
          borderBottom: border,
          boxSizing: 'border-box',
          ...text(28),
        }}
      >
        {city && (
          <span style={{background: back ? '#ffe7d2' : '#f2f2ef', borderRadius: 10, padding: '5px 13px'}}>←</span>
        )}
        <Bars size={26} /> Sales {page !== 'Regions' && <span style={{color: dim}}>/ West</span>}
        <span style={{marginLeft: 'auto', color: dim, fontSize: 23}}>Q3 2026</span>
        <span style={{fontSize: 28}}>↗　×</span>
      </div>
      <div style={{...pos(34, 76, 886, 65), ...row, gap: 36, borderBottom: border}}>
        {tabs.map((tab, i) => (
          <div
            key={tab}
            style={{
              ...center,
              ...text(25),
              color: tab.startsWith(page) ? ink : dim,
              height: 62,
              borderBottom: '5px solid ' + (tab.startsWith(page) ? pop : 'transparent'),
            }}
          >
            {tab}
          </div>
        ))}
      </div>
      {busy ? (
        <div style={pos(34, 169, 886, 570)}>
          <div style={{...row, ...label, fontSize: 22, gap: 18, color: dim}}>
            <Bars size={22} /> Loading {page}…
          </div>
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              style={{
                background: 'linear-gradient(100deg,#f0efec 25%,#faf9f7 50%,#f0efec 75%)',
                backgroundSize: '210% 100%',
                backgroundPosition: 100 - 200 * t + '% 0',
                borderRadius: 17,
                ...pos(i === 3 ? 0 : i * 300, i === 3 ? 212 : 48, i === 3 ? 886 : 284, i === 3 ? 290 : 140),
              }}
            />
          ))}
        </div>
      ) : (
        <DashboardBody page={page} time={t} hover={hover} />
      )}
    </div>
  );
}

import React from 'react';
import {Bars, center, ink, label, mono, pop, pos, row, title} from './Design';

const pages = [
  ['Sales', '$1.44M', 'Revenue', 'Region', 'West', 'Northeast', 'South', 'Midwest'],
  ['Refunds', '$28,560', 'Amount', 'Reason', 'Wrong item', 'Damaged', 'Duplicate', 'Other'],
  ['Partial refunds', '$6,212', 'Credit', 'Order', 'ORD-4402', 'ORD-4408', 'ORD-4417', 'ORD-4439'],
  ['Late orders', '143', 'Orders', 'Warehouse', 'Reno', 'Austin', 'Newark', 'Chicago'],
  ['Missing packages', '42', 'Claims', 'Carrier', 'USPS', 'FedEx', 'DHL', 'UPS'],
  ['Sales (legacy)', '$1.39M', 'Revenue', 'Channel', 'Retail', 'Direct', 'Online', 'Wholesale'],
  ['Returns', '387', 'Items', 'Category', 'Apparel', 'Shoes', 'Accessories', 'Home'],
  ['Payouts', '$832k', 'Paid', 'Account', 'North', 'East', 'South', 'West'],
];
const colors = [pop, '#6a66ee', '#219882', '#d87c20', '#ce4764', '#246aca', '#9880e2', '#13a7a2'];
const stroke = '1px solid #dedfe3';
export function Plot({i, w, h, t = 0}: {i: number; w: number; h: number; t?: number}) {
  const color = colors[i % 8];
  if (i % 6 === 1)
    return (
      <div style={{...center, width: w, height: h, gap: w * 0.085}}>
        <div
          style={{
            height: h * 0.93,
            width: h * 0.93,
            ...center,
            borderRadius: '100%',
            background: `conic-gradient(${color} 0 46%, #292d38 46% 75%, #ffc066 75% 92%,#ddd 92%)`,
          }}
        >
          <div style={{width: '56%', height: '56%', borderRadius: '100%', background: 'white'}} />
        </div>
        <div>
          {['West', 'East', 'South'].map((v, j) => (
            <div key={j} style={{...row, fontSize: h * 0.145, gap: 12, marginBottom: 5}}>
              <span style={{width: 14, height: 14, background: [color, ink, '#ffc066'][j]}} />
              {v}
            </div>
          ))}
        </div>
      </div>
    );
  const pts = Array.from(
    {length: 24},
    (_, j) =>
      0.36 +
      (0.28 * j) / 23 +
      0.17 * Math.sin(0.57 * j + i + t * 0.4) +
      0.15 * Math.cos(j * 3.33 + i * 0.74) +
      0.06 * Math.sin(j * 2.62 + t * 0.6),
  );
  const points = pts.map((v, j) => `${(j * w) / 23},${h - v * h}`).join(' ');
  return (
    <svg width={w} height={h}>
      {[0.04, 0.34, 0.64, 0.97].map((y) => (
        <path key={y} d={`M0 ${h * y}h${w}`} stroke="#dee0e4" strokeDasharray="4 5" />
      ))}
      {i % 6 === 4 ? (
        pts
          .slice(0, 5)
          .map((v, j) => (
            <rect
              key={j}
              x={0}
              y={(h * j) / 5}
              height={h * 0.13}
              width={w * (0.91 - j * 0.134)}
              rx={4}
              fill={j < 2 ? color : '#bfc6cf'}
            />
          ))
      ) : i % 6 === 5 ? (
        pts.map((v, j) => (
          <circle
            key={j}
            cx={10 + (j * (w - 20)) / 23}
            cy={h - v * h}
            r={4 + (j % 6)}
            fill={j % 4 ? color : ink}
            opacity=".78"
          />
        ))
      ) : i % 6 === 0 || i % 6 === 3 ? (
        pts.map((v, j) => (
          <g key={j}>
            <rect
              x={(j * w) / 24}
              width={w / 32}
              y={h - v * h}
              height={h * v}
              rx={3}
              fill={i % 6 === 3 || j > 17 ? color : '#303640'}
            />
            {i % 6 === 3 && (
              <rect x={(j * w) / 24} width={w / 32} y={h - v * h * 0.42} height={h * v * 0.42} fill="#252834" />
            )}
          </g>
        ))
      ) : (
        <>
          <polygon points={`0,${h} ${points} ${w},${h}`} fill={color} opacity=".13" />
          <polyline points={points} fill="none" stroke={color} strokeWidth={5} strokeLinejoin="round" />
        </>
      )}
    </svg>
  );
}

// Every page is part of the same imaginary admin. Menu order, navigation,
// active page, chart and table all stay visible as a new window arrives.
export function Dashboard({i, viewCount = pages.length}: {i: number; viewCount?: number}) {
  const [name, amount, field, dimension, ...rows] = pages[i],
    color = colors[i];
  const values = [
    ['$482k', '$376k', '$318k', '$264k'],
    ['$12,010', '$9,120', '$4,000', '$3,430'],
    ['$45', '$32', '$29', '$11'],
    ['57', '38', '29', '19'],
    ['19', '12', '7', '4'],
  ][i] ?? ['45%', '34%', '16%', '5%'];
  return (
    <div
      style={{
        width: 860,
        height: 570,
        background: '#fbfbfc',
        color: ink,
        border: '1px solid #cacbcf',
        borderRadius: 19,
        overflow: 'hidden',
        boxShadow: '0 25px 65px -18px #1611196b,0 4px 7px #12141922',
        letterSpacing: '-.03em',
      }}
    >
      <div style={{...row, height: 45, background: '#edeef1', borderBottom: stroke, padding: '0 19px', gap: 8}}>
        {['#fc6a53', '#ffb32f', '#43c683'].map((c) => (
          <div key={c} style={{width: 11, height: 11, borderRadius: 9, background: c}} />
        ))}
        <div
          style={{
            marginLeft: 104,
            ...center,
            background: 'white',
            borderRadius: 6,
            fontFamily: mono,
            fontSize: 15,
            color: '#62676c',
            width: 440,
            height: 27,
          }}
        >
          admin / {name.toLowerCase()}
        </div>
      </div>
      <div style={{...pos(0, 46, 217, 524), background: '#1b1e26', color: '#eaebef'}}>
        <div style={{...row, gap: 12, padding: '24px 21px', fontSize: 27, fontWeight: 600}}>
          <Bars size={24} />
          Operations
        </div>
        {pages.slice(0, viewCount).map(([v], j) => (
          <div
            key={v}
            style={{
              ...row,
              gap: 10,
              margin: '3px 10px',
              height: 42,
              paddingLeft: 11,
              fontSize: 19,
              letterSpacing: '-.025em',
              fontWeight: j === i ? 600 : 400,
              color: j === i ? 'white' : '#b8bfcb',
              background: j === i ? '#414653' : 'transparent',
              borderRadius: 6,
            }}
          >
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: 3,
                border: '2px solid ' + (j === i ? color : '#868e9a'),
                background: j === i ? color : 'transparent',
              }}
            />
            {v}
          </div>
        ))}
        <div style={{...pos(20, 469), fontSize: 18, color: '#adb4c4'}}>⚙　Settings</div>
      </div>
      <div style={{...pos(242, 65, 590)}}>
        <div style={{...row, justifyContent: 'space-between', ...title(34), letterSpacing: '-.04em'}}>
          {name}
          <div
            style={{
              fontSize: 17,
              letterSpacing: 0,
              border: stroke,
              borderRadius: 8,
              padding: '8px 14px',
              background: 'white',
            }}
          >
            Q3 2026　⌄
          </div>
        </div>
        <div style={{...row, gap: 10, marginTop: 15}}>
          {[
            [field, amount],
            ['vs. Q2', ['+12.4%', '−8.1%', '+3.8%', '+14.3%', '−5.1%'][i] ?? '−4.2%'],
            ['Open tickets', String(6 + 3 * i)],
          ].map(([k, v], j) => (
            <div
              key={j}
              style={{flex: 1, padding: '10px 13px', border: stroke, borderRadius: 9, background: 'white'}}
            >
              <div style={{fontSize: 17, color: '#606573'}}>{k}</div>
              <div style={{...title(29), marginTop: 5, color: j === 1 ? color : ink}}>{v}</div>
            </div>
          ))}
        </div>
        <div
          style={{
            margin: '12px 0',
            border: stroke,
            padding: '9px 16px 6px',
            borderRadius: 10,
            background: 'white',
            fontSize: 17,
            fontWeight: 500,
          }}
        >
          {field} by {i === 1 ? 'region' : i === 4 ? 'carrier' : 'week'}
          <div style={{marginTop: 5}}>
            <Plot i={i} w={552} h={118} />
          </div>
        </div>
        {[
          [dimension, field, 'vs. Q2'],
          ...rows.map((k, j) => [k, values[j], ['+18%', '+4%', '−3%', '+8%'][(i + j) % 4]]),
        ].map(([a, b, c], j) => (
          <div
            key={a}
            style={{
              display: 'grid',
              gridTemplateColumns: '2fr 1fr 1fr',
              fontSize: 17,
              lineHeight: '29px',
              borderBottom: stroke,
              padding: '0 12px',
              fontWeight: j ? 450 : 600,
              background: j ? 'white' : '#e9ebee',
            }}
          >
            <span>{a}</span>
            <span>{b}</span>
            <span>{c}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Artifact({i, s}: {i: number; s: number}) {
  const teams = ['Sales', 'Finance', 'Operations', 'Founders', 'Retail', 'Growth', 'Marketing', 'Strategy'];
  const amounts = ['$1.44M', '$1.52M', '$1.39M', '$1.47M', '$1.36M', '$1.41M', '$1.50M'];
  return (
    <div
      style={{
        width: 468,
        height: 320,
        borderRadius: 16,
        background: '#fff',
        border: stroke,
        color: ink,
        boxShadow: '0 17px 48px -12px #10182b47, 0 2px 5px #18202b1a',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          ...row,
          height: 46,
          gap: 10,
          background: '#f5f4ef',
          borderBottom: stroke,
          padding: '0 19px',
          fontSize: 20,
          letterSpacing: '-.03em',
        }}
      >
        <span
          style={{
            ...center,
            height: 23,
            width: 23,
            borderRadius: 7,
            color: 'white',
            background: colors[i % 8],
            fontSize: 15,
          }}
        >
          {teams[i % 8][0]}
        </span>
        {teams[i % 8]}{' '}
        <span style={{marginLeft: 'auto', ...label, fontSize: 15}}>Artifact {String(i + 1).padStart(2, '0')}</span>
      </div>
      <div style={{margin: '14px 24px 0', fontSize: 24, letterSpacing: '-.028em'}}>
        Q3 sales<div style={{...title(51), marginBottom: 13}}>{amounts[i % 7]}</div>
        <Plot i={i} t={s} w={418} h={136} />
      </div>
    </div>
  );
}

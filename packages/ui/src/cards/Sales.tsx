import type { SalesBlock, SalesExplorer, SalesFocus } from '@acme/core';
import { useState } from 'preact/hooks';
import type { CardHost } from './index.ts';
import './sales.css';

type Page = SalesFocus | number;
type Series = SalesExplorer['snapshot']['westSeries'];
const colors = ['#fa5c27', '#6366db', '#14a494', '#a1aec0'];
const tabs = { regions: 'Regions', growth: 'Growth', cities: 'Cities' };
const dollars = (value: number) => '$' + value + 'k';
const gain = (value: number) => (value > 0 ? '+' : '') + dollars(value);

function Trend({ data, months }: { data: Series; months: string[] }) {
  const y = (v: number) => 122 - (v / Math.max(...data.current, ...data.prior)) * 98;
  const x = (i: number) => 43 + 207 * i;
  return (
    <div class="sx-block">
      <strong>{data.label} · monthly net sales</strong>
      <svg
        viewBox="0 0 500 150"
        role="img"
        aria-label={months
          .map((name, i) => name + ' 2026 ' + dollars(data.current[i]!) + ' vs 2025 ' + dollars(data.prior[i]!))
          .join(', ')}
      >
        {[36, 77, 118].map((h) => (
          <path key={h} d={'M0 ' + h + 'H500'} stroke="currentColor" opacity=".14" strokeDasharray="4 4" />
        ))}
        {[data.prior, data.current].map((values, i) => (
          <g key={i} fill={i ? colors[0] : colors[3]}>
            <polyline
              stroke={i ? colors[0] : colors[3]}
              strokeWidth="4"
              fill="none"
              points={values.map((v, j) => x(j) + ',' + y(v)).join(' ')}
            />
            {values.map((v, j) => (
              <circle key={j} cx={x(j)} cy={y(v)} r="5" />
            ))}
          </g>
        ))}
        {months.map((m, i) => (
          <g key={m} textAnchor="middle" fill="currentColor" fontSize="16">
            <text x={x(i)} y={y(data.current[i]!) - 11}>
              {dollars(data.current[i]!)}
            </text>
            <text x={x(i)} y="143">
              {m}
            </text>
          </g>
        ))}
      </svg>
      <small>
        <i style={{ background: colors[0] }} /> Q3 2026　
        <i style={{ background: colors[3] }} /> Q3 2025
      </small>
    </div>
  );
}

export function Sales({ explorer, host }: { explorer: SalesExplorer; host: CardHost }) {
  const { snapshot, focus, layouts } = explorer;
  const { regions, total, markets, months, westSeries, topGain, share } = snapshot;
  const [history, setHistory] = useState<Page[]>([focus]);
  const [opened, setOpened] = useState<number[]>([]);
  const [expanded, setExpanded] = useState(focus !== 'regions' || layouts.regions.length > 2);
  const [pending, setPending] = useState(false);
  const active = history[history.length - 1]!;
  const series = typeof active === 'number' ? markets[active]! : westSeries;
  const blocks: SalesBlock[] = typeof active === 'number' ? ['metrics', 'trend'] : layouts[active];
  const go = (page: Page) => {
    if (page === active) return;
    if (typeof page === 'number' && !opened.includes(page)) setOpened([...opened, page]);
    setHistory([...history, page]);
  };
  function close(page: number) {
    setOpened(opened.filter((p) => p !== page));
    const kept = history.filter((p) => p !== page).filter((p, i, a) => !i || a[i - 1] !== p);
    setHistory(kept.length ? kept : ['cities']);
  }
  async function toggle() {
    const expand = !host.fullscreen;
    setExpanded(true);
    if (!host.setFullscreen || pending) return;
    setPending(true);
    try {
      await host.setFullscreen(expand);
    } finally {
      setPending(false);
    }
  }
  const ring = (
    <span
      class="sx-ring"
      style={{
        background:
          'conic-gradient(' +
          regions
            .map(([, v], i) => {
              const start = regions.slice(0, i).reduce((n, [, k]) => n + k, 0);
              return colors[i] + ' ' + (100 * start) / total + '% ' + (100 * (start + v)) / total + '%';
            })
            .join(',') +
          ')',
      }}
    >
      <b>{((100 * westSeries.value) / total).toFixed(1)}%</b>
    </span>
  );
  if (!expanded && !host.fullscreen)
    return (
      <section class="card sx">
        <div class="sx-inline">
          {ring}
          <div>
            <small>West · Q3 leader</small>
            <strong>{dollars(westSeries.value)}</strong>
          </div>
          <button onClick={toggle} disabled={pending}>
            Explore ↗
          </button>
        </div>
        <small>Sample data · Q3 2026</small>
      </section>
    );
  const values =
    active === 'regions'
      ? [
          ['Q3 net sales', '$' + (total / 1000).toFixed(2) + 'M'],
          ['Top region', 'West'],
          ['West sales', dollars(westSeries.value)],
        ]
      : [
          [series.label, dollars(series.value)],
          ['Year over year', series.growth],
          ['Net gain', gain(series.delta)],
        ];
  const renderers = {
    metrics: () => (
      <div class="sx-metrics">
        {values.map(([name, value]) => (
          <div key={name}>
            <small>{name}</small>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
    ),
    ranking: () => (
      <div class="sx-block sx-rank">
        {ring}
        <div>
          {regions.map(([name, v], i) => (
            <div key={name}>
              <span>{name}</span>
              <span style={{ width: (100 * v) / westSeries.value + '%', background: colors[i], height: 10, borderRadius: 4 }} />
              <b>{dollars(v)}</b>
            </div>
          ))}
        </div>
        <button onClick={() => go('cities')}>Explore West by city →</button>
      </div>
    ),
    trend: () => <Trend data={series} months={months} />,
    mix: () => (
      <div class="sx-block">
        <b>Share of West growth · {gain(westSeries.delta)}</b>
        <div class="sx-bar">
          {markets.map((m, i) => (
            <span key={m.label} title={m.label + ' ' + gain(m.delta)} style={{ flex: m.delta, background: colors[i] }} />
          ))}
        </div>
      </div>
    ),
    table: () => (
      <div class="sx-block">
        <div class="sx-row">
          <span>City</span>
          <span>Sales</span>
          <span>Gain</span>
          <span>YoY</span>
        </div>
        {markets.map((m, i) => (
          <button key={m.label} class="sx-row" onClick={() => go(i)}>
            <span>
              <i style={{ background: colors[i] }} />
              {m.label}
            </span>
            <span>{dollars(m.value)}</span>
            <b>{gain(m.delta)}</b>
            <span>{m.growth} ›</span>
          </button>
        ))}
      </div>
    ),
    insight: () => (
      <div class="sx-insight">
        <strong>{share}%</strong>{' '}
        {markets
          .slice(0, 2)
          .map((m) => m.label)
          .join(' and ')}{' '}
        added {dollars(topGain)} of the West’s {dollars(westSeries.delta)} gain.
      </div>
    ),
  } satisfies Record<SalesBlock, () => preact.JSX.Element>;
  return (
    <section class="card sx">
      <header>
        {history.length > 1 && <button onClick={() => setHistory(history.slice(0, -1))}>← Back</button>}
        <b>Sales {active !== 'regions' && ' / West'}</b>
        <small>Sample · Q3 2026</small>
        {host.setFullscreen && (
          <button onClick={toggle} disabled={pending}>
            {host.fullscreen ? 'Inline ↙' : 'Expand ↗'}
          </button>
        )}
      </header>
      <nav aria-label="Sales views">
        {(Object.keys(tabs) as SalesFocus[]).map((k) => (
          <button key={k} aria-pressed={active === k} onClick={() => go(k)}>
            {tabs[k]}
          </button>
        ))}
        {opened.map((k) => (
          <span key={k}>
            <button aria-pressed={active === k} onClick={() => go(k)}>
              {markets[k]!.label}
            </button>
            <button aria-label={'Close ' + markets[k]!.label} onClick={() => close(k)}>
              ×
            </button>
          </span>
        ))}
      </nav>
      {blocks.map((k) => (
        <div key={k}>{renderers[k]()}</div>
      ))}
    </section>
  );
}

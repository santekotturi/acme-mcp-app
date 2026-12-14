import type { SalesBlock, SalesExplorer, SalesFocus } from '@acme/core';
import { navigation, projectWest, territories, cityPins, followup } from '@acme/core/display';
import { useLayoutEffect, useState } from 'preact/hooks';
import type { CardHost } from './index.ts';
import './sales.css';

type Page = SalesFocus | number | 'overview' | 'orders' | 'finance' | 'board';
type Series = SalesExplorer['snapshot']['westSeries'];
const colors = ['#fa5c27', '#6366db', '#14a494', '#a1aec0'];

const dollars = (value: number) => '$' + Number(value.toFixed(2)) + 'k';
const gain = (value: number) => (value > 0 ? '+' : '') + dollars(value);

function Trend({ data, months, compare = false }: { data: Series; months: string[]; compare?: boolean }) {
  const y = (v: number) => 122 - (v / Math.max(...data.current, ...data.prior)) * 98;
  const x = (i: number) => 43 + 207 * i;
  return (
    <div class="sx-block">
      <strong>{data.label} · monthly net sales</strong>
      <svg
        viewBox="0 0 500 150"
        role="img"
        aria-label={months
          .map(
            (name, i) =>
              name +
              (compare ? ' scenario ' : ' 2026 ') +
              dollars(data.current[i]!) +
              (compare ? ' vs actual ' : ' vs 2025 ') +
              dollars(data.prior[i]!),
          )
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
        <i style={{ background: colors[0] }} /> {compare ? 'Scenario' : 'Q3 2026'}　
        <i style={{ background: colors[3] }} /> {compare ? 'Actual' : 'Q3 2025'}
      </small>
    </div>
  );
}

type Snapshot = SalesExplorer['snapshot'];
function MapChart({ snapshot, west, onWest }: { snapshot: Snapshot; west: boolean; onWest: () => void }) {
  const [hover, setHover] = useState('');
  return (
    <div class="sx-block sx-map">
      <strong>{west ? 'West · city sales' : 'Net sales by region'}</strong>
      <svg viewBox={west ? '0 0 220 210' : '0 -4 500 286'} role="img" aria-label="Sales territories">
        {territories.map((d, i) => (
          <path
            key={d}
            d={d}
            fill={colors[i]}
            opacity={west ? (i === 0 ? 0.23 : 0.05) : 1}
            stroke="var(--bg)"
            strokeWidth={2}
            onMouseEnter={() => setHover(snapshot.regions[i]![0])}
            onMouseLeave={() => setHover('')}
          />
        ))}
        {west ? (
          snapshot.markets.map((m) => {
            const [x, y] = cityPins[m.label]!;
            return (
              <g key={m.label}>
                <circle cx={x} cy={y} r={Math.sqrt(m.value) / 2} fill={colors[0]} stroke="white" />
                <text x={x + 11} y={y + 3} fill="currentColor" fontSize="9" fontWeight={600}>
                  {m.label} · {dollars(m.value)}
                </text>
              </g>
            );
          })
        ) : (
          <text x={98} y={95} textAnchor="middle" fontSize={22} fontWeight={700}>
            West
          </text>
        )}
      </svg>
      {!west && <button onClick={onWest}>Explore West by city →</button>}
      {hover && !west && (
        <output>
          {hover} · {dollars(snapshot.regions.find((r) => r[0] === hover)![1])}
        </output>
      )}
    </div>
  );
}
export function Sales({ explorer, host, loading = false }: { explorer: SalesExplorer; host: CardHost; loading?: boolean }) {
  const { snapshot, focus, layouts } = explorer;
  const { regions, total, markets, months, westSeries: west, topGain, share, accounts, owners } = snapshot;
  const [history, setHistory] = useState<Page[]>([focus]);
  const compact = focus === 'regions' && layouts.regions.join() === 'metrics,map,ranking';
  const [expanded, setExpanded] = useState(!compact);
  const [pending, setPending] = useState(false);
  const [rate, setRate] = useState(0);
  const [board, setBoard] = useState<number | null>(null);
  const [detail, setDetail] = useState('');
  const [selection, setSelection] = useState<string[]>([]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [approved, setApproved] = useState<Record<string, string>>({});
  const [recipient, setRecipient] = useState('');
  const active = history.at(-1)!;
  const go = (page: Page) => {
    if (active !== page) setHistory((h) => [...h, page]);
  };
  const topFive = () => accounts.slice(0, 5).map((a) => a.name);
  // Keep edits and saved scenarios while the same sample app receives follow-ups.
  useLayoutEffect(() => {
    setHistory((h) => (h.at(-1) === focus ? h : [...h, focus]));
    if (!compact) setExpanded(true);
    if (focus === 'scenario') setRate(0);
    if (focus === 'drafts' || (layouts[focus].includes('editor') && !selection.length)) {
      setSelection(topFive());
      setRecipient('');
    }
  }, [explorer]);
  const selected = accounts.filter((a) => selection.includes(a.name));
  const target = selected.find((a) => a.name === recipient) ?? selected[0];
  const body = (a: Snapshot['accounts'][number]) => drafts[a.name] ?? followup(a);
  const done = selected.length > 0 && selected.every((a) => approved[a.name] === body(a));
  const series = typeof active === 'number' ? markets[active]! : west;
  const projected = projectWest(snapshot, rate);
  const saved = board === null ? null : projectWest(snapshot, board);
  const company = '$' + (total / 1000).toFixed(2) + 'M';
  async function toggle() {
    setExpanded(true);
    if (!host.setFullscreen || pending) return;
    setPending(true);
    try {
      await host.setFullscreen(!host.fullscreen);
    } finally {
      setPending(false);
    }
  }
  if (!expanded && !host.fullscreen && !loading)
    return (
      <section class="card sx">
        <div class="sx-inline">
          <div>
            <small>Q3 net sales</small>
            <strong>{company}</strong>
          </div>
          <svg width="110" height="48" viewBox="0 0 110 48" role="img" aria-label="West monthly sales">
            <polyline
              points={west.current.map((v, i) => [4 + i * 51, 46 - (v - 120) * 0.5].join(',')).join(' ')}
              stroke={colors[0]}
              fill="none"
              strokeWidth="4"
            />
          </svg>
          <div>
            <small>West leads · {dollars(west.value)}</small>
            <strong>+{west.growth} YoY</strong>
          </div>
          <button onClick={toggle}>Explore ↗</button>
        </div>
        <small>Sample data · Q3 2026</small>
      </section>
    );
  const values =
    active === 'regions'
      ? [
          ['Q3 net sales', company],
          ['West sales', dollars(west.value)],
          ['West growth', '+' + west.growth],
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
    map: () => <MapChart snapshot={snapshot} west={active === 'cities'} onWest={() => go('cities')} />,
    ranking: () => (
      <div class="sx-block sx-rank">
        <div>
          {regions.map(([name, v], i) => (
            <div key={name}>
              <span>{name}</span>
              <span style={{ width: (100 * v) / west.value + '%', background: colors[i], height: 10, borderRadius: 4 }} />
              <b>{dollars(v)}</b>
            </div>
          ))}
        </div>
        <button onClick={() => go('growth')}>How much did the West grow YoY?</button>
      </div>
    ),
    trend: () => <Trend data={series} months={months} />,
    mix: () => (
      <div class="sx-block">
        <b>Share of West growth · {gain(west.delta)}</b>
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
        <strong>{share}%</strong>San Francisco and Seattle added {dollars(topGain)} of the West’s {dollars(west.delta)}{' '}
        gain.
      </div>
    ),
    simulator: () => (
      <div class="sx-stack">
        <strong>What if San Francisco growth changes?</strong>
        <div class="sx-metrics">
          <div>
            <small>West actual</small>
            <strong>{dollars(west.value)}</strong>
            {west.growth} YoY
          </div>
          <div aria-live="polite">
            <small>Scenario</small>
            <strong>{dollars(projected.value)}</strong>
            {projected.growth} YoY
          </div>
          <div>
            <small>Difference</small>
            <strong>
              {projected.delta < 0 ? '−' : '+'}
              {dollars(Math.abs(projected.delta))}
            </strong>
          </div>
        </div>
        <label class="sx-block">
          San Francisco growth · <b>{rate}% YoY</b>
          <input
            type="range"
            min="-20"
            max="50"
            step="1"
            value={rate}
            onInput={(e) => setRate(e.currentTarget.valueAsNumber)}
          />
          <small>−20%　 ·　 All other cities held constant　 ·　 +50%</small>
        </label>
        <Trend data={{ ...projected, prior: west.current }} months={months} compare />
        <div class="sx-actions">
          <button onClick={() => setRate(0)}>Set growth to zero</button>
          <button
            class="sx-primary"
            onClick={() => {
              setBoard(rate);
              go('board');
            }}
          >
            Save for board meeting
          </button>
        </div>
      </div>
    ),
    heatmap: () => (
      <div class="sx-stack">
        <b>West · growth by city</b>
        <div class="sx-row sx-months">
          <span>City</span>
          <span>Owner</span>
          <span class="sx-heat">
            {months.map((m) => (
              <b key={m}>{m}</b>
            ))}
          </span>
          <span>YoY</span>
        </div>
        {markets.map((m) => (
          <div key={m.label}>
            <button
              class="sx-row sx-months"
              aria-expanded={detail === m.label}
              onClick={() => setDetail(detail === m.label ? '' : m.label)}
            >
              <span>
                {m.label} {detail === m.label ? '−' : '+'}
              </span>
              <span>{owners[m.label]}</span>
              <span class="sx-heat">
                {m.current.map((v, i) => {
                  const pct = (v / m.prior[i]! - 1) * 100;
                  return (
                    <i
                      key={i}
                      title={months[i] + ' ' + pct.toFixed(1) + '%'}
                      style={{
                        background:
                          'rgba(' +
                          (pct > 0 ? '0,170,125,' : '255,107,43,') +
                          Math.min(0.44, 0.15 + Math.abs(pct) / 140) +
                          ')',
                      }}
                    >
                      {pct > 0 ? '+' : ''}
                      {Math.round(pct)}%
                    </i>
                  );
                })}
              </span>
              <strong>{m.growth}</strong>
            </button>
            {detail === m.label && (
              <div class="sx-stack">
                {m.label === 'Portland' && (
                  <button class="sx-primary" onClick={() => go('accounts')}>
                    {accounts.length} accounts haven’t reordered →
                  </button>
                )}
                <Trend data={m} months={months} />
              </div>
            )}
          </div>
        ))}
        <small>Monthly change vs. last year · green up, orange flat or down. Select a city to inspect it.</small>
      </div>
    ),
    customers: () => (
      <div class="sx-stack">
        <div class="sx-actions">
          <b>Portland · no Q3 reorder</b>
          <button onClick={() => setSelection(topFive())}>Select top five</button>
        </div>
        <div class="sx-row">
          <span>Account</span>
          <span>Owner</span>
          <span>Last order</span>
          <span>Value</span>
        </div>
        {accounts.map((a) => (
          <label key={a.name} class="sx-row">
            <span>
              <input
                type="checkbox"
                checked={selection.includes(a.name)}
                onChange={(e) =>
                  setSelection(e.currentTarget.checked ? [...selection, a.name] : selection.filter((n) => n !== a.name))
                }
              />{' '}
              {a.name}
            </span>
            <span>{a.owner}</span>
            <span>{a.last}</span>
            <b>${a.amount.toLocaleString('en-US')}</b>
          </label>
        ))}
        {selected.length > 0 && (
          <div class="sx-actions sx-insight">
            <b>{selected.length} selected</b>
            <button
              class="sx-primary"
              onClick={() => {
                setRecipient('');
                go('drafts');
              }}
            >
              Draft follow-ups →
            </button>
          </div>
        )}
      </div>
    ),
    editor: () =>
      !target ? (
        <button onClick={() => go('accounts')}>Choose accounts</button>
      ) : (
        <div class="sx-stack">
          <b>Review follow-ups · {selected.length} drafts</b>
          <div class="sx-actions">
            {selected.map((a) => (
              <button key={a.name} aria-pressed={a === target} onClick={() => setRecipient(a.name)}>
                {a.name} {approved[a.name] === body(a) ? '✓' : ''}
              </button>
            ))}
          </div>
          <label>
            To {target.contact} · {target.name}
            <textarea
              rows={7}
              value={body(target)}
              onInput={(e) => setDrafts({ ...drafts, [target.name]: e.currentTarget.value })}
            />
          </label>
          <div class="sx-actions">
            <small>Sample only · no email sent</small>
            <button
              class="sx-primary"
              disabled={done || selected.some((a) => !body(a).trim())}
              onClick={() => setApproved({ ...approved, ...Object.fromEntries(selected.map((a) => [a.name, body(a)])) })}
            >
              {done ? '✓ Approved locally' : 'Approve ' + selected.length + ' locally'}
            </button>
          </div>
        </div>
      ),
  } satisfies Record<SalesBlock, () => preact.JSX.Element>;
  const boardCard = saved && (
    <div class="sx-board sx-stack">
      <b>✓ Saved for board meeting · this session</b>
      <strong>San Francisco at {board}% growth</strong>
      <span>
        {dollars(west.value)} → {dollars(saved.value)}
      </span>
      West growth would change from {west.growth} to {saved.growth} YoY.
      <button
        onClick={() => {
          setRate(board!);
          go('scenario');
        }}
      >
        Reopen scenario
      </button>
    </div>
  );
  const sections = {
    Overview: 'overview',
    Sales: 'regions',
    Customers: 'accounts',
    Orders: 'orders',
    Finance: 'finance',
  } as const;
  const tab =
    active === 'overview' || active === 'board'
      ? 'Overview'
      : active === 'accounts' || active === 'drafts'
        ? 'Customers'
        : active === 'orders'
          ? 'Orders'
          : active === 'finance'
            ? 'Finance'
            : 'Sales';
  function content() {
    if (active === 'board') return boardCard;
    if (active === 'overview')
      return (
        <>
          {boardCard}
          <b>Q3 sales · {company}</b>
          {renderers.ranking()}
          <button onClick={() => go('attention')}>Which cities need attention?</button>
        </>
      );
    if (active === 'orders')
      return (
        <div class="sx-block">
          <b>Last orders · Portland accounts without Q3 reorders</b>
          {[...accounts]
            .sort((a, b) => b.amount - a.amount)
            .map((a) => (
              <div class="sx-actions" key={a.name}>
                {a.name} · {a.product}{' '}
                <b>
                  {a.last} · ${a.amount.toLocaleString('en-US')}
                </b>
              </div>
            ))}
        </div>
      );
    if (active === 'finance')
      return (
        <>
          <b>West · year-over-year net sales</b>
          <Trend data={west} months={months} />
          {renderers.table()}
        </>
      );
    const blocks: SalesBlock[] = typeof active === 'number' ? ['metrics', 'trend'] : layouts[active];
    const defaultRegions = active === 'regions' && blocks.join() === 'metrics,map,ranking';
    return (
      <>
        <div class={defaultRegions ? 'sx-stack sx-enter sx-regions' : 'sx-stack sx-enter'}>
          {blocks.map((k) => (
            <div key={k} data-block={k}>
              {renderers[k]()}
            </div>
          ))}
        </div>
        <div class="sx-actions">
          {active === 'regions' && <button onClick={() => go('attention')}>Which cities need attention?</button>}
          {active === 'growth' && <button onClick={() => go('cities')}>What drove West growth?</button>}
          {(active === 'cities' || typeof active === 'number' || active === 'growth') && (
            <button
              onClick={() => {
                setRate(0);
                go('scenario');
              }}
            >
              What if San Francisco stops growing?
            </button>
          )}
        </div>
      </>
    );
  }
  return (
    <section class="card sx">
      <header>
        {history.length > 1 && <button onClick={() => setHistory(history.slice(0, -1))}>← Back</button>}
        <b>Operations</b>
        <small>Sample · Q3 2026</small>
        {host.setFullscreen && (
          <button onClick={toggle} disabled={pending}>
            {host.fullscreen ? 'Inline ↙' : 'Expand ↗'}
          </button>
        )}
      </header>
      <nav aria-label="Operations">
        {navigation.map((k) => (
          <button key={k} aria-pressed={tab === k} onClick={() => go(sections[k])}>
            {k}
          </button>
        ))}
      </nav>
      {loading ? (
        <div class="sx-loading" role="status">
          Loading report…
        </div>
      ) : (
        <div key={active} class="sx-stack sx-enter">
          {content()}
        </div>
      )}
    </section>
  );
}

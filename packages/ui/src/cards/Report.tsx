import { displayValue } from '@acme/core/display';
import { useState } from 'preact/hooks';
import type { AcmeView } from '../view.ts';
import type { CardProps } from './index.ts';

type View = Extract<AcmeView, { kind: 'report' }>;

export function ReportCard({ view }: CardProps<View>) {
  const { title, unit, rows } = view.data;
  const [open, select] = useState<number | null>(null);
  const [compare, toggle] = useState(false);
  const [all, expand] = useState(false);
  const max = Math.max(1, ...rows.map((r) => Math.abs(r.value)));
  const format = (value: number) => displayValue(value, unit);
  return (
    <section class="card">
      <header class="card-head">
        <span class="logo">{view.company[0]}</span>
        <h1>{title}</h1>
        <span class="live">{view.sample ? 'Sample data' : view.company}</span>
      </header>
      {!rows.length && <div class="empty">No results for these filters.</div>}
      {rows.some((r) => r.previous !== undefined) && (
        <div class="compare">
          <button class="ghost" aria-pressed={compare} onClick={() => toggle(!compare)}>
            {compare ? 'Hide comparison' : 'Compare with previous period'}
          </button>
        </div>
      )}
      {(all ? rows : rows.slice(0, 8)).map((r, i) => {
        const canOpen = !!r.details?.length;
        const selected = open === i;
        const line = (
          <>
            <span>
              {r.label}
              {canOpen && (selected ? '  ▴' : '  ▾')}
            </span>
            <strong>{format(r.value)}</strong>
            <span class="track">
              <i style={{ width: (Math.abs(r.value) / max) * 100 + '%', background: r.value < 0 ? 'var(--red)' : 'var(--accent)' }} />
            </span>
            {compare && r.previous !== undefined && (
              <small>
                Previously {format(r.previous)}
                {r.previous > 0 && ' · ' + ((r.value / r.previous - 1) * 100).toFixed(1) + '% change'}
              </small>
            )}
          </>
        );
        return (
          <div class="metric" key={i}>
            {canOpen ? (
              <button class="measure" aria-expanded={selected} onClick={() => select(selected ? null : i)}>
                {line}
              </button>
            ) : (
              <div class="measure">{line}</div>
            )}
            {selected &&
              r.details?.map((d, j) => (
                <div class="detail" key={j}>
                  <span>{d.label}</span>
                  <b>{format(d.value)}</b>
                </div>
              ))}
          </div>
        );
      })}
      {rows.length > 8 && (
        <button class="more" onClick={() => expand(!all)}>
          {all ? 'Show fewer' : 'Show all ' + rows.length}
        </button>
      )}
    </section>
  );
}

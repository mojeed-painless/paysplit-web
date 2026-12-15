import { SkeletonRows } from '../../../components/ui/Skeleton.jsx';
import './AllocationSummary.css';

export default function AllocationSummary({
  summary,
  loading = false,
  error = '',
  onRetry,
}) {
  const percentLabel = summary?.percent == null
    ? '—'
    : `${Number(summary.percent.toFixed(2))}%`;
  const barSegments = summary?.segments?.length
    ? summary.segments
    : summary?.percent == null
      ? []
      : [
          { label: 'Allocated', pct: summary.percent, bar: '#33a5f7', dot: '#33a5f7' },
          { label: null, pct: 100 - summary.percent, bar: '#d9dce1', dot: '#d9dce1' },
        ];
  const legend = [
    ...(barSegments.filter((segment) => segment.label)),
    { label: 'Spend Balance', dot: '#d9dce1' },
  ];

  return (
    <section className="allocation" aria-label="Salary allocation overview">
      {error && (
        <p className="allocation__error" role="alert">
          {error}{' '}
          <button type="button" className="breadcrumb__link" onClick={onRetry}>Retry</button>
        </p>
      )}
      <div className="allocation__top">
        <div className="allocation__baseline">
          <p className="allocation__label">Monthly Salary Baseline</p>
          <p className="allocation__baseline-value">
            {loading && !summary ? <SkeletonRows rows={1} columns={1} /> : summary?.baseline ?? '—'}
          </p>
        </div>
        <dl className="allocation__totals">
          <div className="allocation__total">
            <dt className="allocation__label">Total Allocated</dt>
            <dd className="allocation__total-value">{summary?.allocated ?? '—'}</dd>
          </div>
          <div className="allocation__total">
            <dt className="allocation__label">Spend Account Remainder</dt>
            <dd className="allocation__total-value allocation__total-value--positive">
              {summary?.remainder ?? '—'}
            </dd>
          </div>
        </dl>
      </div>

      <div className="allocation__progress-row">
        <p className="allocation__progress-label">
          Allocation Progress:<strong>{percentLabel} of Salary</strong>
        </p>
        <p className="allocation__unallocated">
          {summary?.remainder ?? '—'} unallocated
        </p>
      </div>

      <div
        className="allocation__bar"
        role="img"
        aria-label={`${percentLabel} of salary allocated`}
      >
        {barSegments.map((segment, index) => (
          <span
            key={`${segment.label ?? 'segment'}-${index}`}
            className={`allocation__segment${segment.hatch ? ' allocation__segment--hatch' : ''}`}
            style={{ width: `${segment.pct}%`, background: segment.bar }}
          />
        ))}
      </div>

      <ul className="allocation__legend">
        {legend.map((item) => (
          <li key={item.label} className="allocation__legend-item">
            <span
              className="allocation__dot"
              style={{ background: item.dot }}
              aria-hidden="true"
            />
            {item.label}
          </li>
        ))}
      </ul>
    </section>
  );
}

import { ALLOCATION_SEGMENTS, SALARY } from '../data.js';
import './AllocationSummary.css';

export default function AllocationSummary() {
  const legend = [...ALLOCATION_SEGMENTS.filter((s) => s.label), { label: 'Spend Balance', dot: '#d9dce1' }];
  return (
    <section className="allocation" aria-label="Salary allocation overview">
      <div className="allocation__top">
        <div className="allocation__baseline">
          <p className="allocation__label">Monthly Salary Baseline</p>
          <p className="allocation__baseline-value">{SALARY.baseline}</p>
        </div>
        <dl className="allocation__totals">
          <div className="allocation__total">
            <dt className="allocation__label">Total Allocated</dt>
            <dd className="allocation__total-value">{SALARY.allocated}</dd>
          </div>
          <div className="allocation__total">
            <dt className="allocation__label">Spend Account Remainder</dt>
            <dd className="allocation__total-value allocation__total-value--positive">{SALARY.remainder}</dd>
          </div>
        </dl>
      </div>

      <div className="allocation__progress-row">
        <p className="allocation__progress-label">Allocation Progress:<strong>{SALARY.percent} of Salary</strong></p>
        <p className="allocation__unallocated">{SALARY.remainder} unallocated</p>
      </div>

      <div className="allocation__bar" role="img" aria-label={`${SALARY.percent} of salary allocated`}>
        {ALLOCATION_SEGMENTS.map((s, i) => (
          <span
            key={i}
            className={`allocation__segment${s.hatch ? ' allocation__segment--hatch' : ''}`}
            style={{ width: `${s.pct}%`, background: s.bar }}
          />
        ))}
      </div>

      <ul className="allocation__legend">
        {legend.map((l) => (
          <li key={l.label} className="allocation__legend-item">
            <span className="allocation__dot" style={{ background: l.dot }} aria-hidden="true" />
            {l.label}
          </li>
        ))}
      </ul>
    </section>
  );
}

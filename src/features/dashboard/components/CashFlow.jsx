import { ChevronDown } from 'lucide-react';
import { formatNaira } from '../../../utils/money.js';
import './CashFlow.css';

const AXIS_FACTORS = [1, 2 / 3, 1 / 3, 0, -1 / 3, -2 / 3, -1];
const axisFormatter = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  notation: 'compact',
  maximumFractionDigits: 0,
});

function formatChartLabel(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);

  return new Intl.DateTimeFormat('en-NG', { day: '2-digit', month: 'short' }).format(date);
}

export default function CashFlow({
  total,
  deltaLabel,
  series = [],
  empty,
  loading,
  unavailable,
}) {
  const maxAmount = Math.max(
    0,
    ...series.flatMap((point) => [
      Math.abs(point.walletsKobo),
      Math.abs(point.beneficiariesKobo),
      Math.abs(point.unallocatedKobo),
    ])
  );
  const axisLabels = AXIS_FACTORS.map((factor) =>
    axisFormatter.format((maxAmount / 100) * factor)
  );
  const activeIndex = Math.floor(series.length / 2);
  const activePoint = series[activeIndex];
  const rangeLabel = series.length > 1
    ? `${formatChartLabel(series[0].label)} - ${formatChartLabel(series[series.length - 1].label)}`
    : 'Date range';

  const barHeight = (amount) =>
    `${maxAmount ? (Math.abs(amount) / maxAmount) * 41.4 : 0}%`;

  return (
    <section className="cashflow" aria-labelledby="cashflow-title">
      <header className="cashflow__head">
        <div>
          <h2 id="cashflow-title" className="cashflow__title">Salary Allocation &amp; Split Cash Flow</h2>
          <p className="cashflow__total">
            <span className="cashflow__amount">{total}</span>
            {deltaLabel && <span className="cashflow__delta">{deltaLabel}</span>}
          </p>
        </div>
        <div className="cashflow__controls">
          <ul className="cashflow__legend">
            <li className="cashflow__legend-item cashflow__legend-item--wallets">Wallets</li>
            <li className="cashflow__legend-item cashflow__legend-item--bene">Beneficiaries</li>
            <li className="cashflow__legend-item cashflow__legend-item--unallocated">Unallocated</li>
          </ul>
          <button type="button" className="cashflow__range">
            {rangeLabel} <ChevronDown size={16} strokeWidth={1.75} />
          </button>
        </div>
      </header>

      <div className="cashflow__chart">
        <ul className="cashflow__y" aria-hidden="true">
          {axisLabels.map((l, i) => (
            <li key={`${l}-${i}`}>{l}</li>
          ))}
        </ul>

        <div className="cashflow__plot" role="img" aria-label="Monthly wallet and beneficiary cash flow">
          <span className="cashflow__zero" />
          {!empty && activePoint && (
            <span
              className="cashflow__cursor"
              style={{ left: `${((activeIndex + 0.5) / series.length) * 100}%` }}
            />
          )}
          <ol
            className="cashflow__cols"
            style={{ gridTemplateColumns: `repeat(${series.length || 1}, minmax(0, 1fr))` }}
          >
            {series.map((point, i) => {
              const active = i === activeIndex;
              return (
                <li key={point.id} className="cashflow__col">
                  {!empty && point.walletsKobo !== 0 && (
                    <span
                      className={`cashflow__bar cashflow__bar--pos cashflow__bar--wallets${active ? ' cashflow__bar--active' : ''}`}
                      style={{ height: barHeight(point.walletsKobo) }}
                    />
                  )}
                  {!empty && point.beneficiariesKobo !== 0 && (
                    <span
                      className={`cashflow__bar cashflow__bar--neg cashflow__bar--bene${active ? ' cashflow__bar--active' : ''}`}
                      style={{ height: barHeight(point.beneficiariesKobo) }}
                    />
                  )}
                  {!empty && point.unallocatedKobo !== 0 && (
                    <span
                      className={`cashflow__bar cashflow__bar--pos cashflow__bar--unallocated${active ? ' cashflow__bar--active' : ''}`}
                      style={{ height: barHeight(point.unallocatedKobo) }}
                    />
                  )}
                  <span className="cashflow__x">{formatChartLabel(point.label)}</span>
                </li>
              );
            })}
          </ol>

          {!empty && activePoint && (
            <div
              className="cashflow__tooltip"
              role="status"
              style={{ left: `${((activeIndex + 0.5) / series.length) * 100}%` }}
            >
              <p className="cashflow__tooltip-date">{formatChartLabel(activePoint.label)}</p>
              <p className="cashflow__tooltip-row">
                <span className="cashflow__dot cashflow__dot--blue" />
                <span>Wallets</span>
                <strong>{formatNaira(activePoint.walletsKobo)}</strong>
              </p>
              <p className="cashflow__tooltip-row">
                <span className="cashflow__dot cashflow__dot--black" />
                <span>Beneficiaries</span>
                <strong>{formatNaira(activePoint.beneficiariesKobo)}</strong>
              </p>
              <p className="cashflow__tooltip-row">
                <span className="cashflow__dot cashflow__dot--unallocated" />
                <span>Unallocated</span>
                <strong>{formatNaira(activePoint.unallocatedKobo)}</strong>
              </p>
            </div>
          )}
          {empty && (
            <p className="cashflow__empty">
              {loading
                ? 'Loading cash flow…'
                : unavailable
                  ? 'Cash flow data could not be loaded'
                  : 'No cash flow data available'}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import './CashFlow.css';

const RANGE_OPTIONS = [
  { days: 7, label: 'Last 7 days' },
  { days: 30, label: 'Last 30 days' },
  { days: 90, label: 'Last 90 days' },
];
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

  return new Intl.DateTimeFormat('en-NG', {
    day: '2-digit',
    month: 'short',
    timeZone: 'UTC',
  }).format(date);
}

export default function CashFlow({
  total,
  deltaLabel,
  series = [],
  empty,
  rangeLabel: selectedRangeLabel,
  rangeDays,
  onRangeChange,
}) {
  const [rangeMenuOpen, setRangeMenuOpen] = useState(false);
  const maxAmount = Math.max(
    0,
    ...series.flatMap((point) => [
      Math.abs(point.walletsKobo),
      Math.abs(point.beneficiariesKobo),
    ])
  );
  const hasChartData = !empty && maxAmount > 0;
  const labels = hasChartData ? series.map((point) => formatChartLabel(point.label || point.id)) : [];
  const axisLabels = hasChartData
    ? AXIS_FACTORS.map((factor) => axisFormatter.format((maxAmount / 100) * factor))
    : [];
  const displayRangeLabel = hasChartData && series.length > 1
    ? `${formatChartLabel(series[0].label)} - ${formatChartLabel(series[series.length - 1].label)}`
    : selectedRangeLabel;
  const barHeight = (amount) => `${(Math.abs(amount) / maxAmount) * 41.4}%`;

  return (
    <section className="cashflow" aria-labelledby="cashflow-title">
      <header className="cashflow__head">
        <div>
          <h2 id="cashflow-title" className="cashflow__title">Salary Allocation &amp; Split Cash Flow</h2>
          <p className="cashflow__total">
            <span className="cashflow__amount">{total}</span>
            {deltaLabel && (
              <>
                <span className="cashflow__delta">{deltaLabel}</span>
                <span className="cashflow__sub">from last month</span>
              </>
            )}
          </p>
        </div>
        <div className="cashflow__controls">
          <ul className="cashflow__legend">
            <li className="cashflow__legend-item cashflow__legend-item--wallets">Wallets</li>
            <li className="cashflow__legend-item cashflow__legend-item--bene">Beneficiaries</li>
          </ul>
          <div className="cashflow__range-wrap">
            <button
              type="button"
              className="cashflow__range"
              aria-label="Select cash flow date range"
              aria-expanded={rangeMenuOpen}
              onClick={() => setRangeMenuOpen((open) => !open)}
            >
              {displayRangeLabel} <ChevronDown size={16} strokeWidth={1.75} />
            </button>
            {rangeMenuOpen && (
              <div className="cashflow__range-menu" role="menu" aria-label="Cash flow date range">
                {RANGE_OPTIONS.map((option) => (
                  <button
                    key={option.days}
                    type="button"
                    role="menuitemradio"
                    aria-checked={rangeDays === option.days}
                    className={rangeDays === option.days ? 'cashflow__range-option cashflow__range-option--active' : 'cashflow__range-option'}
                    onClick={() => {
                      onRangeChange(option.days);
                      setRangeMenuOpen(false);
                    }}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="cashflow__chart">
        <ul className="cashflow__y" aria-hidden="true">
          {axisLabels.map((l, i) => (
            <li key={`${l}-${i}`}>{l}</li>
          ))}
        </ul>

        <div
          className="cashflow__plot"
          role="img"
          aria-label="Wallet and beneficiary cash flow for the selected date range"
          style={{
            '--cashflow-min-width': hasChartData
              ? `${Math.max(labels.length, 7) * 44}px`
              : '0px',
          }}
        >
          {hasChartData ? (
            <>
              <span className="cashflow__zero" />
              <ol
                className="cashflow__cols"
                style={{ gridTemplateColumns: `repeat(${labels.length}, minmax(0, 1fr))` }}
              >
                {labels.map((label, i) => {
                  const point = series[i];
                  return (
                    <li key={point?.id ?? label} className="cashflow__col">
                      {point && point.walletsKobo !== 0 && (
                        <span
                          className="cashflow__bar cashflow__bar--pos"
                          style={{ height: barHeight(point.walletsKobo) }}
                        />
                      )}
                      {point && point.beneficiariesKobo !== 0 && (
                        <span
                          className="cashflow__bar cashflow__bar--neg"
                          style={{ height: barHeight(point.beneficiariesKobo) }}
                        />
                      )}
                      <span className="cashflow__x">{label}</span>
                    </li>
                  );
                })}
              </ol>
            </>
          ) : (
            <p className="cashflow__empty" role="status">No cash flow data for this period.</p>
          )}
        </div>
      </div>
    </section>
  );
}

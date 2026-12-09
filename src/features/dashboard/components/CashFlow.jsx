import { ChevronDown } from 'lucide-react';
import { CHART_BARS, MONTHS, Y_LABELS } from '../data.js';
import './CashFlow.css';

const RANGE = 76; /* chart units shown above and below zero */

export default function CashFlow({ total, empty, tooltip }) {
  return (
    <section className="cashflow" aria-labelledby="cashflow-title">
      <header className="cashflow__head">
        <div>
          <h2 id="cashflow-title" className="cashflow__title">Salary Allocation &amp; Split Cash Flow</h2>
          <p className="cashflow__total">
            <span className="cashflow__amount">{total}</span>
            <span className="cashflow__delta">+18%</span>
            <span className="cashflow__sub">from last month</span>
          </p>
        </div>
        <div className="cashflow__controls">
          <ul className="cashflow__legend">
            <li className="cashflow__legend-item cashflow__legend-item--wallets">Wallets</li>
            <li className="cashflow__legend-item cashflow__legend-item--bene">Beneficiaries</li>
          </ul>
          <button type="button" className="cashflow__range">
            Dec 01 - Dec 09 <ChevronDown size={16} strokeWidth={1.75} />
          </button>
        </div>
      </header>

      <div className="cashflow__chart">
        <ul className="cashflow__y" aria-hidden="true">
          {Y_LABELS.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>

        <div className="cashflow__plot" role="img" aria-label="Monthly wallet and beneficiary cash flow">
          <span className="cashflow__zero" />
          {!empty && <span className="cashflow__cursor" />}
          <ol className="cashflow__cols">
            {MONTHS.map((m, i) => {
              const [pos, neg] = CHART_BARS[i];
              const active = i === 4;
              return (
                <li key={m} className="cashflow__col">
                  {!empty && pos > 0 && (
                    <span
                      className={`cashflow__bar cashflow__bar--pos ${active ? 'cashflow__bar--active' : ''}`}
                      style={{ height: `${(pos / RANGE) * 41.4}%` }}
                    />
                  )}
                  {!empty && neg < 0 && (
                    <span
                      className={`cashflow__bar cashflow__bar--neg ${active ? 'cashflow__bar--active' : ''}`}
                      style={{ height: `${(Math.abs(neg) / RANGE) * 41.4}%` }}
                    />
                  )}
                  <span className="cashflow__x">{m}</span>
                </li>
              );
            })}
          </ol>

          {!empty && tooltip && (
            <div className="cashflow__tooltip" role="status">
              <p className="cashflow__tooltip-date">{tooltip.date}</p>
              <p className="cashflow__tooltip-row">
                <span className="cashflow__dot cashflow__dot--blue" />
                <strong>{tooltip.up}</strong>
                <span className="cashflow__pct cashflow__pct--up">↑ {tooltip.upPct}</span>
              </p>
              <p className="cashflow__tooltip-row">
                <span className="cashflow__dot cashflow__dot--black" />
                <strong>{tooltip.down}</strong>
                <span className="cashflow__pct cashflow__pct--down">↓ {tooltip.downPct}</span>
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

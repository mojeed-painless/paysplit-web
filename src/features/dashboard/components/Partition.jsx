import { ChevronRight } from 'lucide-react';
import './Partition.css';

const R = 80;
const C = 2 * Math.PI * R;

export default function Partition({
  remaining,
  remainingPct,
  walletsTotal,
  beneficiariesTotal,
  walletsFraction = 0,
  beneficiariesFraction = 0,
  onViewRules,
  onViewWallets,
  onViewBeneficiaries,
}) {
  const walletsArc = Math.min(1, Math.max(0, walletsFraction));
  const beneficiariesArc = Math.min(1 - walletsArc, Math.max(0, beneficiariesFraction));

  return (
    <section className="partition" aria-labelledby="partition-title">
      <header className="partition__head">
        <h2 id="partition-title" className="partition__title">Salary Partition</h2>
        <button type="button" className="link partition__rules" onClick={onViewRules}>
          See rules <ChevronRight size={16} strokeWidth={1.75} />
        </button>
      </header>

      <div className="partition__panel">
        <div className="partition__ring">
          <svg viewBox="0 0 200 200" width="200" height="200" aria-hidden="true">
            <circle cx="100" cy="100" r={R} fill="none" stroke="#e1e1e1" strokeWidth="9" />
            <circle
              cx="100"
              cy="100"
              r={R}
              fill="none"
              stroke="#35a8fa"
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={`${C * walletsArc} ${C}`}
              transform="rotate(-90 100 100)"
            />
            <circle
              cx="100"
              cy="100"
              r={R}
              fill="none"
              stroke="#121212"
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={`${C * beneficiariesArc} ${C}`}
              strokeDashoffset={-C * walletsArc}
              transform="rotate(-90 100 100)"
            />
            <circle cx="100" cy="100" r="68" fill="none" stroke="#cfcfcf" strokeWidth="1" strokeDasharray="3 3" />
          </svg>
          <div className="partition__center">
            <p className="partition__center-label">Salary Remaining</p>
            <p className="partition__center-amount">{remaining}</p>
            <p className="partition__center-pct">{remainingPct}</p>
          </div>
        </div>
      </div>

      <dl className="partition__totals">
        <div className="partition__total partition__total--wallets">
          <div>
            <dt className="partition__total-value">{walletsTotal}</dt>
            <dd className="partition__total-label">Wallets</dd>
          </div>
          <button type="button" className="partition__total-link" aria-label="View wallets" onClick={onViewWallets}>
            <ChevronRight size={16} strokeWidth={1.75} />
          </button>
        </div>
        <div className="partition__total partition__total--bene">
          <div>
            <dt className="partition__total-value">{beneficiariesTotal}</dt>
            <dd className="partition__total-label">Beneficiaries</dd>
          </div>
          <button type="button" className="partition__total-link" aria-label="View beneficiaries" onClick={onViewBeneficiaries}>
            <ChevronRight size={16} strokeWidth={1.75} />
          </button>
        </div>
      </dl>
    </section>
  );
}

import { useEffect } from 'react';
import { Upload, X } from 'lucide-react';
import { exportCsv } from '../utils/exportCsv.js';
import './TransactionDetails.css';

const TYPE_LABEL = { wallet: 'Wallet', beneficiary: 'Beneficiary', salary: 'Salary' };
const recipientOf = (d) => d.replace(/^Transfer (to|from) /, '').replace(/ Wallet$/, '');

export default function TransactionDetails({ tx, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const rows = [
    ['Recipient / Destination', recipientOf(tx.destination), true],
    ['Destination Type', TYPE_LABEL[tx.type], true],
    ['Timestamp', 'Oct 25, 2026 at 09:00 AM'],
    ['Settlement Reference', `Ref: ${tx.reference}`],
  ];

  return (
    <div className="tx-details__backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside className="tx-details" role="dialog" aria-modal="true" aria-labelledby="tx-details-title">
        <header className="tx-details__header">
          <h2 id="tx-details-title" className="tx-details__title">Transaction Details</h2>
          <button className="tx-details__close" aria-label="Close" onClick={onClose}><X size={22} strokeWidth={1.75} /></button>
        </header>

        <div className="tx-details__body">
          <section className="tx-details__card">
            <div className="tx-details__summary">
              <p className="tx-details__label">Total Disbursed Amount</p>
              <p className="tx-details__amount">{tx.amount.replace('-', '')}</p>
              <span className="status">{tx.status}</span>
            </div>
            <dl className="tx-details__list">
              {rows.map(([k, v, strong]) => (
                <div key={k} className="tx-details__row">
                  <dt className="tx-details__key">{k}</dt>
                  <dd className={`tx-details__value${strong ? ' tx-details__value--strong' : ''}`}>{v}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <footer className="tx-details__footer">
          <button className="btn btn--ghost tx-details__export" onClick={() => exportCsv([tx], `${tx.reference}.csv`)}>
            <Upload size={16} aria-hidden="true" /> Export
          </button>
        </footer>
      </aside>
    </div>
  );
}

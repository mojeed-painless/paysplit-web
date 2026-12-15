import { useEffect } from 'react';
import { Upload, X } from 'lucide-react';
import { getReceiptRows } from '../transactionHelpers.js';
import { exportCsv } from '../utils/exportCsv.js';
import { SkeletonRows } from '../../../components/ui/Skeleton.jsx';
import './TransactionDetails.css';

const TYPE_LABEL = { wallet: 'Wallet', beneficiary: 'Beneficiary', salary: 'Salary' };

export default function TransactionDetails({
  tx,
  loading = false,
  error = '',
  onRetry,
  onClose,
}) {
  useEffect(() => {
    const onKey = (event) => event.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const rows = [
    ['Recipient / Destination', tx.destination || '—', true],
    ['Destination Type', TYPE_LABEL[tx.type] || tx.type || '—', true],
    ['Timestamp', tx.date || '—'],
    ['Settlement Reference', tx.settlementReference || tx.reference || '—'],
  ];
  const receiptRows = getReceiptRows(tx);

  return (
    <div
      className="tx-details__backdrop"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <aside className="tx-details" role="dialog" aria-modal="true" aria-labelledby="tx-details-title">
        <header className="tx-details__header">
          <h2 id="tx-details-title" className="tx-details__title">Transaction Details</h2>
          <button className="tx-details__close" aria-label="Close" onClick={onClose}>
            <X size={22} strokeWidth={1.75} />
          </button>
        </header>

        <div className="tx-details__body">
          <section className="tx-details__card">
            <div className="tx-details__summary">
              <p className="tx-details__label">Total Disbursed Amount</p>
              <p className="tx-details__amount">{tx.amount.replace(/^[+-]/, '')}</p>
              <span className={`status status--${tx.statusKey}`}>{tx.status}</span>
            </div>
            <dl className="tx-details__list">
              {rows.map(([key, value, strong]) => (
                <div key={key} className="tx-details__row">
                  <dt className="tx-details__key">{key}</dt>
                  <dd className={`tx-details__value${strong ? ' tx-details__value--strong' : ''}`}>
                    {value}
                  </dd>
                </div>
              ))}
              {receiptRows.map(({ label, value }) => (
                <div key={label} className="tx-details__row">
                  <dt className="tx-details__key">{label}</dt>
                  <dd className="tx-details__value">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
          {loading && <SkeletonRows rows={4} columns={2} />}
          {error && (
            <p className="tx-details__feedback" role="alert">
              {error}{' '}
              <button type="button" className="breadcrumb__link" onClick={onRetry}>Retry</button>
            </p>
          )}
        </div>

        <footer className="tx-details__footer">
          <button
            className="btn btn--ghost tx-details__export"
            onClick={() => exportCsv([tx], `${tx.reference}.csv`)}
          >
            <Upload size={16} aria-hidden="true" /> Export
          </button>
        </footer>
      </aside>
    </div>
  );
}

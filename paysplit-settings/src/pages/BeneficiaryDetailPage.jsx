import { ArrowLeft, ChevronRight, Copy, RotateCcw, Upload } from 'lucide-react';
import PageShell from '../components/PageShell.jsx';
import DataTable from '../components/DataTable.jsx';
import MerchantIcon from '../components/MerchantIcon.jsx';
import { BENEFICIARY_DETAIL as D, TRANSFERS } from '../data.js';
import './pages.css';

export default function BeneficiaryDetailPage({ onBack }) {
  const columns = [
    { key: 'reference', header: 'Reference', width: 172 },
    { key: 'destination', header: 'Destination', width: 190, render: (r) => (
      <span className="destination"><MerchantIcon tone="red" />{r.destination}</span>
    ) },
    { key: 'category', header: 'Category', width: 105, render: (r) => <span className="tag">{r.category}</span> },
    { key: 'date', header: 'Date', width: 132 },
    { key: 'status', header: 'Status', width: 87, render: (r) => <span className="status">{r.status}</span> },
    { key: 'amount', header: 'Amount', width: 130, render: (r) => <span className="amount--red">{r.amount}</span> },
    { key: 'dl', header: '', width: 40, align: 'right', render: () => <button className="icon-actions__btn" aria-label="Download receipt"><Upload size={18} /></button> },
  ];

  return (
    <PageShell breadcrumb={[{ label: 'Dashboard', onClick: () => {} }, { label: 'Destinations', onClick: onBack }, { label: D.name }]}>
      <div className="detail-head">
        <div className="detail-head__title-wrap">
          <button className="detail-head__back" aria-label="Back to destinations" onClick={onBack}><ArrowLeft size={22} /></button>
          <h2 className="detail-head__title">{D.name}</h2>
        </div>
      </div>

      <div className="split">
        <aside className="side">
          <article className="stat">
            <header className="stat__head"><h3>Total Allocated</h3><ChevronRight size={20} aria-hidden="true" /></header>
            <p className="stat__value">₦2,610,000</p>
            <p className="stat__sub">Cumulative salary split</p>
          </article>

          <h3 className="side__linked">Linked Rule</h3>
          <div className="rule-card">
            <p className="rule-card__label">Allocation Method &amp; Value</p>
            <p className="rule-card__value">20%</p>
            <button className="btn btn--outline-primary"><RotateCcw size={16} /> Reconfigure Rule</button>
            <p className="rule-card__foot">Last Modified: Nov, 21 2025</p>
          </div>

          <div className="account-card">
            <div className="account-card__top">
              <span>Account Number:</span>
              <button aria-label="Copy account number" onClick={() => navigator.clipboard?.writeText(D.accountNumber)}>
                <Copy size={20} fill="currentColor" color="#000" />
              </button>
            </div>
            <p className="account-card__number">{D.accountNumber}</p>
            <p className="account-card__label">Account Name:</p>
            <p className="account-card__value">{D.name}</p>
            <p className="account-card__label">Bank Name:</p>
            <p className="account-card__value">{D.bank}</p>
            <p className="account-card__label">Category</p>
            <p className="account-card__value">{D.category}</p>
            <p className="account-card__label">Narration:</p>
            <p className="account-card__value">{D.narration}</p>
          </div>
        </aside>

        <section className="panel" aria-labelledby="transfer-title">
          <div className="panel__head"><h2 id="transfer-title" className="panel__title">Transfer History</h2></div>
          <DataTable columns={columns} rows={TRANSFERS} caption="Transfer history" />
        </section>
      </div>
    </PageShell>
  );
}

import { useState } from 'react';
import { ArrowLeft, ChevronRight, Pencil, RotateCcw } from 'lucide-react';
import PageShell from '../components/PageShell.jsx';
import SegmentedControl from '../components/SegmentedControl.jsx';
import SearchField from '../components/SearchField.jsx';
import Pagination from '../components/Pagination.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import MerchantIcon from '../components/MerchantIcon.jsx';
import { ActivityTable } from '../components/WalletTables.jsx';
import { WALLET_HISTORY } from '../data.js';
import './pages.css';

const STATS = [
  { label: 'Available Balance', value: '₦1,610,000', sub: 'Available in wallet' },
  { label: 'Total Allocated', value: '₦2,610,000', sub: 'Cumulative salary split' },
  { label: 'Total Moved back', value: '₦1,000,000', sub: 'Transferred to main salary' },
];

export default function WalletDetailPage({ wallet, onBack }) {
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const title = wallet?.name ?? 'Dec Trip Fund';

  const rows = WALLET_HISTORY.filter((r) => {
    const byFilter = filter === 'All' || (filter === 'Allocated' ? r.direction === 'in' : r.direction === 'out');
    return byFilter && `${r.destination} ${r.category}`.toLowerCase().includes(query.toLowerCase());
  });

  return (
    <PageShell breadcrumb={[{ label: 'Dashboard', onClick: () => {} }, { label: 'Destinations', onClick: onBack }, { label: title }]}>
      <div className="detail-head">
        <div className="detail-head__title-wrap">
          <button className="detail-head__back" aria-label="Back to destinations" onClick={onBack}><ArrowLeft size={22} /></button>
          <h2 className="detail-head__title">{title}</h2>
        </div>
        <div className="detail-head__actions">
          <button className="btn btn--ghost"><Pencil size={16} /> Edit Wallet</button>
          <button className="btn btn--primary"><MerchantIcon tone="blue" /><span>Move</span></button>
        </div>
      </div>

      <div className="stats">
        {STATS.map((s) => (
          <article key={s.label} className="stat">
            <header className="stat__head"><h3>{s.label}</h3><ChevronRight size={20} aria-hidden="true" /></header>
            <p className="stat__value">{s.value}</p>
            <p className="stat__sub">{s.sub}</p>
          </article>
        ))}
        <article className="stat stat--goal">
          <header className="stat__head"><h3>Goal Progress Target</h3></header>
          <div className="stat__goal-row"><span>Target: ₦2,500,000</span><strong>30%</strong></div>
          <ProgressBar value={30} label="Goal progress" />
        </article>
      </div>

      <h3 className="section-title">Linked Rule</h3>
      <div className="rule-card">
        <div>
          <p className="rule-card__label">Allocation Method/Value</p>
          <p className="rule-card__value">20%</p>
        </div>
        <div className="rule-card__meta">
          <span>Last Modified: Nov, 21 2025</span>
          <button className="btn btn--outline-primary"><RotateCcw size={16} /> Reconfigure Rule</button>
        </div>
      </div>

      <section className="panel" aria-labelledby="history-title">
        <div className="panel__head">
          <h2 id="history-title" className="panel__title">Wallet Transaction History</h2>
          <div className="panel__tools">
            <SearchField value={query} onChange={setQuery} />
            <SegmentedControl label="Filter history" options={['All', 'Allocated', 'Moved']} value={filter} onChange={setFilter} />
          </div>
        </div>
        <ActivityTable rows={rows} caption="Wallet transaction history" />
        <div className="panel__foot">
          <span>Showing 10 of 2,045 activity entries</span>
          <Pagination page={1} />
        </div>
      </section>
    </PageShell>
  );
}

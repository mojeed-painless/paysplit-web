import { useState } from 'react';
import { Plus } from 'lucide-react';
import PageShell from '../components/PageShell.jsx';
import SegmentedControl from '../components/SegmentedControl.jsx';
import SearchField from '../components/SearchField.jsx';
import WalletCard from '../components/WalletCard.jsx';
import Pagination from '../components/Pagination.jsx';
import CreateWalletModal from '../components/CreateWalletModal.jsx';
import { ActivityTable } from '../components/WalletTables.jsx';
import { ALL_ACTIVITY, WALLETS } from '../data.js';
import './pages.css';

export default function WalletsPage({ onTab, onViewWallet }) {
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [creating, setCreating] = useState(false);

  const rows = ALL_ACTIVITY.filter((r) => {
    const byFilter = filter === 'All' || (filter === 'Money in' ? r.direction === 'in' : r.direction === 'out');
    return byFilter && `${r.destination} ${r.category}`.toLowerCase().includes(query.toLowerCase());
  });

  return (
    <PageShell breadcrumb={[{ label: 'Dashboard', onClick: () => {} }, { label: 'Destinations' }]}>
      <div className="toolbar">
        <SegmentedControl label="Destination type" options={['Wallets', 'Beneficiary']} value="Wallets" onChange={onTab} />
        <button className="btn btn--primary" onClick={() => setCreating(true)}><Plus size={16} /> Create Wallet</button>
      </div>

      <div className="wallet-grid">
        {WALLETS.map((w) => <WalletCard key={w.id} wallet={w} onView={onViewWallet} />)}
      </div>

      <section className="panel" aria-labelledby="activity-title">
        <div className="panel__head">
          <h2 id="activity-title" className="panel__title">All Wallet Activity</h2>
          <div className="panel__tools">
            <SearchField value={query} onChange={setQuery} />
            <SegmentedControl label="Filter activity" options={['All', 'Money in', 'Money out']} value={filter} onChange={setFilter} />
          </div>
        </div>
        <ActivityTable rows={rows} caption="All wallet activity" />
        <div className="panel__foot">
          <span>Showing 10 of 2,045 activity entries</span>
          <Pagination page={1} />
        </div>
      </section>

      {creating && <CreateWalletModal onClose={() => setCreating(false)} />}
    </PageShell>
  );
}

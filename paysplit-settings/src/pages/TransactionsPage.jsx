import { useState } from 'react';
import { Upload } from 'lucide-react';
import PageShell from '../components/PageShell.jsx';
import SegmentedControl from '../components/SegmentedControl.jsx';
import SearchField from '../components/SearchField.jsx';
import Pagination from '../components/Pagination.jsx';
import TransactionDetails from '../components/TransactionDetails.jsx';
import { ActivityTable } from '../components/WalletTables.jsx';
import { TRANSACTIONS } from '../data.js';
import { exportCsv } from '../utils/exportCsv.js';
import './pages.css';

const FILTERS = { All: null, Wallet: 'wallet', Beneficiary: 'beneficiary' };

export default function TransactionsPage() {
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);

  const rows = TRANSACTIONS.filter((r) => {
    const byType = !FILTERS[filter] || r.type === FILTERS[filter];
    return byType && `${r.destination} ${r.category}`.toLowerCase().includes(query.toLowerCase());
  });

  return (
    <PageShell
      title="Transactions"
      activeNav="Transactions"
      breadcrumb={[{ label: 'Dashboard', onClick: () => {} }, { label: 'Transactions' }]}
      actions={
        <button className="btn btn--primary btn--xl" onClick={() => exportCsv(rows)}>
          <Upload size={18} aria-hidden="true" /> Export Statement CSV
        </button>
      }
    >
      <section className="panel" aria-labelledby="history-title">
        <div className="panel__head">
          <h2 id="history-title" className="panel__title">Transaction &amp; Splits History</h2>
          <div className="panel__tools">
            <SearchField value={query} onChange={setQuery} />
            <SegmentedControl variant="outlined" label="Filter transactions" options={Object.keys(FILTERS)} value={filter} onChange={setFilter} />
          </div>
        </div>
        <ActivityTable rows={rows} caption="Transaction and splits history" onOpen={setSelected} />
        <div className="panel__foot">
          <span>Showing 10 of 2,045 activity entries</span>
          <Pagination page={1} />
        </div>
      </section>

      {selected && <TransactionDetails tx={selected} onClose={() => setSelected(null)} />}
    </PageShell>
  );
}

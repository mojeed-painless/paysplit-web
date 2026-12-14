import { useState } from 'react';
import { Eye, Plus, SquarePen, Trash2 } from 'lucide-react';
import PageShell from '../components/PageShell.jsx';
import SegmentedControl from '../components/SegmentedControl.jsx';
import SearchField from '../components/SearchField.jsx';
import DataTable from '../components/DataTable.jsx';
import AddBeneficiaryModal from '../components/AddBeneficiaryModal.jsx';
import { BENEFICIARIES } from '../data.js';
import './pages.css';

export default function BeneficiariesPage({ onTab, onViewBeneficiary }) {
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [adding, setAdding] = useState(false);

  const rows = BENEFICIARIES.filter((b) => b.name.toLowerCase().includes(query.toLowerCase()));

  const columns = [
    { key: 'name', header: 'Recipient / Entity', width: 250 },
    { key: 'bank', header: 'Bank Name', width: 231 },
    { key: 'account', header: 'Account Number', width: 206 },
    { key: 'category', header: 'Category', width: 203, render: (r) => <span className="tag">{r.category}</span> },
    { key: 'nextSplit', header: 'Next split' },
    { key: 'action', header: 'Action', width: 150, align: 'right', render: (r) => (
      <span className="icon-actions">
        <button className="icon-actions__btn" aria-label={`View ${r.name}`} onClick={onViewBeneficiary}><Eye size={18} /></button>
        <button className="icon-actions__btn" aria-label={`Edit ${r.name}`}><SquarePen size={18} /></button>
        <button className="icon-actions__btn icon-actions__btn--danger" aria-label={`Delete ${r.name}`}><Trash2 size={18} /></button>
      </span>
    ) },
  ];

  return (
    <PageShell breadcrumb={[{ label: 'Dashboard', onClick: () => {} }, { label: 'Destinations' }]}>
      <div className="toolbar">
        <SegmentedControl label="Destination type" options={['Wallet', 'Beneficiary']} value="Beneficiary" onChange={() => onTab('Wallets')} />
        <button className="btn btn--primary" onClick={() => setAdding(true)}><Plus size={16} /> Add beneficiary</button>
      </div>

      <section className="panel" aria-labelledby="ben-title">
        <div className="panel__head">
          <h2 id="ben-title" className="panel__title">All Beneficiary</h2>
          <div className="panel__tools">
            <SearchField value={query} onChange={setQuery} />
            <SegmentedControl label="Filter beneficiaries" options={['All', 'Active', 'Paused']} value={filter} onChange={setFilter} />
          </div>
        </div>
        <DataTable columns={columns} rows={rows} caption="All beneficiaries" />
        <div className="panel__foot panel__foot--solo"><span>Showing 5 of 7 activity entries</span></div>
      </section>

      {adding && <AddBeneficiaryModal onClose={() => setAdding(false)} />}
    </PageShell>
  );
}

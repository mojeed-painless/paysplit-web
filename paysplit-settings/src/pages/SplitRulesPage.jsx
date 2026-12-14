import { useState } from 'react';
import { Columns2, Plus, SquarePen, Trash2 } from 'lucide-react';
import PageShell from '../components/PageShell.jsx';
import SegmentedControl from '../components/SegmentedControl.jsx';
import SearchField from '../components/SearchField.jsx';
import DataTable from '../components/DataTable.jsx';
import AllocationSummary from '../components/AllocationSummary.jsx';
import CreateSplitRuleModal from '../components/CreateSplitRuleModal.jsx';
import { SPLIT_RULES } from '../data.js';
import './pages.css';

export default function SplitRulesPage() {
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [creating, setCreating] = useState(false);

  const rows = SPLIT_RULES.filter(
    (r) => (filter === 'All' || r.status === filter) && r.name.toLowerCase().includes(query.toLowerCase())
  );

  const columns = [
    { key: 'name', header: 'Rule Name', width: 306 },
    { key: 'destination', header: 'Destination', width: 357 },
    { key: 'method', header: 'Method', width: 116 },
    { key: 'date', header: 'Date Created', width: 192 },
    { key: 'allocated', header: 'Allocated This Month', width: 165, render: (r) => <strong className="cell-strong">{r.allocated}</strong> },
    { key: 'action', header: 'Action', width: 160, headAlign: 'left', align: 'right', render: (r) => (
      <span className="icon-actions">
        <button className="icon-actions__btn" aria-label={`Pause ${r.name}`}><Columns2 size={18} /></button>
        <button className="icon-actions__btn" aria-label={`Edit ${r.name}`}><SquarePen size={18} /></button>
        <button className="icon-actions__btn icon-actions__btn--danger" aria-label={`Delete ${r.name}`}><Trash2 size={18} /></button>
      </span>
    ) },
  ];

  return (
    <PageShell
      title="Split Rules"
      activeNav="Split Rules"
      breadcrumb={[{ label: 'Dashboard', onClick: () => {} }, { label: 'Split Rules' }]}
      actions={<button className="btn btn--primary btn--xl btn--auto" onClick={() => setCreating(true)}><Plus size={16} aria-hidden="true" /> Add New Rule</button>}
    >
      <AllocationSummary />

      <section className="panel" aria-labelledby="rules-title">
        <div className="panel__head">
          <h2 id="rules-title" className="panel__title">All Salary Rules</h2>
          <div className="panel__tools">
            <SearchField value={query} onChange={setQuery} />
            <SegmentedControl label="Filter rules" options={['All', 'Active', 'Paused']} value={filter} onChange={setFilter} />
          </div>
        </div>
        <DataTable columns={columns} rows={rows} caption="All salary rules" />
        <div className="panel__foot panel__foot--solo"><span>Showing 5 of 7 activity entries</span></div>
      </section>

      {creating && <CreateSplitRuleModal onClose={() => setCreating(false)} />}
    </PageShell>
  );
}

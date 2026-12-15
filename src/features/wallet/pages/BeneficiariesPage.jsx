import { useCallback, useEffect, useState } from 'react';
import { Eye, Pause, Play, Plus, SquarePen, Trash2 } from 'lucide-react';
import { beneficiariesApi } from '../../../api/beneficiaries.js';
import { getFriendlyErrorMessage } from '../../../utils/errorMessages.js';
import { SkeletonRows } from '../../../components/ui/Skeleton.jsx';
import PageShell from '../components/PageShell.jsx';
import SegmentedControl from '../components/SegmentedControl.jsx';
import SearchField from '../components/SearchField.jsx';
import DataTable from '../components/DataTable.jsx';
import Pagination from '../components/Pagination.jsx';
import AddBeneficiaryModal from '../components/AddBeneficiaryModal.jsx';
import EditBeneficiaryModal from '../components/EditBeneficiaryModal.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { getPageData, normalizeBeneficiary } from '../destinationHelpers.js';
import './pages.css';

const BENEFICIARY_LIMIT = 10;

export default function BeneficiariesPage({ onTab, onViewBeneficiary, onDashboard }) {
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  const loadBeneficiaries = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await beneficiariesApi.list({
        page,
        limit: BENEFICIARY_LIMIT,
        status: filter.toLowerCase(),
        search: query,
      });
      const result = getPageData(
        response,
        ['beneficiaries', 'items'],
        'beneficiary',
        page,
        BENEFICIARY_LIMIT,
      );
      setBeneficiaries(result.items.map(normalizeBeneficiary));
      setPagination(result);
    } catch (loadError) {
      setError(
        getFriendlyErrorMessage(loadError, 'Unable to load beneficiaries. Please retry.'),
      );
    } finally {
      setLoading(false);
    }
  }, [filter, page, query]);

  useEffect(() => {
    loadBeneficiaries();
  }, [loadBeneficiaries]);

  const updateStatus = async (beneficiary) => {
    setActionError('');
    try {
      await beneficiariesApi.update(beneficiary.id, {
        status: beneficiary.status === 'paused' ? 'active' : 'paused',
      });
      await loadBeneficiaries();
    } catch (updateError) {
      setActionError(getFriendlyErrorMessage(updateError, 'Unable to update beneficiary status.'));
    }
  };
  const firstItem = pagination.total === 0 ? 0 : (page - 1) * BENEFICIARY_LIMIT + 1;
  const lastItem = Math.min((page - 1) * BENEFICIARY_LIMIT + beneficiaries.length, pagination.total);

  const columns = [
    { key: 'name', header: 'Recipient / Entity', width: 250 },
    { key: 'bank', header: 'Bank Name', width: 231 },
    { key: 'account', header: 'Account Number', width: 206 },
    { key: 'category', header: 'Category', width: 203, render: (r) => <span className="tag">{r.category}</span> },
    { key: 'nextSplit', header: 'Next split' },
    { key: 'action', header: 'Action', width: 150, align: 'right', render: (r) => (
      <span className="icon-actions">
        <button className="icon-actions__btn" aria-label={`View ${r.name}`} onClick={() => onViewBeneficiary(r)}><Eye size={18} /></button>
        <button className="icon-actions__btn" aria-label={`Edit ${r.name}`} onClick={() => setEditing(r)}><SquarePen size={18} /></button>
        <button
          className="icon-actions__btn"
          aria-label={`${r.status === 'paused' ? 'Resume' : 'Pause'} ${r.name}`}
          onClick={() => updateStatus(r)}
          disabled={loading}
        >
          {r.status === 'paused' ? <Play size={18} /> : <Pause size={18} />}
        </button>
        <button className="icon-actions__btn icon-actions__btn--danger" aria-label={`Delete ${r.name}`} onClick={() => setDeleting(r)}><Trash2 size={18} /></button>
      </span>
    ) },
  ];

  const changeFilter = (value) => {
    setFilter(value);
    setPage(1);
  };
  const changeQuery = (value) => {
    setQuery(value);
    setPage(1);
  };

  return (
    <PageShell breadcrumb={[{ label: 'Dashboard', onClick: onDashboard }, { label: 'Destinations' }]}>
      <div className="toolbar">
        <SegmentedControl label="Destination type" options={['Wallet', 'Beneficiary']} value="Beneficiary" onChange={() => onTab('Wallets')} />
        <button className="btn btn--primary" onClick={() => setAdding(true)}><Plus size={16} /> Add beneficiary</button>
      </div>

      <section className="panel" aria-labelledby="ben-title">
        <div className="panel__head">
          <h2 id="ben-title" className="panel__title">All Beneficiary</h2>
          <div className="panel__tools">
            <SearchField value={query} onChange={changeQuery} />
            <SegmentedControl label="Filter beneficiaries" options={['All', 'Active', 'Paused']} value={filter} onChange={changeFilter} />
          </div>
        </div>
        {actionError && <p role="alert">{actionError}</p>}
        {loading ? <SkeletonRows rows={5} /> : error ? (
          <p role="alert">
            {error}{' '}
            <button type="button" className="breadcrumb__link" onClick={loadBeneficiaries}>Retry</button>
          </p>
        ) : beneficiaries.length === 0 ? (
          <p className="destination-empty-state" role="status">No beneficiaries found.</p>
        ) : (
          <DataTable columns={columns} rows={beneficiaries} caption="All beneficiaries" />
        )}
        <div className="panel__foot panel__foot--solo">
          <span>Showing {firstItem}-{lastItem} of {pagination.total} beneficiaries</span>
          <Pagination page={page} totalPages={pagination.totalPages} onChange={setPage} />
        </div>
      </section>

      {adding && (
        <AddBeneficiaryModal
          onClose={() => setAdding(false)}
          onCreated={() => {
            setAdding(false);
            loadBeneficiaries();
          }}
        />
      )}
      {editing && (
        <EditBeneficiaryModal
          beneficiary={editing}
          onClose={() => setEditing(null)}
          onUpdated={loadBeneficiaries}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title="Delete beneficiary?"
          message={`Delete ${deleting.name}? This will also remove its linked split rule.`}
          confirmLabel="Delete beneficiary"
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            await beneficiariesApi.remove(deleting.id);
            await loadBeneficiaries();
          }}
        />
      )}
    </PageShell>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, ChevronRight, Pencil, RotateCcw, Trash2 } from 'lucide-react';
import { walletsApi } from '../../../api/wallets.js';
import { getFriendlyErrorMessage } from '../../../utils/errorMessages.js';
import { SkeletonRows } from '../../../components/ui/Skeleton.jsx';
import PageShell from '../components/PageShell.jsx';
import SegmentedControl from '../components/SegmentedControl.jsx';
import SearchField from '../components/SearchField.jsx';
import Pagination from '../components/Pagination.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import MerchantIcon from '../components/MerchantIcon.jsx';
import { ActivityTable } from '../components/WalletTables.jsx';
import CreateWalletModal from '../components/CreateWalletModal.jsx';
import MoveFundsModal from '../components/MoveFundsModal.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { getPageData, normalizeTransaction } from '../destinationHelpers.js';
import './pages.css';

const HISTORY_FILTERS = [
  { label: 'All', value: 'all' },
  { label: 'Allocated', value: 'allocated' },
  { label: 'Moved', value: 'moved' },
];

const LIMIT = 10;

export default function WalletDetailPage({
  wallet,
  onBack,
  onDashboard,
  onRefreshWallet,
  onDeleted,
}) {
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [moving, setMoving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState('');
  const title = wallet?.name ?? 'Wallet';

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await walletsApi.getTransactions(wallet.id, {
        page,
        limit: LIMIT,
        filter: filter.toLowerCase(),
        search: query,
      });
      const result = getPageData(
        response,
        ['transactions', 'items'],
        'wallet transaction',
        page,
        LIMIT,
      );
      setRows(result.items.map(normalizeTransaction));
      setPagination(result);
    } catch (loadError) {
      setRows([]);
      setError(getFriendlyErrorMessage(loadError, 'Unable to load wallet transactions.'));
    } finally {
      setLoading(false);
    }
  }, [filter, page, query, wallet.id]);

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  const refreshWalletAndTransactions = async () => {
    setActionError('');
    try {
      const refreshed = await onRefreshWallet();
      if (refreshed === false) {
        setActionError('The wallet could not be refreshed. Please retry.');
        return;
      }
      await loadTransactions();
    } catch (refreshError) {
      setActionError(getFriendlyErrorMessage(refreshError, 'The wallet changed but could not be refreshed.'));
    }
  };
  const firstItem = pagination.total === 0 ? 0 : (page - 1) * LIMIT + 1;
  const lastItem = Math.min((page - 1) * LIMIT + rows.length, pagination.total);
  const linkedRule = wallet.linkedRule || wallet.splitRule;

  const changeFilter = (label) => {
    setFilter(label);
    setPage(1);
  };
  const changeQuery = (value) => {
    setQuery(value);
    setPage(1);
  };

  return (
    <PageShell breadcrumb={[
      { label: 'Dashboard', onClick: onDashboard },
      { label: 'Destinations', onClick: onBack },
      { label: title },
    ]}>
      <div className="detail-head">
        <div className="detail-head__title-wrap">
          <button type="button" className="detail-head__back" aria-label="Back to destinations" onClick={onBack}><ArrowLeft size={22} /></button>
          <h2 className="detail-head__title">{title}</h2>
        </div>
        <div className="detail-head__actions">
          <button type="button" className="btn btn--ghost" onClick={() => setEditing(true)}><Pencil size={16} /> Edit Wallet</button>
          <button type="button" className="btn btn--primary" onClick={() => setMoving(true)}><MerchantIcon tone="blue" /><span>Move</span></button>
          <button type="button" className="btn btn--ghost" aria-label={`Delete ${title}`} onClick={() => setDeleting(true)}><Trash2 size={18} /></button>
        </div>
      </div>

      {actionError && <p role="alert">{actionError}</p>}

      <div className="stats">
        <article className="stat">
          <header className="stat__head"><h3>Available Balance</h3><ChevronRight size={20} aria-hidden="true" /></header>
          <p className="stat__value">{wallet.balance || '—'}</p>
          <p className="stat__sub">Available in wallet</p>
        </article>
        <article className="stat">
          <header className="stat__head"><h3>Total Allocated</h3><ChevronRight size={20} aria-hidden="true" /></header>
          <p className="stat__value">{wallet.totalAllocated || '—'}</p>
          <p className="stat__sub">Cumulative salary split</p>
        </article>
        <article className="stat">
          <header className="stat__head"><h3>Total Moved back</h3><ChevronRight size={20} aria-hidden="true" /></header>
          <p className="stat__value">{wallet.totalMovedBack || '—'}</p>
          <p className="stat__sub">Transferred to main salary</p>
        </article>
        <article className="stat stat--goal">
          <header className="stat__head"><h3>Goal Progress Target</h3></header>
          <div className="stat__goal-row"><span>Target: {wallet.target || 'No target set'}</span><strong>{wallet.progress}%</strong></div>
          <ProgressBar value={wallet.progress} label="Goal progress" />
        </article>
      </div>

      <h3 className="section-title">Linked Rule</h3>
      <div className="rule-card">
        <div>
          <p className="rule-card__label">Allocation Method/Value</p>
          <p className="rule-card__value">
            {linkedRule?.method || linkedRule?.allocationMethod || 'No linked rule'}
            {linkedRule?.value != null ? ` / ${linkedRule.value}` : ''}
          </p>
        </div>
        <div className="rule-card__meta">
          <span>
            {linkedRule?.updatedAt
              ? `Last Modified: ${new Date(linkedRule.updatedAt).toLocaleDateString('en-NG')}`
              : ''}
          </span>
          {linkedRule && (
            <button type="button" className="btn btn--outline-primary" disabled title="Rule editing is not available here">
              <RotateCcw size={16} /> Reconfigure Rule
            </button>
          )}
        </div>
      </div>

      <section className="panel" aria-labelledby="history-title">
        <div className="panel__head">
          <h2 id="history-title" className="panel__title">Wallet Transaction History</h2>
          <div className="panel__tools">
            <SearchField value={query} onChange={changeQuery} />
            <SegmentedControl
              label="Filter history"
              options={HISTORY_FILTERS.map((item) => item.label)}
              value={filter}
              onChange={changeFilter}
            />
          </div>
        </div>
        {loading && <SkeletonRows rows={4} />}
        {error && (
          <p role="alert">
            {error}{' '}
            <button type="button" className="breadcrumb__link" onClick={loadTransactions}>Retry</button>
          </p>
        )}
        {!loading && !error && (
          rows.length === 0
            ? <p className="destination-empty-state" role="status">No wallet transactions found.</p>
            : <ActivityTable rows={rows} caption="Wallet transaction history" />
        )}
        <div className="panel__foot">
          <span>Showing {firstItem}-{lastItem} of {pagination.total} transactions</span>
          <Pagination page={page} totalPages={pagination.totalPages} onChange={setPage} />
        </div>
      </section>

      {editing && (
        <CreateWalletModal
          wallet={wallet}
          onClose={() => setEditing(false)}
          onCreated={async () => {
            setEditing(false);
            await refreshWalletAndTransactions();
          }}
        />
      )}
      {moving && (
        <MoveFundsModal
          wallet={wallet}
          onClose={() => setMoving(false)}
          onMoved={refreshWalletAndTransactions}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title="Delete wallet?"
          message={`Delete ${title}? Only an empty wallet can be deleted.`}
          confirmLabel="Delete wallet"
          onClose={() => setDeleting(false)}
          onConfirm={async () => {
            await walletsApi.remove(wallet.id);
            onDeleted();
          }}
        />
      )}
    </PageShell>
  );
}

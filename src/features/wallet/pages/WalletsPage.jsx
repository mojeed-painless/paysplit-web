import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { walletsApi } from '../../../api/wallets.js';
import { getFriendlyErrorMessage } from '../../../utils/errorMessages.js';
import { SkeletonRows } from '../../../components/ui/Skeleton.jsx';
import PageShell from '../components/PageShell.jsx';
import SegmentedControl from '../components/SegmentedControl.jsx';
import SearchField from '../components/SearchField.jsx';
import WalletCard from '../components/WalletCard.jsx';
import Pagination from '../components/Pagination.jsx';
import CreateWalletModal from '../components/CreateWalletModal.jsx';
import { ActivityTable } from '../components/WalletTables.jsx';
import {
  getCollection,
  getPageData,
  normalizeTransaction,
  normalizeWallet,
} from '../destinationHelpers.js';
import './pages.css';

const ACTIVITY_LIMIT = 10;

export default function WalletsPage({ onTab, onViewWallet, onDashboard }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [creating, setCreating] = useState(false);
  const [wallets, setWallets] = useState([]);
  const [walletLoading, setWalletLoading] = useState(true);
  const [walletError, setWalletError] = useState('');
  const [rows, setRows] = useState([]);
  const [activityLoading, setActivityLoading] = useState(true);
  const [activityError, setActivityError] = useState('');
  const [activityPage, setActivityPage] = useState(1);
  const [activityPagination, setActivityPagination] = useState({
    page: 1,
    total: 0,
    totalPages: 1,
  });

  useEffect(() => {
    if (location.state?.openCreateWallet) {
      setCreating(true);
      navigate(`${location.pathname}${location.search}`, {
        replace: true,
        state: null,
      });
    }
  }, [location.pathname, location.search, location.state, navigate]);

  const loadWallets = useCallback(async () => {
    setWalletLoading(true);
    setWalletError('');
    try {
      const response = await walletsApi.list();
      setWallets(
        getCollection(response, ['wallets', 'items'], 'wallet').map(normalizeWallet),
      );
    } catch (loadError) {
      setWalletError(getFriendlyErrorMessage(loadError, 'Unable to load wallets. Please retry.'));
    } finally {
      setWalletLoading(false);
    }
  }, []);

  const loadActivity = useCallback(async () => {
    setActivityLoading(true);
    setActivityError('');
    try {
      const direction = filter === 'Money in' ? 'in' : filter === 'Money out' ? 'out' : 'all';
      const response = await walletsApi.getActivity({
        page: activityPage,
        limit: ACTIVITY_LIMIT,
        direction,
        search: query,
      });
      const pageData = getPageData(
        response,
        ['activity', 'transactions', 'items'],
        'wallet activity',
        activityPage,
        ACTIVITY_LIMIT,
      );
      setRows(pageData.items.map(normalizeTransaction));
      setActivityPagination(pageData);
    } catch (loadError) {
      setActivityError(getFriendlyErrorMessage(loadError, 'Unable to load wallet activity.'));
      setRows([]);
    } finally {
      setActivityLoading(false);
    }
  }, [activityPage, filter, query]);

  useEffect(() => {
    loadWallets();
  }, [loadWallets]);

  useEffect(() => {
    loadActivity();
  }, [loadActivity]);

  const changeFilter = (value) => {
    setFilter(value);
    setActivityPage(1);
  };
  const changeQuery = (value) => {
    setQuery(value);
    setActivityPage(1);
  };
  const firstActivity = activityPagination.total === 0
    ? 0
    : (activityPage - 1) * ACTIVITY_LIMIT + 1;
  const lastActivity = Math.min(
    (activityPage - 1) * ACTIVITY_LIMIT + rows.length,
    activityPagination.total,
  );

  return (
    <PageShell breadcrumb={[{ label: 'Dashboard', onClick: onDashboard }, { label: 'Destinations' }]}>
      <div className="toolbar">
        <SegmentedControl label="Destination type" options={['Wallets', 'Beneficiary']} value="Wallets" onChange={onTab} />
        <button className="btn btn--primary" onClick={() => setCreating(true)}><Plus size={16} /> Create Wallet</button>
      </div>

      <div className="wallet-grid">
        {wallets.map((w) => <WalletCard key={w.id} wallet={w} onView={onViewWallet} />)}
        {!walletLoading && !walletError && wallets.length === 0 && <p className="destination-empty-state" role="status">No wallets yet. Create one to get started.</p>}
      </div>
      {walletLoading && <SkeletonRows rows={3} columns={3} />}
      {walletError && (
        <p role="alert">
          {walletError}{' '}
          <button type="button" className="breadcrumb__link" onClick={loadWallets}>Retry</button>
        </p>
      )}

      <section className="panel" aria-labelledby="activity-title">
        <div className="panel__head">
          <h2 id="activity-title" className="panel__title">All Wallet Activity</h2>
          <div className="panel__tools">
            <SearchField value={query} onChange={changeQuery} />
            <SegmentedControl label="Filter activity" options={['All', 'Money in', 'Money out']} value={filter} onChange={changeFilter} />
          </div>
        </div>
        {activityLoading ? <SkeletonRows rows={4} /> : activityError ? (
          <p role="alert">
            {activityError}{' '}
            <button type="button" className="breadcrumb__link" onClick={loadActivity}>Retry</button>
          </p>
        ) : rows.length === 0 ? (
          <p className="destination-empty-state" role="status">No wallet activity found.</p>
        ) : (
          <ActivityTable rows={rows} caption="All wallet activity" />
        )}
        <div className="panel__foot">
          <span>
            Showing {firstActivity}-{lastActivity} of {activityPagination.total} activity entries
          </span>
          <Pagination
            page={activityPage}
            totalPages={activityPagination.totalPages}
            onChange={setActivityPage}
          />
        </div>
      </section>

      {creating && (
        <CreateWalletModal
          onClose={() => setCreating(false)}
          onCreated={() => {
            setCreating(false);
            return Promise.all([loadWallets(), loadActivity()]);
          }}
        />
      )}
    </PageShell>
  );
}

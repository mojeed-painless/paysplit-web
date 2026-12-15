import { useEffect, useState } from 'react';
import { Upload } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { transactionsApi } from '../../api/transactions.js';
import { getFriendlyErrorMessage } from '../../utils/errorMessages.js';
import { SkeletonRows } from '../../components/ui/Skeleton.jsx';
import PageShell from './components/PageShell.jsx';
import TransactionDetails from './components/TransactionDetails.jsx';
import { ActivityTable } from './components/WalletTables.jsx';
import Pagination from '../wallet/components/Pagination.jsx';
import SearchField from '../wallet/components/SearchField.jsx';
import SegmentedControl from '../wallet/components/SegmentedControl.jsx';
import {
  getTransaction,
  getTransactionPage,
  normalizeTransaction,
} from './transactionHelpers.js';
import { downloadCsvResponse, exportCsv } from './utils/exportCsv.js';
import './pages.css';

const FILTERS = {
  All: 'all',
  Wallet: 'wallet',
  Beneficiary: 'beneficiary',
};
const LIMIT = 10;

function getTransactionError(error, fallback) {
  if (error?.status === 404) return 'This transaction could not be found.';
  return getFriendlyErrorMessage(error, fallback);
}

export default function TransactionsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryList, setRetryList] = useState(0);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');
  const [selected, setSelected] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState('');
  const [retryDetails, setRetryDetails] = useState(0);

  useEffect(() => {
    const transactionId = location.state?.transactionId;
    if (!transactionId) return;

    setDetailsLoading(true);
    setDetailsError('');
    setSelected({ id: String(transactionId) });
    navigate(`${location.pathname}${location.search}`, { replace: true, state: null });
  }, [location.pathname, location.search, location.state, navigate]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    transactionsApi.list({
      page,
      limit: LIMIT,
      type: FILTERS[filter],
      search: query,
    })
      .then((response) => {
        const result = getTransactionPage(response, page, LIMIT);
        const transactions = result.items.map(normalizeTransaction);
        if (active) {
          setRows(transactions);
          setPagination(result);
        }
      })
      .catch((loadError) => {
        if (active) {
          setRows([]);
          setError(getTransactionError(loadError, 'Unable to load transactions.'));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [filter, page, query, retryList]);

  useEffect(() => {
    if (!selected) return undefined;
    let active = true;
    const optimisticTransaction = selected;
    setDetailsLoading(true);
    setDetailsError('');

    transactionsApi.getById(selected.id)
      .then((response) => {
        const detail = normalizeTransaction({
          ...optimisticTransaction,
          ...getTransaction(response),
        });
        if (active) setSelected(detail);
      })
      .catch((loadError) => {
        if (active) {
          setDetailsError(getTransactionError(loadError, 'Unable to load transaction details.'));
        }
      })
      .finally(() => {
        if (active) setDetailsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [retryDetails, selected?.id]);

  const exportFilters = {
    type: FILTERS[filter],
    search: query,
  };
  const firstItem = pagination.total === 0 ? 0 : (page - 1) * LIMIT + 1;
  const lastItem = Math.min((page - 1) * LIMIT + rows.length, pagination.total);

  const changeFilter = (value) => {
    setFilter(value);
    setPage(1);
  };
  const handleExport = async () => {
    setExporting(true);
    setExportError('');
    try {
      const response = await transactionsApi.exportCsv(exportFilters);
      downloadCsvResponse(response);
    } catch (exportFailure) {
      setExportError(getFriendlyErrorMessage(exportFailure, 'Unable to export the transaction statement.'));
    } finally {
      setExporting(false);
    }
  };
  const openDetails = (transaction) => {
    setDetailsLoading(false);
    setDetailsError('');
    setSelected(transaction);
  };

  return (
    <div className="wallet-destinations transaction-history">
      <PageShell
        title="Transactions"
        breadcrumb={[
          { label: 'Dashboard', onClick: () => navigate('/dashboard') },
          { label: 'Transactions' },
        ]}
        actions={(
          <button
            type="button"
            className="btn btn--primary btn--xl"
            onClick={handleExport}
            disabled={exporting}
            aria-busy={exporting}
          >
            <Upload size={18} aria-hidden="true" />
            {exporting ? 'Exporting…' : 'Export Statement CSV'}
          </button>
        )}
      >
        {exportError && <p className="transaction-history__error" role="alert">{exportError}</p>}
        <section className="panel" aria-labelledby="history-title">
          <div className="panel__head">
            <h2 id="history-title" className="panel__title">Transaction &amp; Splits History</h2>
            <div className="panel__tools">
              <SearchField
                value={query}
                onChange={(value) => {
                  setQuery(value);
                  setPage(1);
                }}
              />
              <SegmentedControl
                variant="outlined"
                label="Filter transaction type"
                options={Object.keys(FILTERS)}
                value={filter}
                onChange={changeFilter}
              />
            </div>
          </div>

          {loading ? (
            <SkeletonRows rows={6} />
          ) : error ? (
            <p className="transaction-history__empty" role="alert">
              {error}{' '}
              <button
                type="button"
                className="breadcrumb__link"
                onClick={() => setRetryList((value) => value + 1)}
              >
                Retry
              </button>
            </p>
          ) : rows.length > 0 ? (
            <ActivityTable
              rows={rows}
              caption="Transaction and splits history"
              onOpen={openDetails}
            />
          ) : (
            <p className="transaction-history__empty" role="status">No transactions found.</p>
          )}

          <div className="panel__foot">
            <span>Showing {firstItem}-{lastItem} of {pagination.total} activity entries</span>
            <Pagination
              page={page}
              totalPages={pagination.totalPages}
              onChange={setPage}
            />
          </div>
        </section>
      </PageShell>

      {selected && (
        <TransactionDetails
          tx={selected}
          loading={detailsLoading}
          error={detailsError}
          onRetry={() => setRetryDetails((value) => value + 1)}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}

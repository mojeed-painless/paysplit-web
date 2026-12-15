import { useEffect, useState } from 'react';
import { ChevronRight, Search, Wallet } from 'lucide-react';
import { transactionsApi } from '../../../api/transactions.js';
import { getFriendlyErrorMessage } from '../../../utils/errorMessages.js';
import { SkeletonRows } from '../../../components/ui/Skeleton.jsx';
import { getTransactionPage, normalizeTransaction } from '../../history/transactionHelpers.js';
import './Activity.css';

const TABS = ['All Transactions', 'Wallets', 'Beneficiaries'];
const FILTERS = ['all', 'wallet', 'beneficiary'];

export default function Activity({ onOpen, onViewAll, emptyPreview = false, refreshKey = 0 }) {
  const [tab, setTab] = useState(0);
  const [query, setQuery] = useState('');
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (emptyPreview) {
      setRows([]);
      setTotal(0);
      setLoading(false);
      setError('');
      return undefined;
    }

    let active = true;
    setLoading(true);
    setError('');
    transactionsApi.list({
      page: 1,
      limit: 5,
      type: FILTERS[tab],
      search: query,
    })
      .then((response) => {
        const page = getTransactionPage(response, 1, 5);
        const normalized = page.items.map((transaction, index) => {
          const item = normalizeTransaction(transaction, index);
          return {
            ...item,
            name: item.destination,
            category: item.category === '—' ? item.typeLabel : item.category,
          };
        });
        if (active) {
          setRows(normalized);
          setTotal(page.total);
        }
      })
      .catch((loadError) => {
        if (active) {
          setRows([]);
          setTotal(0);
          setError(getFriendlyErrorMessage(loadError, 'Unable to load recent activity.'));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [emptyPreview, tab, query, retry, refreshKey]);

  const empty = !loading && !error && rows.length === 0;

  return (
    <section className="activity" aria-labelledby="activity-title">
      <header className="activity__head">
        <h2 id="activity-title" className="activity__title">Recent Activity &amp; Splits</h2>
        <label className="activity__search">
          <Search size={18} strokeWidth={1.75} />
          <input
            type="search"
            placeholder="Search"
            aria-label="Search activity"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <div className="activity__tabs" role="tablist">
          {TABS.map((t, i) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === i}
              className={`activity__tab ${tab === i ? 'activity__tab--active' : ''}`}
              onClick={() => setTab(i)}
            >
              {t}
            </button>
          ))}
        </div>
      </header>

      <div className="activity__table-wrap">
        <table className="activity__table">
          <thead>
            <tr>
              <th className="activity__check" />
              <th>Destination / Rule</th>
              <th>Category</th>
              <th>Date</th>
              <th>Status</th>
              <th>Amount</th>
              <th />
            </tr>
          </thead>
          {!loading && !error && rows.length > 0 && (
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="activity__check" />
                  <td>
                    <span className="activity__dest">
                      <span className="activity__dest-icon"><Wallet size={12} strokeWidth={2} /></span>
                      {r.name}
                    </span>
                  </td>
                  <td><span className="activity__cat">{r.category}</span></td>
                  <td>{r.date}</td>
                  <td>
                    <span className={`pill ${r.statusKey === 'success' ? 'pill--success' : 'pill--danger'}`}>
                      {r.status}
                    </span>
                  </td>
                  <td className={`activity__amount${r.direction === 'out' ? ' activity__amount--out' : ''}`}>{r.amount}</td>
                  <td className="activity__go">
                    <button
                      type="button"
                      className="activity__open"
                      aria-label={`View transaction ${r.reference}`}
                      onClick={() => onOpen(r)}
                    >
                      <ChevronRight size={18} strokeWidth={1.75} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          )}
        </table>
        {loading && <SkeletonRows rows={5} columns={6} />}
        {error && (
          <div className="activity__empty" role="alert">
            <p className="activity__empty-title">Activity unavailable</p>
            <p className="activity__empty-text">{error}</p>
            <button type="button" className="link" onClick={() => setRetry((value) => value + 1)}>
              Retry
            </button>
          </div>
        )}
        {empty && (
          <div className="activity__empty">
            <p className="activity__empty-title">No activity yet</p>
            <p className="activity__empty-text">Recent transactions will appear here.</p>
          </div>
        )}
      </div>

      {!loading && !error && (
        <footer className="activity__foot">
          <span>Showing {rows.length} of {total} activity entries</span>
          <button type="button" className="link" onClick={onViewAll}>
            View Full Ledger <ChevronRight size={14} strokeWidth={1.75} />
          </button>
        </footer>
      )}
    </section>
  );
}

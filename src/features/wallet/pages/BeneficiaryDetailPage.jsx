import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronRight, Copy, Upload } from 'lucide-react';
import { beneficiariesApi } from '../../../api/beneficiaries.js';
import { getFriendlyErrorMessage } from '../../../utils/errorMessages.js';
import { SkeletonRows } from '../../../components/ui/Skeleton.jsx';
import PageShell from '../components/PageShell.jsx';
import DataTable from '../components/DataTable.jsx';
import SearchField from '../components/SearchField.jsx';
import Pagination from '../components/Pagination.jsx';
import MerchantIcon from '../components/MerchantIcon.jsx';
import { getPageData, normalizeTransaction } from '../destinationHelpers.js';
import './pages.css';

const LIMIT = 10;

function copyTextFallback(text) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  try {
    textarea.focus();
    textarea.select();
    if (!document.execCommand('copy')) {
      throw new Error('The browser rejected the clipboard copy request.');
    }
  } finally {
    textarea.remove();
  }
}

async function copyTextToClipboard(text) {
  if (typeof globalThis.navigator?.clipboard?.writeText === 'function') {
    try {
      await globalThis.navigator.clipboard.writeText(text);
      return;
    } catch {
      copyTextFallback(text);
      return;
    }
  }
  copyTextFallback(text);
}

export default function BeneficiaryDetailPage({ beneficiary, onBack, onDashboard }) {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copyFeedback, setCopyFeedback] = useState(null);
  const copyFeedbackTimer = useRef(null);
  const linkedRule = beneficiary.linkedRule || beneficiary.splitRule;

  useEffect(() => () => {
    if (copyFeedbackTimer.current) clearTimeout(copyFeedbackTimer.current);
  }, []);

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await beneficiariesApi.getTransactions(beneficiary.id, {
        page,
        limit: LIMIT,
        search: query,
      });
      const result = getPageData(
        response,
        ['transactions', 'transfers', 'items'],
        'beneficiary transaction',
        page,
        LIMIT,
      );
      setRows(result.items.map(normalizeTransaction));
      setPagination(result);
    } catch (loadError) {
      setRows([]);
      setError(getFriendlyErrorMessage(loadError, 'Unable to load beneficiary transfers.'));
    } finally {
      setLoading(false);
    }
  }, [beneficiary.id, page, query]);

  const copyAccountNumber = async () => {
    if (copyFeedbackTimer.current) clearTimeout(copyFeedbackTimer.current);
    const showFeedback = (message, failed = false) => {
      setCopyFeedback({ message, failed });
      copyFeedbackTimer.current = setTimeout(() => {
        setCopyFeedback(null);
        copyFeedbackTimer.current = null;
      }, 2000);
    };
    if (!beneficiary.accountNumber) {
      showFeedback('Account number is unavailable.', true);
      return;
    }
    try {
      await copyTextToClipboard(String(beneficiary.accountNumber));
      showFeedback('Account number copied.');
    } catch {
      showFeedback('Could not copy account number. Please copy it manually.', true);
    }
  };

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  const columns = [
    { key: 'reference', header: 'Reference', width: 172 },
    { key: 'destination', header: 'Destination', width: 190, render: (row) => (
      <span className="destination"><MerchantIcon tone="red" />{row.destination}</span>
    ) },
    { key: 'category', header: 'Category', width: 105, render: (row) => <span className="tag">{row.category}</span> },
    { key: 'date', header: 'Date', width: 132 },
    { key: 'status', header: 'Status', width: 87, render: (row) => <span className="status">{row.status}</span> },
    { key: 'amount', header: 'Amount', width: 130, render: (row) => <span className="amount--red">{row.amount}</span> },
    { key: 'dl', header: '', width: 40, align: 'right', render: () => <button type="button" className="icon-actions__btn" aria-label="Download receipt" disabled><Upload size={18} /></button> },
  ];

  const firstItem = pagination.total === 0 ? 0 : (page - 1) * LIMIT + 1;
  const lastItem = Math.min((page - 1) * LIMIT + rows.length, pagination.total);

  return (
    <PageShell breadcrumb={[
      { label: 'Dashboard', onClick: onDashboard },
      { label: 'Destinations', onClick: onBack },
      { label: beneficiary.name },
    ]}>
      <div className="detail-head">
        <div className="detail-head__title-wrap">
          <button type="button" className="detail-head__back" aria-label="Back to destinations" onClick={onBack}><ArrowLeft size={22} /></button>
          <h2 className="detail-head__title">{beneficiary.name}</h2>
        </div>
      </div>

      <div className="split">
        <aside className="side">
          <article className="stat">
            <header className="stat__head"><h3>Total Allocated</h3><ChevronRight size={20} aria-hidden="true" /></header>
            <p className="stat__value">{beneficiary.totalAllocated || '—'}</p>
            <p className="stat__sub">Cumulative salary split</p>
          </article>

          <h3 className="side__linked">Linked Rule</h3>
          <div className="rule-card">
            <p className="rule-card__label">Allocation Method &amp; Value</p>
            <p className="rule-card__value">
              {linkedRule?.method || linkedRule?.allocationMethod || 'No linked rule'}
              {linkedRule?.value != null ? ` / ${linkedRule.value}` : ''}
            </p>
            {linkedRule?.updatedAt && (
              <p className="rule-card__foot">
                Last Modified: {new Date(linkedRule.updatedAt).toLocaleDateString('en-NG')}
              </p>
            )}
          </div>

          <div className="account-card">
            <div className="account-card__top">
              <span>Account Number:</span>
              <span className="copy-feedback-wrap">
                <button type="button" aria-label="Copy account number" onClick={copyAccountNumber} disabled={!beneficiary.accountNumber}>
                  <Copy size={20} fill="currentColor" color="#000" />
                </button>
                {copyFeedback && (
                  <span
                    className={`copy-feedback${copyFeedback.failed ? ' copy-feedback--error' : ''}`}
                    role={copyFeedback.failed ? 'alert' : 'status'}
                    aria-live="polite"
                  >
                    {copyFeedback.message}
                  </span>
                )}
              </span>
            </div>
            <p className="account-card__number">{beneficiary.accountNumber || '—'}</p>
            <p className="account-card__label">Account Name:</p>
            <p className="account-card__value">{beneficiary.name || '—'}</p>
            <p className="account-card__label">Bank Name:</p>
            <p className="account-card__value">{beneficiary.bank || '—'}</p>
            <p className="account-card__label">Category</p>
            <p className="account-card__value">{beneficiary.category || '—'}</p>
            <p className="account-card__label">Narration:</p>
            <p className="account-card__value">{beneficiary.narration || '—'}</p>
          </div>
        </aside>

        <section className="panel" aria-labelledby="transfer-title">
          <div className="panel__head">
            <h2 id="transfer-title" className="panel__title">Transfer History</h2>
            <div className="panel__tools">
              <SearchField
                value={query}
                onChange={(value) => {
                  setQuery(value);
                  setPage(1);
                }}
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
          {!loading && !error && rows.length === 0
            ? <p className="destination-empty-state" role="status">No transfers found.</p>
            : <DataTable columns={columns} rows={rows} caption="Transfer history" />}
          <div className="panel__foot">
            <span>Showing {firstItem}-{lastItem} of {pagination.total} transfers</span>
            <Pagination page={page} totalPages={pagination.totalPages} onChange={setPage} />
          </div>
        </section>
      </div>
    </PageShell>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { Pause, Play, Plus, SquarePen, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { splitRulesApi } from '../../api/splitRules.js';
import { getFriendlyErrorMessage } from '../../utils/errorMessages.js';
import { SkeletonRows } from '../../components/ui/Skeleton.jsx';
import ConfirmDialog from '../wallet/components/ConfirmDialog.jsx';
import DataTable from '../wallet/components/DataTable.jsx';
import Pagination from '../wallet/components/Pagination.jsx';
import SearchField from '../wallet/components/SearchField.jsx';
import SegmentedControl from '../wallet/components/SegmentedControl.jsx';
import { getPageData } from '../wallet/destinationHelpers.js';
import AllocationSummary from './components/AllocationSummary.jsx';
import CreateSplitRuleModal from './components/CreateSplitRuleModal.jsx';
import { normalizeSplitRule, normalizeSplitSummary } from './splitHelpers.js';
import './pages.css';
import '../wallet/components/PageShell.css';
import '../wallet/wallet.css';

const RULES_LIMIT = 10;

export default function SplitRulesPage() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [rules, setRules] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [rulesLoading, setRulesLoading] = useState(true);
  const [rulesError, setRulesError] = useState('');
  const [summary, setSummary] = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [summaryError, setSummaryError] = useState('');
  const [reload, setReload] = useState(0);
  const [summaryRetry, setSummaryRetry] = useState(0);
  const [creating, setCreating] = useState(false);
  const [editingRule, setEditingRule] = useState(null);
  const [deletingRule, setDeletingRule] = useState(null);
  const [actionPendingId, setActionPendingId] = useState('');
  const [actionError, setActionError] = useState('');

  const loadRules = useCallback(async (isActive) => {
    setRulesLoading(true);
    setRulesError('');
    try {
      const response = await splitRulesApi.list({
        page,
        limit: RULES_LIMIT,
        status: filter.toLowerCase(),
        search: query,
      });
      const result = getPageData(
        response,
        ['rules', 'splitRules', 'items'],
        'split rule',
        page,
        RULES_LIMIT,
      );
      if (!isActive()) return;
      if (page > result.totalPages && result.totalPages > 0) {
        setPage(result.totalPages);
        return;
      }
      setRules(result.items.map(normalizeSplitRule));
      setPagination(result);
    } catch (loadError) {
      if (!isActive()) return;
      setRules([]);
      setRulesError(getFriendlyErrorMessage(loadError, 'Unable to load split rules.'));
    } finally {
      if (isActive()) setRulesLoading(false);
    }
  }, [filter, page, query]);

  useEffect(() => {
    let active = true;
    loadRules(() => active);
    return () => {
      active = false;
    };
  }, [loadRules, reload]);

  useEffect(() => {
    let active = true;
    setSummaryLoading(true);
    setSummaryError('');

    splitRulesApi.getSummary()
      .then((response) => {
        const result = normalizeSplitSummary(response);
        if (active) setSummary(result);
      })
      .catch((loadError) => {
        if (active) {
          setSummaryError(getFriendlyErrorMessage(loadError, 'Unable to load the salary allocation summary.'));
        }
      })
      .finally(() => {
        if (active) setSummaryLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reload, summaryRetry]);

  const refreshData = () => setReload((current) => current + 1);
  const firstItem = pagination.total === 0 ? 0 : (page - 1) * RULES_LIMIT + 1;
  const lastItem = Math.min((page - 1) * RULES_LIMIT + rules.length, pagination.total);

  const toggleStatus = async (rule) => {
    setActionPendingId(rule.id);
    setActionError('');
    try {
      await splitRulesApi.update(rule.id, {
        status: rule.status === 'paused' ? 'active' : 'paused',
      });
      refreshData();
    } catch (updateError) {
      setActionError(getFriendlyErrorMessage(updateError, 'Unable to update split rule status.'));
    } finally {
      setActionPendingId('');
    }
  };

  const saveRule = async (payload) => {
    if (editingRule) {
      await splitRulesApi.update(editingRule.id, payload);
    } else {
      await splitRulesApi.create(payload);
    }
    setCreating(false);
    setEditingRule(null);
    refreshData();
  };

  const deleteRule = async () => {
    if (!deletingRule) return;
    await splitRulesApi.remove(deletingRule.id);
    setDeletingRule(null);
    refreshData();
  };

  const columns = [
    { key: 'name', header: 'Rule Name', width: 306 },
    { key: 'destination', header: 'Destination', width: 357 },
    { key: 'method', header: 'Method', width: 116 },
    { key: 'date', header: 'Date Created', width: 192 },
    {
      key: 'allocated',
      header: 'Allocated This Month',
      width: 165,
      render: (rule) => <strong className="cell-strong">{rule.allocated}</strong>,
    },
    {
      key: 'action',
      header: 'Action',
      width: 160,
      headAlign: 'left',
      align: 'right',
      render: (rule) => (
        <span className="icon-actions">
          <button
            type="button"
            className="icon-actions__btn"
            aria-label={`${rule.status === 'paused' ? 'Resume' : 'Pause'} ${rule.name}`}
            onClick={() => toggleStatus(rule)}
            disabled={actionPendingId === rule.id}
          >
            {rule.status === 'paused' ? <Play size={18} /> : <Pause size={18} />}
          </button>
          <button
            type="button"
            className="icon-actions__btn"
            aria-label={`Edit ${rule.name}`}
            onClick={() => setEditingRule(rule)}
            disabled={Boolean(actionPendingId)}
          >
            <SquarePen size={18} />
          </button>
          <button
            type="button"
            className="icon-actions__btn icon-actions__btn--danger"
            aria-label={`Delete ${rule.name}`}
            onClick={() => setDeletingRule(rule)}
            disabled={Boolean(actionPendingId)}
          >
            <Trash2 size={18} />
          </button>
        </span>
      ),
    },
  ];

  return (
    <div className="wallet-destinations split-rules">
      <main className="page">
        <header className="page__header">
          <div className="page__heading">
            <h1 className="page__title">Split Rules</h1>
            <nav aria-label="Breadcrumb">
              <ol className="breadcrumb">
                <li className="breadcrumb__item">
                  <button
                    type="button"
                    className="breadcrumb__link"
                    onClick={() => navigate('/dashboard')}
                  >
                    Dashboard
                  </button>
                </li>
                <li className="breadcrumb__item">
                  <span className="breadcrumb__current" aria-current="page">Split Rules</span>
                </li>
              </ol>
            </nav>
          </div>
          <div className="page__actions">
            <button
              type="button"
              className="btn btn--primary btn--xl btn--auto"
              onClick={() => setCreating(true)}
            >
              <Plus size={16} aria-hidden="true" /> Add New Rule
            </button>
          </div>
        </header>

        <section className="page__card">
          <AllocationSummary
            summary={summary}
            loading={summaryLoading}
            error={summaryError}
            onRetry={() => setSummaryRetry((current) => current + 1)}
          />
          {actionError && <p className="split-rules__error" role="alert">{actionError}</p>}
          <section className="panel" aria-labelledby="rules-title">
            <div className="panel__head">
              <h2 id="rules-title" className="panel__title">All Salary Rules</h2>
              <div className="panel__tools">
                <SearchField
                  value={query}
                  onChange={(value) => {
                    setQuery(value);
                    setPage(1);
                  }}
                />
                <SegmentedControl
                  label="Filter rules"
                  options={['All', 'Active', 'Paused']}
                  value={filter}
                  onChange={(value) => {
                    setFilter(value);
                    setPage(1);
                  }}
                />
              </div>
            </div>

            {rulesLoading ? (
              <SkeletonRows rows={5} />
            ) : rulesError ? (
              <p className="split-rules__feedback" role="alert">
                {rulesError}{' '}
                <button type="button" className="breadcrumb__link" onClick={refreshData}>
                  Retry
                </button>
              </p>
            ) : rules.length > 0 ? (
              <DataTable columns={columns} rows={rules} caption="All salary rules" />
            ) : (
              <p className="split-rules__feedback" role="status">No split rules found.</p>
            )}

            <div className="panel__foot">
              <span>Showing {firstItem}-{lastItem} of {pagination.total} activity entries</span>
              <Pagination page={page} totalPages={pagination.totalPages} onChange={setPage} />
            </div>
          </section>
        </section>
      </main>

      {(creating || editingRule) && (
        <CreateSplitRuleModal
          rule={editingRule}
          onClose={() => {
            setCreating(false);
            setEditingRule(null);
          }}
          onSave={saveRule}
        />
      )}

      {deletingRule && (
        <ConfirmDialog
          title="Delete split rule?"
          message={`Delete ${deletingRule.name}? This action cannot be undone.`}
          confirmLabel="Delete split rule"
          onClose={() => setDeletingRule(null)}
          onConfirm={deleteRule}
        />
      )}
    </div>
  );
}

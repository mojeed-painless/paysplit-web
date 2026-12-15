import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useOutletContext } from 'react-router-dom';
import { walletsApi } from '../../api/wallets.js';
import { transactionsApi } from '../../api/transactions.js';
import { splitRulesApi } from '../../api/splitRules.js';
import { setupApi } from '../../api/setup.js';
import { downloadCsvResponse } from '../history/utils/exportCsv.js';
import Activity from './components/Activity.jsx';
import CashFlow from './components/CashFlow.jsx';
import DashboardHero from './components/DashboardHero.jsx';
import { OnboardingModal } from './components/Modals.jsx';
import OnboardingBanner from './components/OnboardingBanner.jsx';
import Partition from './components/Partition.jsx';
import Summary from './components/Summary.jsx';
import SimulateCreditModal from './components/SimulateCreditModal.jsx';
import Wallets from './components/Wallets.jsx';
import { EMPTY } from './data.js';
import { useDashboardData } from '../../hooks/useDashboardData.js';
import { getKycStatusLabel } from '../../utils/kycHelpers.js';
import { formatNaira } from '../../utils/money.js';
import { getCollection, getPageData, normalizeWallet } from '../wallet/destinationHelpers.js';
import { normalizeSplitSummary } from '../split/splitHelpers.js';
import { getNextPaydayDate } from '../../utils/dashboardHelpers.js';
import { getFriendlyErrorMessage } from '../../utils/errorMessages.js';
import { Skeleton } from '../../components/ui/Skeleton.jsx';

function formatRunDate(value) {
  if (!value) return '—';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);

  return new Intl.DateTimeFormat('en-NG', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'Africa/Lagos',
  }).format(date);
}

function getIncomePaydayDay(response) {
  const payload = response?.data ?? response ?? {};
  const candidates = [
    payload?.income,
    payload?.salary,
    payload?.incomeSource,
    payload?.data?.income,
    payload?.data?.salary,
    payload?.data?.incomeSource,
    payload?.result?.income,
    payload?.result?.salary,
    payload?.result?.incomeSource,
    payload?.data,
    payload?.result,
    payload,
  ];
  const income = candidates.find((candidate) =>
    candidate && typeof candidate === 'object' && candidate.paydayDay != null
  );
  const day = Number(income?.paydayDay);
  return Number.isInteger(day) && day >= 1 && day <= 31 ? day : null;
}

function getLagosDate(date) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Lagos',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function getCashFlowRange(days) {
  const to = getLagosDate(new Date());
  const start = new Date(`${to}T12:00:00Z`);
  start.setUTCDate(start.getUTCDate() - days + 1);
  return { from: start.toISOString().slice(0, 10), to };
}

function formatCashFlowRange({ from, to }) {
  const formatter = new Intl.DateTimeFormat('en-NG', {
    day: '2-digit',
    month: 'short',
    timeZone: 'UTC',
  });
  return `${formatter.format(new Date(`${from}T12:00:00Z`))} - ${formatter.format(new Date(`${to}T12:00:00Z`))}`;
}

export default function Dashboard() {
  const { user, openProfile, setSalaryAccount } = useOutletContext();
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const emptyPreview = params.get('state') === 'empty';
  const openCreateWallet = () =>
    navigate('/destination', { state: { openCreateWallet: true } });
  const [modal, setModal] = useState(() => params.get('modal'));
  const [hidden, setHidden] = useState(false);
  const [wallets, setWallets] = useState([]);
  const [walletsLoading, setWalletsLoading] = useState(true);
  const [walletsError, setWalletsError] = useState('');
  const [rangeDays, setRangeDays] = useState(30);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');
  const [simulateCreditOpen, setSimulateCreditOpen] = useState(false);
  const [activityRefreshKey, setActivityRefreshKey] = useState(0);
  const [splitAllocation, setSplitAllocation] = useState(null);
  const [splitAllocationLoading, setSplitAllocationLoading] = useState(true);
  const [splitAllocationError, setSplitAllocationError] = useState('');
  const [splitAllocationRetry, setSplitAllocationRetry] = useState(0);
  const [incomePaydayDay, setIncomePaydayDay] = useState(null);
  const [incomeLoading, setIncomeLoading] = useState(true);
  const [incomeScheduleError, setIncomeScheduleError] = useState('');
  const [incomeRetry, setIncomeRetry] = useState(0);
  const cashFlowRange = getCashFlowRange(rangeDays);
  const loadWallets = useCallback(async () => {
    setWalletsLoading(true);
    setWalletsError('');
    try {
      const response = await walletsApi.list();
      setWallets(
        getCollection(response, ['wallets', 'items'], 'wallet').map(normalizeWallet),
      );
    } catch (loadError) {
      setWalletsError(getFriendlyErrorMessage(loadError, 'Unable to load wallets.'));
    } finally {
      setWalletsLoading(false);
    }
  }, []);
  const {
    summary,
    cashFlow,
    setupProgress,
    salaryAccount,
    loading,
    error,
    refresh,
  } = useDashboardData(cashFlowRange);
  const simulationEnabled =
    import.meta.env.DEV || import.meta.env.VITE_ENABLE_SIMULATION === 'true';
  useEffect(() => {
    loadWallets();
  }, [loadWallets]);
  useEffect(() => {
    let active = true;
    setIncomeLoading(true);
    setIncomeScheduleError('');

    setupApi.getIncome()
      .then((response) => {
        if (active) setIncomePaydayDay(getIncomePaydayDay(response));
      })
      .catch((loadError) => {
        if (active) {
          setIncomePaydayDay(null);
          setIncomeScheduleError(
            getFriendlyErrorMessage(loadError, 'Unable to load your salary payday.'),
          );
        }
      })
      .finally(() => {
        if (active) setIncomeLoading(false);
      });

    return () => {
      active = false;
    };
  }, [incomeRetry]);
  useEffect(() => {
    let active = true;
    setSplitAllocationLoading(true);
    setSplitAllocationError('');

    Promise.all([
      splitRulesApi.getSummary(),
      splitRulesApi.list({ page: 1, limit: 1, status: 'active' }),
    ])
      .then(([summaryResponse, rulesResponse]) => {
        const summaryResult = normalizeSplitSummary(summaryResponse);
        const activeRules = getPageData(
          rulesResponse,
          ['rules', 'splitRules', 'items'],
          'split rule',
          1,
          1,
        );
        if (active) {
          setSplitAllocation({
            allocated: summaryResult.allocated,
            percent: summaryResult.percent,
            activeRulesCount: activeRules.total,
          });
        }
      })
      .catch((loadError) => {
        if (active) {
          setSplitAllocation(null);
          setSplitAllocationError(
            getFriendlyErrorMessage(loadError, 'Unable to load split allocation.'),
          );
        }
      })
      .finally(() => {
        if (active) setSplitAllocationLoading(false);
      });

    return () => {
      active = false;
    };
  }, [splitAllocationRetry]);
  useEffect(() => {
    if (salaryAccount) {
      setSalaryAccount(salaryAccount);
    }
  }, [salaryAccount, setSalaryAccount]);
  const placeholder = loading ? 'Loading…' : 'Unavailable';
  const splitAllocationData = splitAllocation
    ? {
        value: splitAllocation.allocated,
        left: `${splitAllocation.activeRulesCount} Split running`,
        right: splitAllocation.percent == null
          ? '—'
          : `${Number(splitAllocation.percent.toFixed(2))}% of Salary`,
      }
    : {
        value: splitAllocationLoading ? 'Loading…' : 'Unavailable',
        left: '',
        right: '',
      };
  const activeWallets = wallets.filter((wallet) => {
    if (wallet.isActive !== undefined) return Boolean(wallet.isActive);
    const status = String(wallet.status || '').toLowerCase();
    return !status || status === 'active';
  });
  const walletSummaryData = walletsLoading
    ? { value: 'Loading…', left: '', right: '' }
    : walletsError
      ? { value: 'Unavailable', left: '', right: '' }
      : {
          value: formatNaira(wallets.reduce((total, wallet) => total + wallet.balanceKobo, 0)),
          left: `${activeWallets.length} Active wallets`,
          right: `${wallets.filter((wallet) => !wallet.noTarget).length} Target pockets`,
        };
  const expectedNextRun = summary?.nextSplitRunDate ||
    (incomePaydayDay ? getNextPaydayDate(incomePaydayDay) : null);
  const nextRunData = {
    value: expectedNextRun
      ? formatRunDate(expectedNextRun)
      : incomeLoading
        ? 'Loading…'
        : '—',
    left: 'Fund Status:',
    status: summary?.fundStatus || 'Unavailable',
  };
  const handleExport = useCallback(async () => {
    setExporting(true);
    setExportError('');
    try {
      const response = await transactionsApi.exportCsv();
      downloadCsvResponse(response);
    } catch (exportFailure) {
      setExportError(getFriendlyErrorMessage(exportFailure, 'Unable to export the transaction statement.'));
    } finally {
      setExporting(false);
    }
  }, []);
  const refreshAfterSimulatedCredit = async () => {
    await Promise.all([refresh(), loadWallets()]);
    setSplitAllocationRetry((retry) => retry + 1);
    setActivityRefreshKey((key) => key + 1);
  };
  const notification = setupProgress
    ? setupProgress.isComplete
      ? 'Your PaySplit account setup is complete.'
      : `Your account setup is ${setupProgress.percentage}% complete.`
    : summary
      ? 'Your account overview is ready; setup progress is unavailable.'
      : loading
        ? 'Loading your account overview…'
        : 'Your account overview could not be loaded.';
  const onboarding = user.onboarding && typeof user.onboarding === 'object'
    ? user.onboarding
    : {};
  const onboardingSteps = Array.isArray(onboarding.steps) ? onboarding.steps : [];
  const kycStep = onboardingSteps.find((step) =>
    /kyc|verify|identity/i.test(`${step.key || ''} ${step.title || ''}`)
  );
  const kycCompleted =
    setupProgress?.steps?.[1]?.completed === true ||
    getKycStatusLabel(user) === 'Approved' ||
    getKycStatusLabel(onboarding) === 'Approved' ||
    user.kycVerified === true ||
    user.isKycVerified === true ||
    onboarding.kycVerified === true ||
    onboarding.isKycVerified === true ||
    kycStep?.completed === true ||
    kycStep?.done === true;
  const allOnboardingTasksComplete =
    setupProgress?.isComplete === true ||
    (
      setupProgress?.steps?.[0]?.completed === true &&
      kycCompleted &&
      setupProgress?.steps?.[2]?.completed === true
    );
  const summaryData = summary
    ? {
        balance: formatNaira(
          salaryAccount?.balanceKobo ?? summary.salaryAccountBalanceKobo,
        ),
        notification,
        splitAllocation: splitAllocationData,
        totalWallets: walletSummaryData,
        nextRun: nextRunData,
        remaining: formatNaira(summary.partition.remainingKobo),
        remainingPct: `${summary.partition.remainingPercent}% Left`,
        walletsTotal: formatNaira(summary.partition.walletsKobo),
        beneficiariesTotal: formatNaira(summary.partition.beneficiariesKobo),
      }
    : {
        balance: placeholder,
        notification,
        splitAllocation: splitAllocationData,
        totalWallets: walletSummaryData,
        nextRun: nextRunData,
        remaining: placeholder,
        remainingPct: '—',
        walletsTotal: placeholder,
        beneficiariesTotal: placeholder,
      };
  const data = emptyPreview ? EMPTY : summaryData;
  const partitionTotal = summary
    ? summary.partition.remainingKobo +
      summary.partition.walletsKobo +
      summary.partition.beneficiariesKobo
    : 0;
  const walletsFraction = !emptyPreview && partitionTotal > 0
    ? summary.partition.walletsKobo / partitionTotal
    : 0;
  const beneficiariesFraction = !emptyPreview && partitionTotal > 0
    ? summary.partition.beneficiariesKobo / partitionTotal
    : 0;
  const showOnboardingBanner = !allOnboardingTasksComplete && (
    emptyPreview || Boolean(setupProgress && !setupProgress.isComplete)
  );
  const salaryAccountDetails = salaryAccount?.primaryAccount || salaryAccount?.accounts?.[0];
  const summaryAccountDetails = summary?.accountDetails || {};
  const fullName =
    user.fullName ||
    [user.firstName, user.lastName].filter(Boolean).join(' ') ||
    user.name ||
    '—';
  const accountUser = {
    ...user,
    fullName:
      fullName,
    accountNumber:
      salaryAccountDetails?.accountNumber ||
      summaryAccountDetails.accountNumber ||
      user.accountNumber,
    bankName:
      salaryAccountDetails?.bankName ||
      summaryAccountDetails.bankName ||
      user.bankName,
    salaryAccountStatus: salaryAccount?.status || user.salaryAccountStatus,
    fundingAccounts: salaryAccount?.accounts?.length
      ? salaryAccount.accounts
      : user.fundingAccounts,
  };
  const firstName = user.firstName ||
    user.fullName?.trim().split(/\s+/)[0] ||
    user.name?.trim().split(/\s+/)[0] ||
    'there';

  if (loading && !summary) {
    return <Skeleton />;
  }

  return (
    <>
      {error && (
        <div className="dashboard-feedback dashboard-feedback--error" role="alert">
          <span>{error}</span>
          <button type="button" className="dashboard-feedback__retry" onClick={refresh}>
            Retry
          </button>
        </div>
      )}
      {splitAllocationError && (
        <div className="dashboard-feedback dashboard-feedback--error" role="alert">
          <span>{splitAllocationError}</span>
          <button
            type="button"
            className="dashboard-feedback__retry"
            onClick={() => setSplitAllocationRetry((retry) => retry + 1)}
          >
            Retry
          </button>
        </div>
      )}
      {incomeScheduleError && (
        <div className="dashboard-feedback dashboard-feedback--error" role="alert">
          <span>{incomeScheduleError}</span>
          <button
            type="button"
            className="dashboard-feedback__retry"
            onClick={() => setIncomeRetry((retry) => retry + 1)}
          >
            Retry
          </button>
        </div>
      )}
      {exportError && (
        <div className="dashboard-feedback dashboard-feedback--error" role="alert">
          {exportError}
        </div>
      )}
      <div className={modal === 'onboarding' ? 'dashboard-modal-open' : undefined}>
        <DashboardHero
          notification={data.notification}
          firstName={firstName}
          onCreateWallet={openCreateWallet}
          onViewNotification={() => setModal('onboarding')}
          onExport={handleExport}
          exporting={exporting}
        />

        <main className="page__body">
          {showOnboardingBanner && <OnboardingBanner onOpen={() => setModal('onboarding')} />}

          <Summary
            data={data}
            hidden={hidden}
            onToggle={() => setHidden((value) => !value)}
            onViewAccount={() => openProfile(accountUser)}
            onViewSplitRules={() => navigate('/split-rules')}
            onViewWallets={() => navigate('/destination')}
            onSimulateCredit={simulationEnabled ? () => setSimulateCreditOpen(true) : undefined}
            user={accountUser}
          />

          <div className="dash">
            <div className="dash__panel">
              <CashFlow
                total={cashFlow ? formatNaira(cashFlow.totalKobo) : placeholder}
                deltaLabel={cashFlow?.deltaLabel}
                series={emptyPreview ? [] : cashFlow?.series}
                empty={emptyPreview || !cashFlow?.series.length}
                rangeLabel={formatCashFlowRange(cashFlowRange)}
                rangeDays={rangeDays}
                onRangeChange={setRangeDays}
              />
              <Activity
                emptyPreview={emptyPreview}
                refreshKey={activityRefreshKey}
                onOpen={(transaction) => navigate('/transactions', {
                  state: { transactionId: transaction.id },
                })}
                onViewAll={() => navigate('/transactions')}
              />
            </div>
            <div className="dash__side">
              <Partition
                remaining={data.remaining}
                remainingPct={data.remainingPct}
                walletsTotal={data.walletsTotal}
                beneficiariesTotal={data.beneficiariesTotal}
                walletsFraction={walletsFraction}
                beneficiariesFraction={beneficiariesFraction}
                onViewRules={() => navigate('/split-rules')}
                onViewWallets={() => navigate('/destination')}
                onViewBeneficiaries={() => navigate('/destination/beneficiaries')}
              />
              <Wallets
                items={emptyPreview ? [] : wallets.map((wallet) => ({
                  id: wallet.id,
                  name: wallet.name,
                  tag: wallet.category,
                  amount: wallet.balance,
                  icon: wallet.icon,
                  tone: wallet.tone,
                }))}
                onCreateWallet={openCreateWallet}
                loading={walletsLoading && !emptyPreview}
                error={emptyPreview ? '' : walletsError}
                onRetry={loadWallets}
                onViewAll={() => navigate('/destination')}
              />
            </div>
          </div>
        </main>

        {modal === 'onboarding' && (
          <OnboardingModal
            progress={setupProgress}
            user={user}
            onClose={() => setModal(null)}
            onStartKyc={() => navigate('/kyc')}
            onRefreshDashboard={refresh}
          />
        )}
      </div>
      {simulateCreditOpen && (
        <SimulateCreditModal
          onClose={() => setSimulateCreditOpen(false)}
          onSuccess={refreshAfterSimulatedCredit}
        />
      )}
    </>
  );
}

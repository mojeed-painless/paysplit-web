import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useOutletContext } from 'react-router-dom';
import { walletsApi } from '../../api/wallets.js';
import Activity from './components/Activity.jsx';
import CashFlow from './components/CashFlow.jsx';
import DashboardHero from './components/DashboardHero.jsx';
import { OnboardingModal } from './components/Modals.jsx';
import OnboardingBanner from './components/OnboardingBanner.jsx';
import Partition from './components/Partition.jsx';
import Summary from './components/Summary.jsx';
import Wallets from './components/Wallets.jsx';
import { EMPTY } from './data.js';
import { useDashboardData } from '../../hooks/useDashboardData.js';
import { getKycStatusLabel } from '../../utils/kycHelpers.js';
import { formatNaira } from '../../utils/money.js';
import { getCollection, normalizeWallet } from '../wallet/destinationHelpers.js';
import { getFriendlyErrorMessage } from '../../utils/errorMessages.js';

function formatRunDate(value) {
  if (!value) return '—';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);

  return new Intl.DateTimeFormat('en-NG', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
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
  } = useDashboardData();
  useEffect(() => {
    loadWallets();
  }, [loadWallets]);
  useEffect(() => {
    if (salaryAccount) {
      setSalaryAccount(salaryAccount);
    }
  }, [salaryAccount, setSalaryAccount]);
  const placeholder = loading ? 'Loading…' : 'Unavailable';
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
        balance: formatNaira(summary.salaryAccountBalanceKobo),
        notification,
        splitAllocation: {
          value: formatNaira(summary.splitAllocationKobo),
          left: `${summary.activeRulesCount} Split running`,
          right: `${summary.splitAllocationPercent}% of Salary`,
        },
        totalWallets: {
          value: formatNaira(summary.totalInWalletsKobo),
          left: 'Active wallets',
          right: `${summary.targetPocketsCount} Target wallets`,
        },
        nextRun: {
          value: formatRunDate(summary.nextSplitRunDate),
          left: 'Fund Status:',
          status: summary.fundStatus,
        },
        remaining: formatNaira(summary.partition.remainingKobo),
        remainingPct: `${summary.partition.remainingPercent}% Left`,
        walletsTotal: formatNaira(summary.partition.walletsKobo),
        beneficiariesTotal: formatNaira(summary.partition.beneficiariesKobo),
      }
    : {
        balance: placeholder,
        notification,
        splitAllocation: { value: placeholder, left: 'Split allocation', right: '' },
        totalWallets: { value: placeholder, left: 'Active wallets', right: '' },
        nextRun: { value: placeholder, left: 'Fund Status:', status: '' },
        remaining: placeholder,
        remainingPct: '—',
        walletsTotal: placeholder,
        beneficiariesTotal: placeholder,
      };
  const data = emptyPreview ? EMPTY : summaryData;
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
  const firstName = user.firstName || user.name || 'there';

  return (
    <>
      {loading && !summary && (
        <p className="dashboard-feedback" role="status">Loading dashboard data…</p>
      )}
      {error && (
        <div className="dashboard-feedback dashboard-feedback--error" role="alert">
          <span>{error}</span>
          <button type="button" className="dashboard-feedback__retry" onClick={refresh}>
            Retry
          </button>
        </div>
      )}
      <div className={modal === 'onboarding' ? 'dashboard-modal-open' : undefined}>
        <DashboardHero
          notification={data.notification}
          firstName={firstName}
          onCreateWallet={openCreateWallet}
        />

        <main className="page__body">
          {showOnboardingBanner && <OnboardingBanner onOpen={() => setModal('onboarding')} />}

          <Summary
            data={data}
            hidden={hidden}
            onToggle={() => setHidden((value) => !value)}
            onViewAccount={() => openProfile(accountUser)}
            user={accountUser}
          />

          <div className="dash">
            <div className="dash__panel">
              <CashFlow
                total={cashFlow ? formatNaira(cashFlow.totalKobo) : placeholder}
                deltaLabel={cashFlow?.deltaLabel}
                series={emptyPreview ? [] : cashFlow?.series}
                empty={emptyPreview || !cashFlow?.series.length}
              />
              <Activity rows={[]} unavailable={!emptyPreview} />
            </div>
            <div className="dash__side">
              <Partition
                remaining={data.remaining}
                remainingPct={data.remainingPct}
                walletsTotal={data.walletsTotal}
                beneficiariesTotal={data.beneficiariesTotal}
                empty={emptyPreview}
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
    </>
  );
}

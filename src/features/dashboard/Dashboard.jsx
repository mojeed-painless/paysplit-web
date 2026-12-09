import { useState } from 'react';
import { useLocation, useNavigate, useOutletContext } from 'react-router-dom';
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
import { formatNaira } from '../../utils/money.js';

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
  const { user, openProfile } = useOutletContext();
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const emptyPreview = params.get('state') === 'empty';
  const [modal, setModal] = useState(() => params.get('modal'));
  const [hidden, setHidden] = useState(false);
  const {
    summary,
    cashFlow,
    setupProgress,
    loading,
    error,
    refresh,
  } = useDashboardData();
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
  const showOnboardingBanner =
    emptyPreview || Boolean(setupProgress && !setupProgress.isComplete);
  const accountUser = summary
    ? {
        ...user,
        fullName: summary.accountDetails.accountName || user.fullName,
        accountNumber: summary.accountDetails.accountNumber || user.accountNumber,
        bankName: summary.accountDetails.bankName || user.bankName,
      }
    : user;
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
        <DashboardHero notification={data.notification} firstName={firstName} />

        <main className="page__body">
          {showOnboardingBanner && <OnboardingBanner onOpen={() => setModal('onboarding')} />}

          <Summary
            data={data}
            hidden={hidden}
            onToggle={() => setHidden((value) => !value)}
            onViewAccount={() => openProfile(summary?.accountDetails)}
            user={accountUser}
          />

          <div className="dash">
            <div className="dash__panel">
              <CashFlow
                total={cashFlow ? formatNaira(cashFlow.totalKobo) : placeholder}
                deltaLabel={cashFlow?.deltaLabel}
                series={emptyPreview ? [] : cashFlow?.series}
                empty={emptyPreview || !cashFlow?.series.length}
                loading={loading && !cashFlow}
                unavailable={!emptyPreview && !cashFlow && !loading}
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
                items={[]}
                unavailable={
                  !emptyPreview && (!summary || summary.activeWalletsCount > 0)
                }
              />
            </div>
          </div>
        </main>

        {modal === 'onboarding' && (
          <OnboardingModal
            progress={setupProgress}
            onClose={() => setModal(null)}
            onStartKyc={() => navigate('/kyc')}
          />
        )}
      </div>
    </>
  );
}

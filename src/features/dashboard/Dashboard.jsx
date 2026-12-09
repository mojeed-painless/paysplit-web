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
import { EMPTY, FUNDED } from './data.js';

export default function Dashboard() {
  const { user, openProfile } = useOutletContext();
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const isEmpty = params.get('state') === 'empty';
  const [modal, setModal] = useState(() => params.get('modal'));
  const [hidden, setHidden] = useState(false);
  const data = isEmpty ? EMPTY : FUNDED;
  const firstName = user.firstName || user.name || 'there';

  return (
    <div className={modal === 'onboarding' ? 'dashboard-modal-open' : undefined}>
      <DashboardHero notification={data.notification} firstName={firstName} />

      <main className="page__body">
        {isEmpty && <OnboardingBanner onOpen={() => setModal('onboarding')} />}

        <Summary
          data={data}
          hidden={hidden}
          onToggle={() => setHidden((value) => !value)}
          onViewAccount={openProfile}
          user={user}
        />

        <div className="dash">
          <div className="dash__panel">
            <CashFlow total={data.chartTotal} empty={isEmpty} tooltip={FUNDED.tooltip} />
            <Activity rows={isEmpty ? [] : FUNDED.activity} />
          </div>
          <div className="dash__side">
            <Partition
              remaining={data.remaining}
              remainingPct={data.remainingPct}
              walletsTotal={data.walletsTotal}
              beneficiariesTotal={data.beneficiariesTotal}
              empty={isEmpty}
            />
            <Wallets items={isEmpty ? [] : FUNDED.wallets} />
          </div>
        </div>
      </main>

      {modal === 'onboarding' && (
        <OnboardingModal
          onClose={() => setModal(null)}
          onStartKyc={() => navigate('/kyc')}
        />
      )}
    </div>
  );
}

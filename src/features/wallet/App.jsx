import { useCallback, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { beneficiariesApi } from '../../api/beneficiaries.js';
import { walletsApi } from '../../api/wallets.js';
import { getFriendlyErrorMessage } from '../../utils/errorMessages.js';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import BeneficiariesPage from './pages/BeneficiariesPage.jsx';
import BeneficiaryDetailPage from './pages/BeneficiaryDetailPage.jsx';
import WalletDetailPage from './pages/WalletDetailPage.jsx';
import WalletsPage from './pages/WalletsPage.jsx';
import { getEntity, normalizeBeneficiary, normalizeWallet } from './destinationHelpers.js';
import './wallet.css';

function WalletDetailRoute() {
  const { walletId } = useParams();
  const navigate = useNavigate();
  const [wallet, setWallet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadWallet = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await walletsApi.getById(walletId);
      setWallet(normalizeWallet(getEntity(response, ['wallet'], 'wallet')));
      return true;
    } catch (loadError) {
      setError(getFriendlyErrorMessage(loadError, 'Unable to load this wallet.'));
      return false;
    } finally {
      setLoading(false);
    }
  }, [walletId]);

  useEffect(() => {
    loadWallet();
  }, [loadWallet]);

  if (loading) return <main className="page"><Skeleton variant="detail" /></main>;
  if (error) {
    return (
      <main className="page">
        <p role="alert">{error}</p>
        <button type="button" className="breadcrumb__link" onClick={loadWallet}>Retry</button>
      </main>
    );
  }
  return wallet
    ? (
      <WalletDetailPage
        wallet={wallet}
        onBack={() => navigate('/destination')}
        onDashboard={() => navigate('/dashboard')}
        onRefreshWallet={loadWallet}
        onDeleted={() => navigate('/destination')}
      />
    )
    : <Navigate to="/destination" replace />;
}

function BeneficiaryDetailRoute() {
  const { beneficiaryId } = useParams();
  const navigate = useNavigate();
  const [beneficiary, setBeneficiary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadBeneficiary = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await beneficiariesApi.getById(beneficiaryId);
      setBeneficiary(normalizeBeneficiary(
        getEntity(response, ['beneficiary'], 'beneficiary'),
      ));
      return true;
    } catch (loadError) {
      setError(getFriendlyErrorMessage(loadError, 'Unable to load this beneficiary.'));
      return false;
    } finally {
      setLoading(false);
    }
  }, [beneficiaryId]);

  useEffect(() => {
    loadBeneficiary();
  }, [loadBeneficiary]);

  if (loading) return <main className="page"><Skeleton variant="detail" /></main>;
  if (error) {
    return (
      <main className="page">
        <p role="alert">{error}</p>
        <button type="button" className="breadcrumb__link" onClick={loadBeneficiary}>Retry</button>
      </main>
    );
  }
  if (!beneficiary) return <Navigate to="/destination/beneficiaries" replace />;

  return (
    <BeneficiaryDetailPage
      beneficiary={beneficiary}
      onBack={() => navigate('/destination/beneficiaries')}
      onDashboard={() => navigate('/dashboard')}
    />
  );
}

export default function DestinationsApp() {
  const navigate = useNavigate();
  const onTab = (tab) =>
    navigate(tab === 'Beneficiary' ? '/destination/beneficiaries' : '/destination');
  const onDashboard = () => navigate('/dashboard');

  return (
    <div className="wallet-destinations">
      <Routes>
        <Route
          index
          element={(
            <WalletsPage
              onTab={onTab}
              onDashboard={onDashboard}
              onViewWallet={(wallet) =>
                navigate(`/destination/wallets/${encodeURIComponent(wallet.id)}`, { state: { wallet } })
              }
            />
          )}
        />
        <Route
          path="beneficiaries"
          element={(
            <BeneficiariesPage
              onTab={onTab}
              onDashboard={onDashboard}
              onViewBeneficiary={(beneficiary) =>
                navigate(
                  `/destination/beneficiaries/${encodeURIComponent(beneficiary.id)}`,
                  { state: { beneficiary } },
                )
              }
            />
          )}
        />
        <Route path="wallets/:walletId" element={<WalletDetailRoute />} />
        <Route path="beneficiaries/:beneficiaryId" element={<BeneficiaryDetailRoute />} />
        <Route path="*" element={<Navigate to="/destination" replace />} />
      </Routes>
    </div>
  );
}

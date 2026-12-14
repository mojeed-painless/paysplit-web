import { useMemo, useState } from 'react';
import { NavContext } from './NavContext.js';
import WalletsPage from './pages/WalletsPage.jsx';
import BeneficiariesPage from './pages/BeneficiariesPage.jsx';
import WalletDetailPage from './pages/WalletDetailPage.jsx';
import BeneficiaryDetailPage from './pages/BeneficiaryDetailPage.jsx';
import TransactionsPage from './pages/TransactionsPage.jsx';
import SplitRulesPage from './pages/SplitRulesPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';

export default function App() {
  const [view, setView] = useState({ name: 'wallets' });
  const toList = (tab) => setView({ name: tab === 'Beneficiary' ? 'beneficiaries' : 'wallets' });

  const nav = useMemo(() => ({
    navigate: (label) => {
      if (label === 'Transactions') setView({ name: 'transactions' });
      if (label === 'Destination') setView({ name: 'wallets' });
      if (label === 'Split Rules') setView({ name: 'splitRules' });
      if (label === 'Profile') setView({ name: 'profile' });
    },
  }), []);

  let page;
  switch (view.name) {
    case 'profile':
      page = <ProfilePage />;
      break;
    case 'splitRules':
      page = <SplitRulesPage />;
      break;
    case 'transactions':
      page = <TransactionsPage />;
      break;
    case 'beneficiaries':
      page = <BeneficiariesPage onTab={toList} onViewBeneficiary={() => setView({ name: 'beneficiaryDetail' })} />;
      break;
    case 'walletDetail':
      page = <WalletDetailPage wallet={view.wallet} onBack={() => setView({ name: 'wallets' })} />;
      break;
    case 'beneficiaryDetail':
      page = <BeneficiaryDetailPage onBack={() => setView({ name: 'beneficiaries' })} />;
      break;
    default:
      page = <WalletsPage onTab={toList} onViewWallet={(wallet) => setView({ name: 'walletDetail', wallet })} />;
  }
  return <NavContext.Provider value={nav}>{page}</NavContext.Provider>;
}

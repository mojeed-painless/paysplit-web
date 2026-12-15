import { useEffect, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { usersApi } from '../../api/users.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { ProfileModal, SignOutModal } from '../../features/dashboard/components/Modals.jsx';
import AppNavbar from './AppNavbar.jsx';
import { getAccountTier } from '../../utils/accountHelpers.js';
import { getFriendlyErrorMessage } from '../../utils/errorMessages.js';
import '../../features/dashboard/dashboard-tokens.css';
import '../../features/dashboard/dashboard-base.css';
import '../../features/dashboard/Dashboard.css';

export default function MainLayout() {
  const { user: authUser, onboarding, logout } = useAuth();
  const navigate = useNavigate();
  const [modal, setModal] = useState(null);
  const [profileAccountDetails, setProfileAccountDetails] = useState(null);
  const [salaryAccount, setSalaryAccount] = useState(null);
  const [profileTier, setProfileTier] = useState(null);
  const [profileTierError, setProfileTierError] = useState('');
  const authProfile = authUser?.user || authUser?.data?.user || authUser || {};
  const user = {
    ...authProfile,
    onboarding: onboarding ?? authProfile.onboarding,
  };
  const openProfile = (accountDetails) => {
    setProfileAccountDetails(accountDetails || null);
    setModal('profile');
  };
  const closeProfile = () => {
    setProfileAccountDetails(null);
    setProfileTier(null);
    setProfileTierError('');
    setModal(null);
  };

  useEffect(() => {
    if (modal !== 'profile') return undefined;

    let active = true;
    setProfileTierError('');
    usersApi.getProfile()
      .then((response) => {
        if (!active) return;
        const tier = getAccountTier(response);
        if (tier !== undefined) setProfileTier(tier);
      })
      .catch((error) => {
        if (active) {
          setProfileTier(null);
          setProfileTierError(getFriendlyErrorMessage(error, 'Unable to load your account tier.'));
        }
      });

    return () => {
      active = false;
    };
  }, [modal]);
  const account = salaryAccount?.primaryAccount || salaryAccount?.accounts?.[0];
  const detailAccounts = profileAccountDetails?.fundingAccounts;
  const profileUser = {
    ...user,
    fullName:
      profileAccountDetails?.fullName ||
      user.fullName ||
      [user.firstName, user.lastName].filter(Boolean).join(' ') ||
      user.name ||
      profileAccountDetails?.accountName ||
      account?.accountName,
    accountNumber:
      profileAccountDetails?.accountNumber ||
      account?.accountNumber ||
      user.accountNumber,
    bankName:
      profileAccountDetails?.bankName ||
      account?.bankName ||
      user.bankName,
    salaryAccountStatus:
      profileAccountDetails?.salaryAccountStatus ||
      salaryAccount?.status ||
      user.salaryAccountStatus,
    fundingAccounts: detailAccounts?.length
      ? detailAccounts
      : salaryAccount?.accounts?.length
        ? salaryAccount.accounts
        : user.fundingAccounts,
    tier: profileTier ?? user.tier,
  };

  const handleSignOut = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  return (
    <div className={`page dashboard-app app-shell${modal ? ' page--blurred' : ''}`}>
      <AppNavbar user={user} onProfileClick={() => openProfile()} />
      <div className="app-shell__outlet">
        <Outlet context={{ user, profileUser, openProfile, setSalaryAccount, salaryAccount }} />
      </div>

      {modal === 'profile' && (
        <ProfileModal
          user={profileUser}
          tierError={profileTierError}
          onClose={closeProfile}
          onLogout={() => setModal('signout')}
          onViewProfile={() => {
            closeProfile();
            navigate('/settings/profile');
          }}
        />
      )}
      {modal === 'signout' && (
        <SignOutModal onClose={closeProfile} onConfirm={handleSignOut} />
      )}
    </div>
  );
}

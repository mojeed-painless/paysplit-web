import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { ProfileModal, SignOutModal } from '../../features/dashboard/components/Modals.jsx';
import AppNavbar from './AppNavbar.jsx';
import '../../features/dashboard/dashboard-tokens.css';
import '../../features/dashboard/dashboard-base.css';
import '../../features/dashboard/Dashboard.css';

export default function MainLayout() {
  const { user: authUser, logout } = useAuth();
  const navigate = useNavigate();
  const [modal, setModal] = useState(null);
  const user = authUser?.user || authUser?.data?.user || authUser || {};

  const handleSignOut = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  return (
    <div className={`page dashboard-app app-shell${modal ? ' page--blurred' : ''}`}>
      <AppNavbar user={user} onProfileClick={() => setModal('profile')} />
      <div className="app-shell__outlet">
        <Outlet context={{ user, openProfile: () => setModal('profile') }} />
      </div>

      {modal === 'profile' && (
        <ProfileModal
          user={user}
          onClose={() => setModal(null)}
          onLogout={() => setModal('signout')}
        />
      )}
      {modal === 'signout' && (
        <SignOutModal onClose={() => setModal(null)} onConfirm={handleSignOut} />
      )}
    </div>
  );
}

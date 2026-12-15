import { useState } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import Navbar from './components/layout/Navbar.jsx';
import MainLayout from './components/layout/MainLayout.jsx';
import Hero from './features/landing/Hero.jsx';
import AuthLogin from './features/auth/Login.jsx';
import AuthSignup from './features/auth/Signup.jsx';
import VerifyEmail from './features/auth/VerifyEmail.jsx';
import SetPassword from './features/auth/SetPassword.jsx';
import Welcome from './features/auth/Welcome.jsx';
import KycStepper from './features/kyc/KycStepper.jsx';
import Dashboard from './features/dashboard/Dashboard.jsx';
import TransactionsPage from './features/history/TransactionsPage.jsx';
import DestinationsApp from './features/wallet/App.jsx';
import SplitRulesPage from './features/split/SplitRulesPage.jsx';
import ProfilePage from './features/settings/ProfilePage.jsx';
import { useAuth } from './context/AuthContext.jsx';
import { Skeleton } from './components/ui/Skeleton.jsx';
import './styles/app.css';

function RequireAuth() {
  const { isAuthenticated, loadingUser } = useAuth();

  if (loadingUser) {
    return (
      <main className="auth-route-status">
        <Skeleton variant="page" />
      </main>
    );
  }

  return isAuthenticated ? <Outlet /> : <Navigate to="/" replace />;
}

function LandingPage({ showWelcome = false }) {
  const [step, setStep] = useState('closed');
  const [signupDetails, setSignupDetails] = useState(null);
  const [setupToken, setSetupToken] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const close = () => setStep('closed');
  const welcomeUser = location.state?.user?.user || location.state?.user?.data?.user || location.state?.user;
  const welcomeName = welcomeUser?.firstName || welcomeUser?.name || 'there';

  return (
    <div className="page landing-page">
      <Navbar onLogin={() => setStep('login')} onGetStarted={() => setStep('signup')} />
      <main>
        <Hero />
      </main>

      {step === 'login' && (
        <AuthLogin
          onClose={close}
          onSubmit={() => navigate('/dashboard')}
          onSwitch={() => setStep('signup')}
        />
      )}
      {step === 'signup' && (
        <AuthSignup
          onClose={close}
          onSubmit={(details) => {
            setSignupDetails(details);
            setStep('verify');
          }}
          onSwitch={() => setStep('login')}
        />
      )}
      {step === 'verify' && (
        <VerifyEmail
          email={signupDetails?.email}
          onClose={close}
          onSubmit={(token) => {
            setSetupToken(token);
            setStep('set-password');
          }}
        />
      )}
      {step === 'set-password' && (
        <SetPassword
          setupToken={setupToken}
          onClose={close}
          onComplete={(user) =>
            navigate('/welcome', { state: { user: user || signupDetails } })
          }
        />
      )}
      {showWelcome && (
        <Welcome
          name={welcomeName}
          onClose={() => navigate('/', { replace: true })}
          onDashboard={() => navigate('/dashboard')}
          onKyc={() => navigate('/kyc')}
        />
      )}
    </div>
  );
}

function KycPage() {
  const navigate = useNavigate();
  return <KycStepper onComplete={() => navigate('/dashboard')} />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route element={<RequireAuth />}>
        <Route path="/welcome" element={<LandingPage showWelcome />} />
        <Route element={<MainLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/transactions" element={<TransactionsPage />} />
          <Route path="/split-rules" element={<SplitRulesPage />} />
          <Route path="/settings/profile" element={<ProfilePage />} />
          <Route path="/kyc" element={<KycPage />} />
          <Route path="/destination/*" element={<DestinationsApp />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

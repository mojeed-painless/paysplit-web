import { useState } from 'react';
import { Link } from 'react-router-dom';
import ApprovedModal from './components/ApprovedModal/ApprovedModal.jsx';
import IdentityStep from './components/IdentityStep/IdentityStep.jsx';
import LivenessStep from './components/LivenessStep/LivenessStep.jsx';
import OtpModal from './components/OtpModal/OtpModal.jsx';
import ProfileStep from './components/ProfileStep/ProfileStep.jsx';
import Stepper from './components/Stepper/Stepper.jsx';
import './styles/tokens.css';
import './styles/fields.css';
import './styles/modal.css';
import './KycPage.css';
import './components/Stepper/Stepper.css'

const INITIAL = {
  country: 'Nigeria',
  phone: '803 456 7890',
  region: 'ng',
  idMethod: 'bvn',
  idNumber: '',
  docType: 'passport',
};

export default function KycPage({ onComplete = () => {} }) {
  const [step, setStep] = useState(0);
  const [data, setData] = useState(INITIAL);
  const [otp, setOtp] = useState('');
  const [showOtp, setShowOtp] = useState(false);
  const [approved, setApproved] = useState(false);

  const patch = (p) => setData((d) => ({ ...d, ...p }));
  const next = () => setStep((s) => Math.min(s + 1, 2));
  const prev = () => setStep((s) => Math.max(s - 1, 0));

  return (
    <div className="kyc__page">
      <main className="kyc__main">
        <header className="kyc__heading">
          <h1 className="kyc__title">Complete KYC</h1>
          <nav className="kyc__breadcrumb" aria-label="Breadcrumb">
            <Link to="/dashboard">Dashboard</Link> <span aria-hidden="true">/</span> <span>Onboarding</span>
          </nav>
        </header>

        <div className="kyc__layout">
          <Stepper current={step} />

          {step === 0 && (
            <ProfileStep data={data} onChange={patch} onNext={next} onPrevious={prev} onSkip={next} />
          )}
          {step === 1 && (
            <IdentityStep
              data={data}
              onChange={patch}
              onSubmitBvn={() => setShowOtp(true)}
              onSubmitDoc={next}
              onPrevious={prev}
              onSkip={next}
            />
          )}
          {step === 2 && (
            <LivenessStep onCapture={() => setApproved(true)} onPrevious={prev} onSkip={next} />
          )}
        </div>
      </main>

      {showOtp && (
        <OtpModal
          phoneTail={data.phone.replace(/\D/g, '').slice(-2) || '78'}
          code={otp}
          onCodeChange={setOtp}
          onResend={() => setOtp('')}
          onClose={() => setShowOtp(false)}
          onVerify={() => {
            setShowOtp(false);
            next();
          }}
        />
      )}

      {approved && <ApprovedModal onContinue={() => { setApproved(false); onComplete(); }} />}
    </div>
  );
}

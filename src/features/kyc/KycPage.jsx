import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ApprovedModal from './components/ApprovedModal/ApprovedModal.jsx';
import IdentityStep from './components/IdentityStep/IdentityStep.jsx';
import LivenessStep from './components/LivenessStep/LivenessStep.jsx';
import ProfileStep from './components/ProfileStep/ProfileStep.jsx';
import Stepper from './components/Stepper/Stepper.jsx';
import { useKycFlow } from '../../hooks/useKycFlow.js';
import {
  getKycStepIndex,
  normalizeKycCountries,
  validateKycImageFile,
  validateNigeriaIdNumber,
} from '../../utils/kycHelpers.js';
import './styles/tokens.css';
import './styles/fields.css';
import './styles/modal.css';
import './KycPage.css';
import './components/Stepper/Stepper.css'

const INITIAL = {
  countryCode: 'NG',
  phone: '803 456 7890',
  region: 'ng',
  idMethod: 'bvn',
  idNumber: '',
  docType: 'passport',
  frontFile: null,
};

export default function KycPage({ onComplete = () => {} }) {
  const {
    countries,
    statusData,
    currentStep,
    loading,
    submitting,
    error,
    clearError,
    refresh,
    submitProfile,
    submitNigeriaIdentity,
    submitInternationalIdentity,
    submitLiveness,
  } = useKycFlow();
  const [step, setStep] = useState(0);
  const [data, setData] = useState(INITIAL);
  const [selfieFile, setSelfieFile] = useState(null);
  const [formError, setFormError] = useState('');
  const [approved, setApproved] = useState(false);
  const isBusy = loading || submitting;

  useEffect(() => {
    const serverStep = getKycStepIndex(currentStep);
    if (serverStep !== null) {
      setStep(serverStep);
    }
  }, [currentStep]);

  useEffect(() => {
    if (!countries.length) {
      return;
    }

    const countryOptions = normalizeKycCountries(countries);
    setData((current) => (
      countryOptions.some((country) => country.countryCode === current.countryCode)
        ? current
        : { ...current, countryCode: countryOptions[0].countryCode }
    ));
  }, [countries]);

  const patch = (changes) => {
    clearError();
    setFormError('');
    setData((current) => ({ ...current, ...changes }));
  };
  const next = () => setStep((s) => Math.min(s + 1, 2));
  const prev = () => setStep((s) => Math.max(s - 1, 0));

  const runRequest = async (request, nextStep) => {
    clearError();
    setFormError('');
    try {
      await request();
      setStep(nextStep);
      return true;
    } catch {
      // useKycFlow exposes request failures through its error state.
      return false;
    }
  };

  const saveProfile = () => {
    if (!data.phone.trim()) {
      setFormError('Enter your mobile phone number.');
      return;
    }

    return runRequest(
      () => submitProfile({ countryCode: data.countryCode, phoneNumber: data.phone }),
      1
    );
  };

  const verifyNigeriaIdentity = () => {
    const validationError = validateNigeriaIdNumber(data.idNumber);
    if (validationError) {
      setFormError(validationError);
      return;
    }

    return runRequest(
      () => submitNigeriaIdentity({ method: data.idMethod, idNumber: data.idNumber }),
      2
    );
  };

  const verifyInternationalIdentity = () => {
    const validationError = validateKycImageFile(data.frontFile, {
      label: 'Front of document',
    });
    if (validationError) {
      setFormError(validationError);
      return;
    }

    return runRequest(
      () => submitInternationalIdentity({
        documentType: data.docType === 'license' ? 'drivers_license' : data.docType,
        front: data.frontFile,
      }),
      2
    );
  };

  const verifyLiveness = (file) => {
    const validationError = validateKycImageFile(file, { label: 'Selfie' });
    if (validationError) {
      setFormError(validationError);
      return;
    }

    return runRequest(
      () => submitLiveness(file),
      2
    ).then((succeeded) => {
      if (succeeded) {
        setApproved(true);
      }
    });
  };

  return (
    <div className="kyc__page">
      <main className="kyc__main">
        <header className="kyc__heading">
          <h1 className="kyc__title">Complete KYC</h1>
          <nav className="kyc__breadcrumb" aria-label="Breadcrumb">
            <Link to="/dashboard">Dashboard</Link> <span aria-hidden="true">/</span> <span>Onboarding</span>
          </nav>
        </header>

        {loading && <p className="kyc__feedback" role="status">Loading verification details…</p>}
        {(formError || error) && (
          <div className="kyc__feedback kyc__feedback--error" role="alert">
            <span>{formError || error}</span>
            {error && statusData === null && (
              <button type="button" onClick={refresh} disabled={isBusy}>
                Retry loading
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setFormError('');
                clearError();
              }}
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="kyc__layout">
          <Stepper current={step} />

          {step === 0 && (
            <ProfileStep
              data={data}
              countries={countries}
              submitting={isBusy}
              onChange={patch}
              onNext={saveProfile}
              onPrevious={prev}
              onSkip={next}
            />
          )}
          {step === 1 && (
            <IdentityStep
              data={data}
              submitting={isBusy}
              onChange={patch}
              onSubmitBvn={verifyNigeriaIdentity}
              onSubmitDoc={verifyInternationalIdentity}
              onPrevious={prev}
              onSkip={next}
            />
          )}
          {step === 2 && (
            <LivenessStep
              selfieFile={selfieFile}
              submitting={isBusy}
              onSelectSelfie={(file) => {
                clearError();
                setFormError('');
                setSelfieFile(file);
              }}
              onCapture={verifyLiveness}
              onPrevious={prev}
              onSkip={next}
            />
          )}
        </div>
      </main>

      {approved && <ApprovedModal onContinue={() => { setApproved(false); onComplete(); }} />}
    </div>
  );
}

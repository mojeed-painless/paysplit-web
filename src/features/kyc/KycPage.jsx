import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { getKycCurrentStepIndex, getKycErrorMessage, getKycStatusLabel, validateKycImageFile, validateNigeriaIdNumber } from '../../utils/kycHelpers.js';
import { useKycFlow } from '../../hooks/useKycFlow.js';
import ApprovedModal from './components/ApprovedModal/ApprovedModal.jsx';
import IdentityStep from './components/IdentityStep/IdentityStep.jsx';
import LivenessStep from './components/LivenessStep/LivenessStep.jsx';
import ProfileStep from './components/ProfileStep/ProfileStep.jsx';
import Stepper from './components/Stepper/Stepper.jsx';
import './styles/tokens.css';
import './styles/fields.css';
import './styles/modal.css';
import './KycPage.css';
import './components/Stepper/Stepper.css';

const INITIAL = {
  countryCode: 'NG',
  phoneNumber: '',
  idMethod: 'bvn',
  idNumber: '',
  docType: 'passport',
  frontFile: null,
  backFile: null,
};

function getCountryCode(country) {
  return String(
    country?.countryCode ||
    country?.country_code ||
    country?.code ||
    country?.iso2 ||
    country?.isoCode ||
    country?.iso_code ||
    country?.iso_3166_1_alpha_2 ||
    ''
  )
    .trim()
    .toUpperCase();
}

function normalizeOption(option) {
  const value = typeof option === 'string'
    ? option
    : option?.method || option?.documentType || option?.value || option?.code || option?.id || '';
  const normalized = String(value).trim().toLowerCase().replace(/[\s-]+/g, '_');
  return normalized === 'license' || normalized === 'driver_license'
    ? 'drivers_license'
    : normalized;
}

function getCountryDocuments(country) {
  const documents = country?.documentTypes
    || country?.document_types
    || country?.allowedDocumentTypes
    || country?.allowed_document_types
    || country?.supportedDocuments
    || country?.supported_documents;
  return Array.isArray(documents)
    ? documents.map(normalizeOption)
    : ['passport', 'drivers_license'];
}

function getProfile(statusData) {
  return statusData?.profile || statusData?.profileDetails || statusData?.kycProfile || {};
}

function getProviderMessage(statusData) {
  const message = statusData?.nextAction
    || statusData?.actionRequired?.message
    || statusData?.message
    || '';
  return typeof message === 'string' ? message : '';
}

function getResumeStep(statusData) {
  const step = getKycCurrentStepIndex(statusData);
  if (step !== null) return step;
  const status = getKycStatusLabel(statusData);
  return ['Action required', 'Rejected', 'Re-verification required'].includes(status) ? 1 : 0;
}

export default function KycPage({ onComplete = () => {} }) {
  const { user, refreshUser } = useAuth();
  const kyc = useKycFlow();
  const initialStatusHandled = useRef(false);
  const [step, setStep] = useState(0);
  const [data, setData] = useState(() => ({
    ...INITIAL,
    phoneNumber: String(user?.phoneNumber || user?.phone || ''),
    countryCode: String(user?.countryCode || INITIAL.countryCode).toUpperCase(),
  }));
  const [approved, setApproved] = useState(false);
  const [pendingReview, setPendingReview] = useState(false);
  const [submittingCompletion, setSubmittingCompletion] = useState(false);
  const [syncingUser, setSyncingUser] = useState(false);
  const [userSynced, setUserSynced] = useState(false);
  const [completionError, setCompletionError] = useState('');
  const [actionError, setActionError] = useState('');

  const patch = (change) => {
    setData((current) => ({ ...current, ...change }));
    setActionError('');
    kyc.clearError();
  };

  const refreshAuthenticatedUser = async () => {
    setSyncingUser(true);
    try {
      const refreshedProfile = await refreshUser();
      if (!refreshedProfile) {
        throw new Error('Your verification result was received, but your account could not be refreshed. Please retry.');
      }
      setUserSynced(true);
      setCompletionError('');
    } finally {
      setSyncingUser(false);
    }
  };

  useEffect(() => {
    if (kyc.loading || !kyc.statusData || initialStatusHandled.current) {
      return;
    }

    initialStatusHandled.current = true;
    const profile = getProfile(kyc.statusData);
    const countryCode = String(profile.countryCode || data.countryCode).toUpperCase();
    const country = kyc.countries.find((item) => getCountryCode(item) === countryCode);
    const availableDocuments = getCountryDocuments(country);
    setData((current) => ({
      ...current,
      countryCode,
      phoneNumber: String(profile.phoneNumber || current.phoneNumber),
      docType: availableDocuments.includes(current.docType)
        ? current.docType
        : availableDocuments[0] || current.docType,
    }));

    const status = getKycStatusLabel(kyc.statusData);
    if (status === 'Approved') {
      setStep(3);
      setApproved(true);
      refreshAuthenticatedUser().catch((error) => {
        setCompletionError(getKycErrorMessage(error, 'Could not refresh your account status.'));
      });
      return;
    }

    setPendingReview(status === 'Pending review');
    setStep(getResumeStep(kyc.statusData));
  }, [data.countryCode, kyc.countries, kyc.loading, kyc.statusData, refreshUser]);

  const updateProfile = async () => {
    setActionError('');
    if (!kyc.countries.some((country) => getCountryCode(country) === data.countryCode)) {
      setActionError('Country options are unavailable. Reload the KYC details and try again.');
      return;
    }

    const phoneDigits = String(data.phoneNumber || '').replace(/\D/g, '');
    if (!data.countryCode) {
      setActionError('Select your country to continue.');
      return;
    }
    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      setActionError('Enter a valid phone number.');
      return;
    }

    try {
      const { statusData } = await kyc.submitProfile({
        countryCode: data.countryCode,
        phoneNumber: data.phoneNumber,
      });
      setPendingReview(getKycStatusLabel(statusData) === 'Pending review');
      setStep(getKycCurrentStepIndex(statusData) ?? 1);
    } catch (error) {
      setActionError(getKycErrorMessage(error, 'Could not save profile details.'));
    }
  };

  const advanceAfterIdentity = (statusData) => {
    const status = getKycStatusLabel(statusData);
    if (status === 'Pending review') {
      setPendingReview(true);
      return;
    }

    setPendingReview(false);
    if (['Action required', 'Rejected', 'Re-verification required'].includes(status)) {
      setStep(getKycCurrentStepIndex(statusData) ?? 1);
      return;
    }
    setStep(getKycCurrentStepIndex(statusData) ?? 2);
  };

  const submitNigeriaIdentity = async () => {
    const validationError = validateNigeriaIdNumber(data.idNumber);
    if (validationError) {
      setActionError(validationError);
      return;
    }

    setActionError('');
    try {
      const { statusData } = await kyc.submitNigeriaIdentity({
        method: data.idMethod,
        idNumber: data.idNumber,
      });
      advanceAfterIdentity(statusData);
    } catch (error) {
      setActionError(getKycErrorMessage(error, 'Could not verify BVN/NIN.'));
    }
  };

  const submitInternationalIdentity = async () => {
    const frontError = validateKycImageFile(data.frontFile, {
      label: 'Front of document',
    });
    const backError = validateKycImageFile(data.backFile, {
      required: false,
      label: 'Back of document',
    });
    if (frontError || backError) {
      setActionError(frontError || backError);
      return;
    }

    setActionError('');
    try {
      const { statusData } = await kyc.submitInternationalIdentity({
        documentType: data.docType,
        front: data.frontFile,
        back: data.backFile,
      });
      advanceAfterIdentity(statusData);
    } catch (error) {
      setActionError(getKycErrorMessage(error, 'Could not upload identity document.'));
    }
  };

  const submitLiveness = async (selfieFile) => {
    const validationError = validateKycImageFile(selfieFile, { label: 'Selfie' });
    if (validationError) {
      setActionError(validationError);
      return;
    }

    setActionError('');
    try {
      const { statusData } = await kyc.submitLiveness(selfieFile);
      const status = getKycStatusLabel(statusData);

      if (status === 'Approved') {
        setPendingReview(false);
        setStep(3);
        setApproved(true);
        setUserSynced(false);
        try {
          await refreshAuthenticatedUser();
        } catch (error) {
          setCompletionError(getKycErrorMessage(error, 'Could not refresh your account status.'));
        }
      } else if (status === 'Pending review') {
        setPendingReview(true);
      } else {
        setActionError(
          getProviderMessage(statusData) ||
          'The provider has not approved liveness yet. Follow the next step and retry when available.'
        );
        setStep(getKycCurrentStepIndex(statusData) ?? 2);
      }
    } catch (error) {
      setActionError(getKycErrorMessage(error, 'Liveness check failed. Please try again.'));
    }
  };

  const submitSalaryAccountIdentity = async () => {
    const validationError = validateNigeriaIdNumber(data.idNumber);
    if (validationError) {
      setActionError(validationError);
      return;
    }

    setActionError('');
    try {
      await kyc.submitSalaryAccountIdentity({
        method: data.idMethod,
        idNumber: data.idNumber,
      });
    } catch (error) {
      setActionError(getKycErrorMessage(error, 'Could not submit salary account identity.'));
    }
  };

  const refreshVerificationStatus = async () => {
    setActionError('');
    const refreshedState = await kyc.refresh();
    const refreshedStatus = refreshedState?.statusData;
    if (!refreshedStatus) {
      setActionError('Could not refresh verification status. Please retry.');
      return;
    }

    const status = getKycStatusLabel(refreshedStatus);
    setPendingReview(status === 'Pending review');
    if (status === 'Approved') {
      setStep(3);
      setApproved(true);
      setUserSynced(false);
      try {
        await refreshAuthenticatedUser();
      } catch (error) {
        setCompletionError(getKycErrorMessage(error, 'Could not refresh your account status.'));
      }
    } else {
      setStep(getResumeStep(refreshedStatus));
    }
  };

  const handleComplete = async () => {
    setSubmittingCompletion(true);
    setCompletionError('');
    try {
      if (!userSynced) {
        await refreshAuthenticatedUser();
      }
      await onComplete();
    } catch (error) {
      setCompletionError(getKycErrorMessage(error, 'Could not refresh your account status.'));
    } finally {
      setSubmittingCompletion(false);
    }
  };

  const selectedCountry = kyc.countries.find(
    (country) => getCountryCode(country) === data.countryCode
  );
  const documents = selectedCountry ? getCountryDocuments(selectedCountry) : ['passport', 'drivers_license'];
  const statusLabel = getKycStatusLabel(kyc.statusData);
  const statusMessage = getProviderMessage(kyc.statusData);
  const remainingAttempts = kyc.statusData?.remainingAttempts
    ?? kyc.statusData?.attemptsRemaining
    ?? kyc.statusData?.attempts?.remaining;
  const salaryAccountNeedsIdentity = Boolean(
    kyc.statusData?.salaryAccountIdentityRequired ||
    kyc.statusData?.salaryAccount?.identityRequired ||
    kyc.statusData?.salaryAccount?.requiresIdentityVerification
  );
  const visibleError = actionError || kyc.error;

  return (
    <div className="kyc__page">
      <main className="kyc__main">
        <header className="kyc__heading">
          <h1 className="kyc__title">Complete KYC</h1>
          <nav className="kyc__breadcrumb" aria-label="Breadcrumb">
            <Link to="/dashboard">Dashboard</Link> <span aria-hidden="true">/</span> <span>Onboarding</span>
          </nav>
        </header>

        {kyc.loading ? (
          <Skeleton variant="form" />
        ) : (
          <>
            {visibleError && (
              <p className="kyc__hint" role="alert">
                {visibleError}{' '}
                {kyc.error && !actionError && (
                  <button type="button" className="kyc__link" onClick={kyc.refresh}>
                    Retry loading KYC
                  </button>
                )}
              </p>
            )}
            {statusLabel && statusLabel !== 'Pending review' && statusLabel !== 'Approved' && (
              <p className="kyc__hint" role="status">
                Verification status: {statusLabel}{statusMessage ? `. ${statusMessage}` : '.'}
              </p>
            )}
            {remainingAttempts != null && (
              <p className="kyc__hint">Attempts remaining: {remainingAttempts}</p>
            )}

            <div className="kyc__layout">
              <Stepper current={step} />

              {kyc.statusError && !kyc.statusData ? (
                <section className="kyc__step">
                  <div className="kyc__step-body">
                    <h2 className="kyc__step-title">Could not load verification progress</h2>
                    <p className="kyc__step-subtitle">{kyc.statusError}</p>
                    <button type="button" className="kyc__btn" onClick={kyc.refresh}>
                      Retry
                    </button>
                  </div>
                </section>
              ) : pendingReview ? (
                <section className="kyc__step">
                  <div className="kyc__step-body">
                    <h2 className="kyc__step-title">Verification pending</h2>
                    <p className="kyc__step-subtitle">
                      Your information has been submitted and is awaiting provider review. It is not approved yet.
                    </p>
                    {statusMessage && <p className="kyc__hint">{statusMessage}</p>}
                    <p className="kyc__stepper-note">We’ll show the next step when the provider updates your status.</p>
                    <button
                      type="button"
                      className="kyc__link"
                      onClick={refreshVerificationStatus}
                      disabled={kyc.loading}
                    >
                      Refresh verification status
                    </button>
                  </div>
                </section>
              ) : (
                <>
                  {step === 0 && (
                    <ProfileStep
                      data={data}
                      countries={kyc.countries}
                      onChange={(change) => {
                        if (change.countryCode) {
                          const country = kyc.countries.find(
                            (item) => getCountryCode(item) === change.countryCode
                          );
                          patch({
                            ...change,
                            docType: getCountryDocuments(country)[0] || 'passport',
                          });
                          return;
                        }
                        patch(change);
                      }}
                      onNext={updateProfile}
                      submitting={kyc.submitting}
                    />
                  )}
                  {step === 1 && (
                    <IdentityStep
                      data={data}
                      documentTypes={documents}
                      onChange={patch}
                      onSubmitNigeria={submitNigeriaIdentity}
                      onSubmitInternational={submitInternationalIdentity}
                      onPrevious={() => setStep(0)}
                      submitting={kyc.submitting}
                    />
                  )}
                  {step === 2 && (
                    <LivenessStep
                      onCapture={submitLiveness}
                      onPrevious={() => setStep(1)}
                      submitting={kyc.submitting}
                    />
                  )}
                </>
              )}
            </div>

            {salaryAccountNeedsIdentity && data.countryCode === 'NG' && (
              <button
                type="button"
                className="kyc__btn"
                onClick={submitSalaryAccountIdentity}
                disabled={kyc.submitting}
              >
                Submit identity for salary account
              </button>
            )}
          </>
        )}
      </main>

      {approved && (
        <ApprovedModal
          onContinue={handleComplete}
          isLoading={submittingCompletion || syncingUser}
          error={completionError}
        />
      )}
    </div>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { kycApi } from '../api/kyc';
import { getKycErrorMessage } from '../utils/kycHelpers';

function unwrap(res) {
  if (res && typeof res === 'object' && !Array.isArray(res) && res.data && typeof res.data === 'object') {
    return res.data;
  }
  return res;
}

export function useKycFlow() {
  const [countries, setCountries] = useState([]);
  const [statusData, setStatusData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadKycState = useCallback(async () => {
    setLoading(true);
    setError('');

    const [countriesRes, statusRes] = await Promise.allSettled([
      kycApi.getCountries(),
      kycApi.getStatus(),
    ]);

    if (countriesRes.status === 'fulfilled') {
      const rawCountries = unwrap(countriesRes.value);
      setCountries(Array.isArray(rawCountries) ? rawCountries : rawCountries?.countries || []);
    }

    if (statusRes.status === 'fulfilled') {
      setStatusData(unwrap(statusRes.value));
    }

    const failed = [countriesRes, statusRes].find((r) => r.status === 'rejected');
    if (failed) {
      setError(getKycErrorMessage(failed.reason, 'Unable to load KYC details.'));
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    loadKycState();
  }, [loadKycState]);

  const runStepAction = useCallback(async (actionFn, fallbackMessage) => {
    setSubmitting(true);
    setError('');
    try {
      const result = await actionFn();
      const unwrapped = unwrap(result);
      if (unwrapped && typeof unwrapped === 'object' && ('currentStep' in unwrapped || 'steps' in unwrapped || 'status' in unwrapped)) {
        setStatusData(unwrapped);
      } else {
        const latestStatus = await kycApi.getStatus();
        setStatusData(unwrap(latestStatus));
      }
      return unwrapped;
    } catch (err) {
      const msg = getKycErrorMessage(err, fallbackMessage);
      setError(msg);
      throw err;
    } finally {
      setSubmitting(false);
    }
  }, []);

  const submitProfile = useCallback(
    (payload) => runStepAction(() => kycApi.updateProfile(payload), 'Could not save profile details.'),
    [runStepAction]
  );

  const submitNigeriaIdentity = useCallback(
    (payload) =>
      runStepAction(() => kycApi.verifyNigeriaIdentity(payload), 'Could not verify BVN/NIN.'),
    [runStepAction]
  );

  const submitInternationalIdentity = useCallback(
    (payload) =>
      runStepAction(
        () => kycApi.verifyInternationalIdentity(payload),
        'Could not upload identity document.'
      ),
    [runStepAction]
  );

  const submitLiveness = useCallback(
    (selfieFile) =>
      runStepAction(() => kycApi.verifyLiveness(selfieFile), 'Liveness check failed. Please try again.'),
    [runStepAction]
  );

  const currentStep = statusData?.currentStep ?? null;

  return {
    countries,
    statusData,
    currentStep,
    loading,
    submitting,
    error,
    clearError: () => setError(''),
    refresh: loadKycState,
    submitProfile,
    submitNigeriaIdentity,
    submitInternationalIdentity,
    submitLiveness,
  };
}
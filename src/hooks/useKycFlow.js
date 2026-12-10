import { useCallback, useEffect, useState } from 'react';
import { kycApi } from '../api/kyc';
import { getKycErrorMessage } from '../utils/kycHelpers';

function unwrap(response) {
  if (
    response &&
    typeof response === 'object' &&
    !Array.isArray(response) &&
    response.data &&
    typeof response.data === 'object'
  ) {
    return response.data;
  }
  return response;
}

function normalizeCountries(rawCountries) {
  if (Array.isArray(rawCountries)) return rawCountries;
  if (Array.isArray(rawCountries?.countries)) return rawCountries.countries;
  return [];
}

function isStatusResponse(value) {
  if (!value || typeof value !== 'object') return false;
  if ('currentStep' in value || 'steps' in value || 'kycStatus' in value || 'overallStatus' in value) {
    return true;
  }
  return [
    'not_started',
    'in_progress',
    'pending',
    'pending_review',
    'under_review',
    'waiting_for_provider',
    'manual_review',
    'submitted',
    'action_required',
    'requires_action',
    'needs_action',
    'approved',
    'verified',
    'complete',
    'completed',
    'rejected',
    'declined',
    're_verification_required',
  ].includes(String(value.status || '').trim().toLowerCase().replace(/[\s-]+/g, '_'));
}

function getLoadErrorMessage(error, fallback) {
  if (error?.status === 429) {
    return 'Too many requests. Please wait a moment before retrying.';
  }
  return getKycErrorMessage(error, fallback);
}

export function useKycFlow() {
  const [countries, setCountries] = useState([]);
  const [statusData, setStatusData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [statusError, setStatusError] = useState('');

  const loadKycState = useCallback(async () => {
    setLoading(true);
    setError('');

    const [countriesResult, statusResult] = await Promise.allSettled([
      kycApi.getCountries(),
      kycApi.getStatus(),
    ]);

    let nextCountries = null;
    let nextStatus = null;

    if (countriesResult.status === 'fulfilled') {
      nextCountries = normalizeCountries(unwrap(countriesResult.value));
      setCountries(nextCountries);
    } else {
      setCountries([]);
    }

    if (statusResult.status === 'fulfilled') {
      nextStatus = unwrap(statusResult.value);
      setStatusData(nextStatus);
      setStatusError('');
    } else {
      setStatusData(null);
      setStatusError(
        getLoadErrorMessage(statusResult.reason, 'Unable to load your verification progress.')
      );
    }

    const failed = [countriesResult, statusResult].find((result) => result.status === 'rejected');
    if (failed) {
      setError(getLoadErrorMessage(failed.reason, 'Unable to load KYC details.'));
    }

    setLoading(false);
    return { countries: nextCountries, statusData: nextStatus };
  }, []);

  useEffect(() => {
    loadKycState();
  }, [loadKycState]);

  const runStepAction = useCallback(async (action, fallbackMessage) => {
    setSubmitting(true);
    setError('');
    try {
      const result = unwrap(await action());
      let nextStatus = isStatusResponse(result) ? result : null;

      if (!nextStatus) {
        nextStatus = unwrap(await kycApi.getStatus());
      }

      if (nextStatus && typeof nextStatus === 'object') {
        setStatusData(nextStatus);
        setStatusError('');
      }
      return { result, statusData: nextStatus };
    } catch (requestError) {
      setError(getKycErrorMessage(requestError, fallbackMessage));
      throw requestError;
    } finally {
      setSubmitting(false);
    }
  }, []);

  const submitProfile = useCallback(
    (payload) => runStepAction(() => kycApi.updateProfile(payload), 'Could not save profile details.'),
    [runStepAction]
  );

  const submitNigeriaIdentity = useCallback(
    (payload) => runStepAction(
      () => kycApi.verifyNigeriaIdentity(payload),
      'Could not verify BVN/NIN.'
    ),
    [runStepAction]
  );

  const submitInternationalIdentity = useCallback(
    (payload) => runStepAction(
      () => kycApi.verifyInternationalIdentity(payload),
      'Could not upload identity document.'
    ),
    [runStepAction]
  );

  const submitLiveness = useCallback(
    (selfieFile) => runStepAction(
      () => kycApi.verifyLiveness(selfieFile),
      'Liveness check failed. Please try again.'
    ),
    [runStepAction]
  );

  const submitSalaryAccountIdentity = useCallback(
    (payload) => runStepAction(
      () => kycApi.addSalaryAccountIdentity(payload),
      'Could not submit salary account identity.'
    ),
    [runStepAction]
  );

  const clearError = useCallback(() => setError(''), []);

  return {
    countries,
    statusData,
    currentStep: statusData?.currentStep ?? null,
    loading,
    submitting,
    error,
    statusError,
    clearError,
    refresh: loadKycState,
    submitProfile,
    submitNigeriaIdentity,
    submitInternationalIdentity,
    submitLiveness,
    submitSalaryAccountIdentity,
  };
}

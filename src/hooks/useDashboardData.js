import { useCallback, useEffect, useState } from 'react';
import { dashboardApi } from '../api/dashboard';
import { setupApi } from '../api/setup';
import { getFriendlyErrorMessage } from '../utils/errorMessages';
import {
  normalizeCashFlow,
  normalizeDashboardSummary,
  normalizeSetupProgress,
} from '../utils/dashboardHelpers';

export function useDashboardData({ from = '', to = '' } = {}) {
  const [summary, setSummary] = useState(null);
  const [cashFlow, setCashFlow] = useState(null);
  const [setupProgress, setSetupProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');

    const [summaryRes, cashFlowRes, progressRes] = await Promise.allSettled([
      dashboardApi.getSummary().then(normalizeDashboardSummary),
      dashboardApi.getCashFlow({ from, to }).then(normalizeCashFlow),
      setupApi.getProgress().then(normalizeSetupProgress),
    ]);

    if (summaryRes.status === 'fulfilled') {
      setSummary(summaryRes.value);
    }
    if (cashFlowRes.status === 'fulfilled') {
      setCashFlow(cashFlowRes.value);
    }
    if (progressRes.status === 'fulfilled') {
      setSetupProgress(progressRes.value);
    }

    const failed = [summaryRes, cashFlowRes, progressRes].find((r) => r.status === 'rejected');
    if (failed) {
      setError(
        getFriendlyErrorMessage(failed.reason, 'Unable to load dashboard data. Please retry.')
      );
    }

    setLoading(false);
  }, [from, to]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  return {
    summary,
    cashFlow,
    setupProgress,
    loading,
    error,
    refresh: loadDashboard,
  };
}
import { useCallback, useEffect, useRef, useState } from 'react';
import { dashboardApi } from '../api/dashboard';
import { salaryAccountApi } from '../api/salaryAccount';
import { setupApi } from '../api/setup';
import { getFriendlyErrorMessage } from '../utils/errorMessages';
import {
  normalizeCashFlow,
  normalizeDashboardSummary,
  normalizeSalaryAccount,
  normalizeSetupProgress,
} from '../utils/dashboardHelpers';

export function useDashboardData({ from = '', to = '' } = {}) {
  const [summary, setSummary] = useState(null);
  const [cashFlow, setCashFlow] = useState(null);
  const [setupProgress, setSetupProgress] = useState(null);
  const [salaryAccount, setSalaryAccount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const requestId = useRef(0);

  const loadDashboard = useCallback(async () => {
    const currentRequestId = ++requestId.current;
    setLoading(true);
    setError('');

    const [summaryRes, cashFlowRes, progressRes, salaryAccountRes] = await Promise.allSettled([
      dashboardApi.getSummary().then(normalizeDashboardSummary),
      dashboardApi.getCashFlow({ from, to }).then(normalizeCashFlow),
      setupApi.getProgress().then(normalizeSetupProgress),
      salaryAccountApi.getSalaryAccount().then(normalizeSalaryAccount),
    ]);

    if (currentRequestId !== requestId.current) return;

    if (summaryRes.status === 'fulfilled') {
      setSummary(summaryRes.value);
    }
    if (cashFlowRes.status === 'fulfilled') {
      setCashFlow(cashFlowRes.value);
    }
    if (progressRes.status === 'fulfilled') {
      setSetupProgress(progressRes.value);
    }
    if (salaryAccountRes.status === 'fulfilled') {
      setSalaryAccount(salaryAccountRes.value);
    }

    const failed = [summaryRes, cashFlowRes, progressRes, salaryAccountRes]
      .find((r) => r.status === 'rejected');
    if (failed) {
      setError(
        getFriendlyErrorMessage(failed.reason, 'Unable to load dashboard data. Please retry.')
      );
    }

    setLoading(false);
  }, [from, to]);

  useEffect(() => {
    loadDashboard();
    return () => {
      requestId.current += 1;
    };
  }, [loadDashboard]);

  return {
    summary,
    cashFlow,
    setupProgress,
    salaryAccount,
    loading,
    error,
    refresh: loadDashboard,
  };
}
function toFiniteNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function unwrap(res) {
  return res?.data && typeof res.data === 'object' && !Array.isArray(res.data)
    ? res.data
    : res || {};
}

export function normalizeDashboardSummary(raw) {
  const d = unwrap(raw);
  return {
    salaryAccountBalanceKobo: toFiniteNumber(
      d.salaryAccountBalance ?? d.unallocatedBalance ?? d.balance ?? 0
    ),
    splitAllocationKobo: toFiniteNumber(
      d.splitAllocation ?? d.allocatedAmount ?? 0
    ),
    splitAllocationPercent: toFiniteNumber(
      d.splitAllocationPercent ?? d.allocationPercentage ?? 0
    ),
    activeRulesCount: toFiniteNumber(d.activeRulesCount ?? d.activeSplitRules ?? 0),
    totalInWalletsKobo: toFiniteNumber(
      d.totalInWallets ?? d.walletsBalance ?? d.totalVaults ?? 0
    ),
    activeWalletsCount: toFiniteNumber(d.activeWalletsCount ?? d.walletsCount ?? 0),
    targetPocketsCount: toFiniteNumber(d.targetPocketsCount ?? d.pocketsCount ?? 0),
    nextSplitRunDate: d.nextSplitRunDate ?? d.expectedNextSplitRun ?? null,
    fundStatus: String(d.fundStatus ?? 'Insufficient'),
    accountDetails: {
      accountNumber: String(d.accountNumber ?? d.virtualAccount?.accountNumber ?? ''),
      accountName: String(d.accountName ?? d.virtualAccount?.accountName ?? ''),
      bankName: String(d.bankName ?? d.virtualAccount?.bankName ?? 'Providus Bank / PaySplit'),
    },
    partition: {
      remainingKobo: toFiniteNumber(d.partition?.remaining ?? d.salaryRemaining ?? 0),
      remainingPercent: toFiniteNumber(d.partition?.remainingPercent ?? 0),
      walletsKobo: toFiniteNumber(d.partition?.wallets ?? d.walletsPartition ?? 0),
      beneficiariesKobo: toFiniteNumber(
        d.partition?.beneficiaries ?? d.beneficiariesPartition ?? 0
      ),
    },
  };
}

export function normalizeCashFlow(raw) {
  const d = unwrap(raw);
  const series = Array.isArray(d)
    ? d
    : Array.isArray(d.series)
      ? d.series
      : Array.isArray(d.items)
        ? d.items
        : [];

  return {
    totalKobo: toFiniteNumber(d.total ?? d.totalAmount ?? 0),
    deltaLabel: String(d.deltaLabel ?? d.comparisonLabel ?? ''),
    series: series.filter((pt) => pt && typeof pt === 'object').map((pt, idx) => ({
      id: pt.id ?? pt.date ?? pt.label ?? idx,
      label: pt.label ?? pt.date ?? '',
      walletsKobo: toFiniteNumber(pt.wallets ?? pt.walletsAmount ?? 0),
      beneficiariesKobo: toFiniteNumber(pt.beneficiaries ?? pt.beneficiariesAmount ?? 0),
      unallocatedKobo: toFiniteNumber(pt.unallocated ?? pt.unallocatedAmount ?? 0),
    })),
  };
}

export function normalizeSetupProgress(raw) {
  const d = unwrap(raw);
  const steps = Array.isArray(d.steps) ? d.steps.filter((step) => step && typeof step === 'object') : [];

  const findStep = (matcher, fallbackTitle, fallbackDesc, fallbackDone) => {
    const found = steps.find((s) => matcher(String(s.key || s.id || s.title || '').toLowerCase()));
    return {
      key: found?.key ?? found?.id ?? fallbackTitle.toLowerCase().replace(/\s+/g, '-'),
      title: found?.title ?? found?.label ?? fallbackTitle,
      description: found?.description ?? fallbackDesc,
      completed: Boolean(found?.completed ?? found?.done ?? fallbackDone),
    };
  };

  const signupStep = findStep(
    (k) => k.includes('signup') || k.includes('account'),
    'Signup Account',
    'Create your PaySplit account',
    true
  );
  const kycStep = findStep(
    (k) => k.includes('kyc') || k.includes('verify') || k.includes('id'),
    'Complete KYC',
    'Verify using a government-issued ID',
    false
  );
  const checklistStep = findStep(
    (k) => k.includes('checklist') || k.includes('setup') || k.includes('income') || k.includes('rule'),
    'Setup Checklist',
    'Add salary source and set your first rule',
    false
  );

  const computedPercent =
    d.percentage ??
    d.completionPercentage ??
    Math.round(
      ([signupStep, kycStep, checklistStep].filter((s) => s.completed).length / 3) * 100
    );

  return {
    percentage: Number.isFinite(Number(computedPercent)) ? Number(computedPercent) : 0,
    isComplete: Boolean(d.isComplete ?? Number(computedPercent) >= 100),
    steps: [signupStep, kycStep, checklistStep],
  };
}
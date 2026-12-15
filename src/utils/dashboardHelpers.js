function toFiniteNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function unwrap(res) {
  return res?.data && typeof res.data === 'object' && !Array.isArray(res.data)
    ? res.data
    : res || {};
}

function getDashboardSummary(raw) {
  const payload = unwrap(raw);
  const summaryKeys = [
    'salaryAccountBalance',
    'unallocatedBalance',
    'balance',
    'splitAllocation',
    'allocatedAmount',
    'activeRulesCount',
    'activeSplitRules',
    'totalInWallets',
    'walletsBalance',
    'totalVaults',
    'nextSplitRunDate',
    'expectedNextSplitRunDate',
    'expectedNextSplitRun',
    'fundStatus',
    'fundingStatus',
    'accountDetails',
    'partition',
  ];
  const candidates = [
    payload?.summary,
    payload?.dashboardSummary,
    payload?.dashboard,
    payload?.data?.summary,
    payload?.data?.dashboardSummary,
    payload?.data?.dashboard,
    payload?.result?.summary,
    payload?.result?.dashboardSummary,
    payload?.result?.dashboard,
    payload?.data,
    payload?.result,
    payload,
  ];

  const isObject = (candidate) =>
    candidate &&
    typeof candidate === 'object' &&
    !Array.isArray(candidate);
  return candidates.find((candidate) =>
    isObject(candidate) && summaryKeys.some((key) => candidate[key] !== undefined)
  ) || candidates.find(isObject) || {};
}

export function normalizeDashboardSummary(raw) {
  const d = getDashboardSummary(raw);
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
    nextSplitRunDate:
      d.nextSplitRunDate ??
      d.expectedNextSplitRunDate ??
      d.expectedNextSplitRun ??
      null,
    fundStatus: String(d.fundStatus ?? d.fundingStatus ?? ''),
    accountDetails: {
      accountNumber: String(d.accountNumber ?? d.virtualAccount?.accountNumber ?? ''),
      accountName: String(d.accountName ?? d.virtualAccount?.accountName ?? ''),
      bankName: String(d.bankName ?? d.virtualAccount?.bankName ?? 'Providus Bank / PaySplit'),
    },
    partition: {
      remainingKobo: toFiniteNumber(
        d.partition?.remainingKobo ??
        d.partition?.remaining ??
        d.salaryRemainingKobo ??
        d.salaryRemaining ??
        0
      ),
      remainingPercent: toFiniteNumber(d.partition?.remainingPercent ?? 0),
      walletsKobo: toFiniteNumber(
        d.partition?.toWallets ??
        d.partition?.walletsKobo ??
        d.partition?.wallets ??
        d.walletsPartitionKobo ??
        d.walletsPartition ??
        0
      ),
      beneficiariesKobo: toFiniteNumber(
        d.partition?.toBeneficiaries ??
        d.partition?.beneficiariesKobo ??
        d.partition?.beneficiaries ??
        d.beneficiariesPartitionKobo ??
        d.beneficiariesPartition ??
        0
      ),
    },
  };
}

export function getNextPaydayDate(paydayDay, now = new Date()) {
  const day = Number(paydayDay);
  if (!Number.isInteger(day) || day < 1 || day > 31) return null;

  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Lagos',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  let year = Number(values.year);
  let month = Number(values.month);
  const currentDay = Number(values.day);
  let targetDay = Math.min(day, new Date(Date.UTC(year, month, 0)).getUTCDate());

  if (targetDay < currentDay) {
    month += 1;
    if (month > 12) {
      year += 1;
      month = 1;
    }
    targetDay = Math.min(day, new Date(Date.UTC(year, month, 0)).getUTCDate());
  }

  return `${year}-${String(month).padStart(2, '0')}-${String(targetDay).padStart(2, '0')}`;
}

export function normalizeCashFlow(raw) {
  const d = unwrap(raw);
  const series = Array.isArray(d)
    ? d
    : Array.isArray(d.series)
      ? d.series
      : Array.isArray(d.buckets)
        ? d.buckets
      : Array.isArray(d.items)
        ? d.items
        : [];
  const changePercent = d.monthOverMonth?.changePercent;
  const deltaLabel = d.deltaLabel ??
    d.comparisonLabel ??
    (changePercent == null || !Number.isFinite(Number(changePercent))
      ? ''
      : `${Number(changePercent) > 0 ? '+' : ''}${Number(changePercent)}%`);

  return {
    totalKobo: toFiniteNumber(
      d.totals?.inflow ?? d.total ?? d.totalAmount ?? 0
    ),
    deltaLabel: String(deltaLabel),
    series: series.filter((pt) => pt && typeof pt === 'object').map((pt, idx) => ({
      id: pt.id ?? pt.period ?? pt.date ?? pt.label ?? idx,
      label: pt.label ?? pt.period ?? pt.date ?? '',
      inflowKobo: toFiniteNumber(pt.inflow ?? pt.inflowKobo ?? 0),
      walletsKobo: toFiniteNumber(
        pt.toWallets ?? pt.wallets ?? pt.walletsAmount ?? 0
      ),
      beneficiariesKobo: toFiniteNumber(
        pt.toBeneficiaries ?? pt.beneficiaries ?? pt.beneficiariesAmount ?? 0
      ),
      movedBackKobo: toFiniteNumber(pt.movedBack ?? pt.movedBackKobo ?? 0),
      unallocatedKobo: toFiniteNumber(pt.unallocated ?? pt.unallocatedAmount ?? 0),
    })),
  };
}

export function normalizeSetupProgress(raw) {
  const response = unwrap(raw);
  const d = response.onboarding ?? response.setupProgress ?? response;
  const progress = d.progress && typeof d.progress === 'object' ? d.progress : {};
  const setupChecklist = d.setupChecklist ?? response.setupChecklist ?? {};
  const steps = Array.isArray(progress.steps)
    ? progress.steps.filter((step) => step && typeof step === 'object')
    : Array.isArray(d.steps)
      ? d.steps.filter((step) => step && typeof step === 'object')
      : [];

  const isCompleteValue = (value) => {
    if (typeof value === 'boolean') {
      return value;
    }
    return ['true', 'yes', 'complete', 'completed', 'done', 'approved', 'verified']
      .includes(String(value ?? '').toLowerCase());
  };
  const isStepComplete = (step, fallback = false) => {
    if (typeof step === 'boolean' || typeof step === 'string') {
      return isCompleteValue(step);
    }
    const value = step?.completed ?? step?.isCompleted ?? step?.done;
    if (value != null) {
      return isCompleteValue(value);
    }
    return ['complete', 'completed', 'done', 'approved', 'verified']
      .includes(String(step?.status || '').toLowerCase()) || fallback;
  };
  const checklistIsComplete = () => {
    const explicitlyComplete =
      setupChecklist?.isComplete ??
      setupChecklist?.completed ??
      setupChecklist?.complete;
    if (isCompleteValue(explicitlyComplete) || isStepComplete(setupChecklist)) {
      return true;
    }
    if (Number(
      setupChecklist?.percent ??
      setupChecklist?.percentage ??
      setupChecklist?.progress?.percent
    ) >= 100) {
      return true;
    }

    const checklistSteps = Array.isArray(setupChecklist)
      ? setupChecklist
      : Array.isArray(setupChecklist?.steps)
        ? setupChecklist.steps
        : [];
    const checklistStages = [
      ['income', 'salary', 'source'],
      ['wallet'],
      ['beneficiar', 'recipient'],
      ['split', 'rule'],
    ];
    if (checklistSteps.length) {
      const completion = checklistStages.map((terms) => {
        const matched = checklistSteps.find((step) => {
          const name = `${step?.key || ''} ${step?.id || ''} ${step?.title || ''} ${step?.name || ''}`.toLowerCase();
          return terms.some((term) => name.includes(term));
        });
        return matched ? isStepComplete(matched) : false;
      });
      if (completion.every(Boolean)) {
        return true;
      }
    }

    const completedNames = Array.isArray(setupChecklist?.completedSteps)
      ? setupChecklist.completedSteps.map((name) => String(name).toLowerCase())
      : [];
    if (completedNames.length && checklistStages.every((terms) =>
      completedNames.some((name) => terms.some((term) => name.includes(term)))
    )) {
      return true;
    }

    const directStageKeys = [
      ['income', 'salary', 'incomeSource', 'salaryDateSet'],
      ['wallet', 'firstWallet', 'hasWallet'],
      ['beneficiary', 'recipient', 'hasBeneficiary'],
      ['splitRule', 'rule', 'hasSplitRule'],
    ];
    const directCompletion = directStageKeys.map((keys) => {
      const key = keys.find((candidate) => setupChecklist?.[candidate] != null);
      return key ? isStepComplete(setupChecklist[key]) : false;
    });
    return directCompletion.every(Boolean);
  };

  const findStep = (matcher, fallbackTitle, fallbackDesc, fallbackDone) => {
    const found = steps.find((s) =>
      matcher(String(s.key || s.id || s.title || s.label || s.name || '').toLowerCase())
    );
    return {
      key: found?.key ?? found?.id ?? fallbackTitle.toLowerCase().replace(/\s+/g, '-'),
      title: found?.title ?? found?.label ?? fallbackTitle,
      description: found?.description ?? fallbackDesc,
      completed: (found ? isStepComplete(found) : false) || fallbackDone,
    };
  };

  const signupCompleted =
    progress.signupCompleted ??
    d.signupCompleted ??
    (d.emailVerified === true && d.passwordSet === true && d.profileCompleted === true);
  const kycCompleted =
    progress.kycCompleted ??
    d.kycCompleted ??
    (isStepComplete({ status: d.kycStatus }) ||
      isStepComplete(d.kyc));
  const setupCompleted =
    progress.setupCompleted ??
    d.setupCompleted ??
    setupChecklist.completed;
  const signupStep = findStep(
    (k) => k.includes('signup') || k.includes('account'),
    'Signup Account',
    'Create your PaySplit account',
    signupCompleted == null ? true : isCompleteValue(signupCompleted)
  );
  const kycStep = findStep(
    (k) => k.includes('kyc') || k.includes('verify') || k.includes('id'),
    'Complete KYC',
    'Verify using a government-issued ID',
    isCompleteValue(kycCompleted)
  );
  const progressChecklistStep = findStep(
    (k) => k.includes('checklist') || k.includes('setup') || k.includes('income') || k.includes('rule'),
    'Setup Checklist',
    'Add salary source and set your first rule',
    isCompleteValue(setupCompleted)
  );
  const reportedPercent =
    progress.percent ??
    progress.percentage ??
    d.progressPercent ??
    d.percentage ??
    d.completionPercentage;
  const checklistStep = {
    ...progressChecklistStep,
    completed: progressChecklistStep.completed ||
      checklistIsComplete() ||
      Number(reportedPercent) >= 100,
  };

  const computedPercent =
    reportedPercent ??
    Math.round(
      ([signupStep, kycStep, checklistStep].filter((s) => s.completed).length / 3) * 100
    );
  const explicitComplete = progress.isComplete ?? d.isComplete;
  const allTasksComplete = [signupStep, kycStep, checklistStep].every((step) => step.completed);

  return {
    percentage: Number.isFinite(Number(computedPercent)) ? Number(computedPercent) : 0,
    isComplete: explicitComplete == null
      ? allTasksComplete || Number(computedPercent) >= 100
      : isCompleteValue(explicitComplete),
    steps: [signupStep, kycStep, checklistStep],
  };
}

export function normalizeSalaryAccount(raw) {
  const d = unwrap(raw);
  const account = d.salaryAccount || d.virtualAccount || d.account || d;
  const rawAccounts =
    d.fundingAccounts ||
    d.fundingAccountNumbers ||
    d.accountNumbers ||
    d.accounts ||
    account.fundingAccounts ||
    account.accounts ||
    [];
  const accounts = (Array.isArray(rawAccounts) ? rawAccounts : [])
    .map((item) => {
      const value = typeof item === 'string' ? { accountNumber: item } : item || {};
      return {
        accountNumber: String(value.accountNumber ?? value.accountNo ?? value.number ?? ''),
        accountName: String(value.accountName ?? value.name ?? account.accountName ?? d.accountName ?? ''),
        bankName: String(value.bankName ?? value.bank ?? account.bankName ?? d.bankName ?? ''),
        status: String(value.status ?? value.accountStatus ?? '').toLowerCase(),
        isPrimary: Boolean(value.isPrimary ?? value.is_primary ?? value.primary ?? value.isDefault ?? value.is_default),
      };
    })
    .filter((item) => item.accountNumber);

  if (
    accounts.length === 0 &&
    (account.accountNumber || account.accountNo || d.accountNumber || d.fundingAccountNumber)
  ) {
    accounts.push({
      accountNumber: String(
        account.accountNumber || account.accountNo || d.accountNumber || d.fundingAccountNumber
      ),
      accountName: String(account.accountName || d.accountName || ''),
      bankName: String(account.bankName || d.bankName || ''),
      status: String(account.status || account.accountStatus || '').toLowerCase(),
      isPrimary: Boolean(account.isPrimary ?? account.is_primary ?? account.primary ?? account.isDefault ?? account.is_default),
    });
  }

  const primaryAccount =
    accounts.find((item) => item.isPrimary) ||
    accounts.find((item) => item.status === 'active') ||
    accounts[0] ||
    null;
  const balanceValue =
    account.balanceKobo ??
    account.currentBalanceKobo ??
    account.availableBalanceKobo ??
    account.balance ??
    d.balanceKobo ??
    d.currentBalanceKobo ??
    d.availableBalanceKobo ??
    d.balance;

  return {
    status: String(
      account.status || account.accountStatus || d.status || d.accountStatus || d.salaryAccountStatus || 'not_issued'
    ).toLowerCase(),
    balanceKobo: balanceValue == null ? null : toFiniteNumber(balanceValue),
    accounts,
    primaryAccount,
  };
}
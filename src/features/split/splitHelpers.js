import { formatNaira, fromKobo } from '../../utils/money.js';

const BAR_COLORS = ['#33a5f7', '#2ef0ee', '#141414', '#0b4a6f', '#12349a'];

function firstValue(...values) {
  return values.find((value) => value !== undefined && value !== null && value !== '');
}

function unwrap(response) {
  return response?.data ?? response;
}

function toNumber(value) {
  if (value === undefined || value === null || value === '') return null;
  const numeric = Number(String(value).replace(/[₦,%\s,]/g, ''));
  return Number.isFinite(numeric) ? numeric : null;
}

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat('en-NG', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Africa/Lagos',
  }).format(date);
}

function formatKobo(value) {
  if (value === undefined || value === null || value === '') return '—';
  const numeric = toNumber(value);
  return numeric === null ? String(value) : formatNaira(numeric);
}

function getSummaryObject(response) {
  const payload = unwrap(response);
  const candidates = [
    payload?.summary,
    payload?.data?.summary,
    payload?.result?.summary,
    payload?.data,
    payload?.result,
    payload,
  ];
  return candidates.find((candidate) => (
    candidate && typeof candidate === 'object' && !Array.isArray(candidate)
  )) || {};
}

function normalizeSegment(segment, index, baselineKobo) {
  const amountKobo = toNumber(firstValue(
    segment?.amountKobo,
    segment?.allocatedKobo,
    segment?.valueKobo,
    segment?.amount,
    segment?.allocated,
    segment?.value,
  ));
  const percent = toNumber(firstValue(
    segment?.percentage,
    segment?.percent,
    segment?.allocationPercent,
    segment?.pct,
  ));
  const label = firstValue(
    segment?.label,
    segment?.name,
    segment?.destinationName,
    segment?.ruleName,
  );
  const color = firstValue(segment?.color, segment?.barColor, segment?.dotColor) ||
    BAR_COLORS[index % BAR_COLORS.length];

  return {
    label: label ? String(label) : null,
    pct: percent ?? (amountKobo !== null && baselineKobo > 0
      ? (amountKobo / baselineKobo) * 100
      : 0),
    bar: color,
    dot: firstValue(segment?.dotColor, segment?.color, segment?.barColor) ||
      BAR_COLORS[index % BAR_COLORS.length],
    hatch: Boolean(segment?.hatch),
  };
}

export function normalizeSplitSummary(response) {
  const summary = getSummaryObject(response);
  const baselineKobo = toNumber(firstValue(
    summary.monthlySalaryBaselineKobo,
    summary.salaryBaselineKobo,
    summary.monthlySalaryKobo,
    summary.baselineKobo,
    summary.salaryAmountKobo,
    summary.baselineSalary,
    summary.monthlySalaryBaseline,
    summary.salaryBaseline,
    summary.baseline,
  ));
  const totalAllocatedKobo = toNumber(firstValue(
    summary.totalAllocatedKobo,
    summary.allocatedKobo,
    summary.totalAllocated,
    summary.monthlyAllocated,
    summary.allocated,
  ));
  const spendRemainderKobo = toNumber(firstValue(
    summary.spendAccountRemainderKobo,
    summary.spendBalanceKobo,
    summary.remainderKobo,
    summary.spendAccountRemainder,
    summary.spendAccountBalance,
    summary.spendBalance,
    summary.remainder,
  ));
  const progressInfo = summary.allocationProgress ?? summary.progress;
  const progressValue = firstValue(
    summary.allocationProgressPercent,
    summary.allocationPercentage,
    summary.allocatedPercent,
    summary.percentAllocated,
    summary.progressPercentage,
    typeof progressInfo === 'object' && progressInfo !== null
      ? firstValue(
          progressInfo.percentage,
          progressInfo.percent,
          progressInfo.progress,
          progressInfo.percentageAllocated,
          progressInfo.value,
        )
      : progressInfo,
  );
  const parsedProgress = toNumber(progressValue);
  let percent = parsedProgress !== null
    ? Math.max(0, Math.min(100, parsedProgress))
    : baselineKobo === 0 && totalAllocatedKobo === 0
      ? 0
    : baselineKobo > 0 && totalAllocatedKobo !== null
      ? Math.max(0, Math.min(100, (totalAllocatedKobo / baselineKobo) * 100))
      : null;
  const rawSegments = firstValue(
    summary.allocationBreakdown,
    summary.allocationSegments,
    summary.allocationBar,
    summary.allocationBarSegments,
    summary.progressBreakdown,
    summary.segments,
    summary.breakdown,
    typeof progressInfo === 'object' && progressInfo !== null
      ? firstValue(
          progressInfo.segments,
          progressInfo.breakdown,
          progressInfo.allocationBreakdown,
        )
      : undefined,
  );
  const segments = Array.isArray(rawSegments)
    ? rawSegments.map((segment, index) => normalizeSegment(segment, index, baselineKobo || 0))
    : [];
  if (percent === null && segments.length) {
    percent = Math.max(0, Math.min(100, segments.reduce((total, segment) => total + segment.pct, 0)));
  }
  if (
    baselineKobo === null ||
    totalAllocatedKobo === null ||
    spendRemainderKobo === null
  ) {
    throw new Error('The server returned an invalid split rule summary.');
  }

  return {
    baseline: formatKobo(baselineKobo),
    allocated: formatKobo(totalAllocatedKobo),
    remainder: formatKobo(spendRemainderKobo),
    percent,
    segments,
  };
}

export function normalizeSplitRule(rule) {
  const rawMethod = String(rule?.method || '').toLowerCase();
  if (!['fixed', 'percentage'].includes(rawMethod)) {
    throw new Error('The server returned an invalid split rule method.');
  }
  const method = rawMethod;
  const rawValue = firstValue(rule?.rawValue, rule?.value, rule?.allocationValue);
  const numericValue = toNumber(rawValue);
  if (numericValue === null) {
    throw new Error('The server returned an invalid split rule value.');
  }
  const rawType = firstValue(
    rule?.destinationType,
    rule?.destination?.type,
    rule?.destination?.destinationType,
    rule?.type,
    rule?.walletId ? 'wallet' : undefined,
    rule?.beneficiaryId ? 'beneficiary' : undefined,
  );
  if (!rawType) {
    throw new Error('The server returned a split rule without a destination type.');
  }
  const typeValue = String(rawType).toLowerCase();
  if (!typeValue.includes('wallet') && !typeValue.includes('beneficiary')) {
    throw new Error('The server returned an invalid split rule destination type.');
  }
  const destinationType = typeValue.includes('beneficiary') ? 'beneficiary' : 'wallet';
  const allocated = firstValue(
    rule?.allocatedThisMonthKobo,
    rule?.monthlyAllocatedKobo,
    rule?.allocatedAmountKobo,
    rule?.totalAllocatedKobo,
    rule?.allocatedThisMonth,
    rule?.allocated,
  );
  const status = String(rule?.status || 'active').toLowerCase();
  const id = firstValue(rule?.id, rule?._id, rule?.splitRuleId);
  const name = firstValue(rule?.name, rule?.ruleName);
  if (id === undefined || name === undefined) {
    throw new Error('The server returned an invalid split rule identity.');
  }
  if (!['active', 'paused'].includes(status)) {
    throw new Error('The server returned an invalid split rule status.');
  }

  return {
    ...rule,
    id: String(id),
    name: String(name),
    destination: String(firstValue(
      rule?.destinationName,
      rule?.destination?.name,
      rule?.destination?.accountName,
      rule?.destination?.displayName,
      rule?.walletName,
      rule?.wallet?.name,
      rule?.beneficiaryName,
      rule?.beneficiary?.accountName,
      rule?.beneficiary?.name,
      typeof rule?.destination === 'string' ? rule.destination : undefined,
      '—',
    )),
    method: method === 'fixed' ? formatKobo(rawValue) : `${numericValue ?? rawValue ?? '—'}%`,
    methodKey: method,
    rawValue: numericValue === null
      ? ''
      : String(method === 'fixed' ? fromKobo(numericValue) : numericValue),
    value: rawValue,
    date: formatDate(firstValue(rule?.createdAt, rule?.createdOn, rule?.dateCreated, rule?.date)),
    allocated: formatKobo(allocated),
    status,
    priority: Number(firstValue(rule?.priority, 10)),
    destinationType,
    walletId: String(firstValue(
      rule?.walletId,
      rule?.wallet?.id,
      rule?.wallet?._id,
      destinationType === 'wallet' ? rule?.destinationId : undefined,
      destinationType === 'wallet' ? rule?.destination?.walletId : undefined,
      destinationType === 'wallet' ? rule?.destination?.id : undefined,
      destinationType === 'wallet' ? rule?.destination?._id : undefined,
      '',
    )),
    beneficiaryId: String(firstValue(
      rule?.beneficiaryId,
      rule?.beneficiary?.id,
      rule?.beneficiary?._id,
      destinationType === 'beneficiary' ? rule?.destinationId : undefined,
      destinationType === 'beneficiary' ? rule?.destination?.beneficiaryId : undefined,
      destinationType === 'beneficiary' ? rule?.destination?.id : undefined,
      destinationType === 'beneficiary' ? rule?.destination?._id : undefined,
      '',
    )),
  };
}

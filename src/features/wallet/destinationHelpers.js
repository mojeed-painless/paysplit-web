import { formatNaira } from '../../utils/money.js';
import { DEFAULT_ACCENT_COLORS } from '../dashboard/setup-checklist/accentColorOptions.js';

const WALLET_CATEGORY_ICONS = {
  emergency: 'activity',
  vacation: 'plane',
  travel: 'plane',
  investment: 'wallet',
  savings: 'piggyBank',
  foodanddrinks: 'utensils',
  food: 'utensils',
  salary: 'briefcase',
  income: 'briefcase',
};

function unwrap(response) {
  return response?.data ?? response;
}

function firstValue(...values) {
  return values.find((value) => value !== undefined && value !== null && value !== '');
}

export function getCollection(response, keys, label) {
  const payload = unwrap(response);
  const candidates = [payload, payload?.data, payload?.result];

  for (const candidate of candidates) {
    if (Array.isArray(candidate)) {
      return candidate;
    }

    const collection = keys.map((key) => candidate?.[key]).find(Array.isArray);
    if (collection) {
      return collection;
    }
  }

  throw new Error(`The server returned an invalid ${label} list.`);
}

export function getPageData(response, keys, label, defaultPage = 1, defaultLimit = 10) {
  const payload = response;
  const candidates = [
    { value: payload, parent: payload },
    { value: payload?.data, parent: payload },
    { value: payload?.result, parent: payload },
    { value: payload?.result?.data, parent: payload?.result },
    { value: payload?.data?.result, parent: payload?.data },
    { value: payload?.data?.data, parent: payload?.data },
  ];
  let items;
  let source;

  for (const { value: candidate, parent } of candidates) {
    if (Array.isArray(candidate)) {
      items = candidate;
      source = Array.isArray(parent) ? candidate : parent;
      break;
    }
    const collection = keys.map((key) => candidate?.[key]).find(Array.isArray);
    if (collection) {
      items = collection;
      source = candidate;
      break;
    }
  }

  if (!items) {
    throw new Error(`The server returned an invalid ${label} list.`);
  }

  const metadataSources = [
    source,
    payload,
    payload?.data,
    payload?.result,
    payload?.result?.data,
    payload?.data?.result,
  ];
  const metadataSource = metadataSources.find((candidate) =>
    candidate &&
    typeof candidate === 'object' &&
    (
      candidate.pagination ||
      candidate.meta ||
      candidate.pageInfo ||
      candidate.page != null ||
      candidate.currentPage != null ||
      candidate.total != null ||
      candidate.totalItems != null ||
      candidate.totalCount != null ||
      candidate.totalRecords != null
    )
  );
  const meta = metadataSource?.pagination ||
    metadataSource?.meta ||
    metadataSource?.pageInfo ||
    metadataSource ||
    {};
  const page = Number(meta.page ?? meta.currentPage ?? meta.pageNumber ?? defaultPage);
  const limit = Number(meta.limit ?? meta.perPage ?? meta.pageSize ?? defaultLimit);
  const total = Number(
    meta.total ?? meta.totalItems ?? meta.totalCount ?? meta.totalRecords ?? items.length,
  );
  const totalPages = Number(
    meta.totalPages ?? meta.lastPage ?? meta.pageCount ??
    (limit > 0 ? Math.ceil(total / limit) : 1),
  );

  return {
    items,
    page: Number.isFinite(page) && page > 0 ? page : defaultPage,
    limit: Number.isFinite(limit) && limit > 0 ? limit : defaultLimit,
    total: Number.isFinite(total) && total >= 0 ? total : items.length,
    totalPages: Number.isFinite(totalPages) && totalPages > 0 ? totalPages : 1,
  };
}

export function getEntity(response, keys, label) {
  const payload = unwrap(response);
  const candidates = [payload, payload?.data, payload?.result, payload?.result?.data];
  for (const candidate of candidates) {
    for (const key of keys) {
      const entity = candidate?.[key];
      if (entity && typeof entity === 'object' && !Array.isArray(entity)) {
        return entity;
      }
    }
    if (candidate && typeof candidate === 'object' && !Array.isArray(candidate)) {
      const hasId = candidate.id != null ||
        candidate._id != null ||
        keys.some((key) => candidate[`${key}Id`] != null);
      if (hasId) return candidate;
    }
  }
  throw new Error(`The server returned an invalid ${label}.`);
}

export function getId(item, kind) {
  return item?.id ?? item?._id ?? item?.[`${kind}Id`] ?? '';
}

export function getCategoryId(category) {
  return category?.id ?? category?._id ?? category?.categoryId ?? '';
}

export function getBankCode(bank) {
  return bank?.code ?? bank?.bankCode ?? '';
}

function getAmountInKobo(item, keys) {
  for (const key of keys) {
    if (item?.[key] == null || item[key] === '') {
      continue;
    }
    const amount = Number(item?.[key]);
    if (Number.isFinite(amount)) {
      return amount;
    }
  }
  return 0;
}

function getWalletIcon(category) {
  const categoryKey = String(category)
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]/g, '');
  return WALLET_CATEGORY_ICONS[categoryKey] || 'wallet';
}

function getWalletAccentColor(wallet) {
  const accent = wallet?.accent;
  const color = wallet?.accentColor ??
    wallet?.accentColorName ??
    wallet?.walletColor ??
    wallet?.color ??
    (typeof accent === 'string' ? accent : accent?.value ?? accent?.name ?? accent?.color) ??
    wallet?.metadata?.accentColor ??
    wallet?.settings?.accentColor;
  return String(color || '').trim().toLowerCase();
}

function formatNextSplit(value) {
  if (value === undefined || value === null || value === '') return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);

  const parts = new Intl.DateTimeFormat('en-NG', {
    day: 'numeric',
    month: 'short',
    timeZone: 'Africa/Lagos',
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value: partValue }) => [type, partValue]));
  const day = Number(values.day);
  const ordinal = day % 100 >= 11 && day % 100 <= 13
    ? 'th'
    : ({ 1: 'st', 2: 'nd', 3: 'rd' }[day % 10] || 'th');
  return `${values.month} ${day}${ordinal}`;
}

export function normalizeWallet(wallet) {
  const balance = getAmountInKobo(wallet, [
    'availableBalanceKobo',
    'balanceKobo',
    'currentBalanceKobo',
    'balance',
    'currentBalance',
    'availableBalance',
  ]);
  const rawTarget = wallet?.targetAmountKobo ?? wallet?.targetAmount;
  const parsedTarget = rawTarget == null ? null : Number(rawTarget);
  if (parsedTarget != null && (!Number.isFinite(parsedTarget) || parsedTarget < 0)) {
    throw new Error('The server returned an invalid wallet target amount.');
  }
  const target = parsedTarget;
  const allocated = getAmountInKobo(wallet, ['totalAllocatedKobo', 'totalAllocated']);
  const movedBack = getAmountInKobo(wallet, ['totalMovedBackKobo', 'totalMovedBack']);
  const requestedAccentColor = getWalletAccentColor(wallet);
  const tone = DEFAULT_ACCENT_COLORS.includes(requestedAccentColor)
    ? requestedAccentColor
    : 'green';
  const category = wallet?.category?.name || wallet?.categoryName ||
    (typeof wallet?.category === 'string' ? wallet.category : 'Uncategorized');
  const createdAt = wallet?.createdAt || wallet?.createdOn;
  const createdDate = createdAt ? new Date(createdAt) : null;

  return {
    ...wallet,
    id: getId(wallet, 'wallet'),
    name: wallet?.name || wallet?.walletName || 'Wallet',
    balanceKobo: balance,
    category,
    categoryId: wallet?.categoryId ?? wallet?.category?.id ?? wallet?.category?._id ?? '',
    accentColor: tone,
    icon: getWalletIcon(category),
    tone,
    balance: formatNaira(balance),
    target: target == null ? 'No target' : formatNaira(target),
    targetAmountNaira: target == null ? '' : String(target / 100),
    noTarget: target == null,
    progress: target > 0 ? Math.min(100, Math.round((balance / target) * 100)) : 0,
    totalAllocated: formatNaira(allocated),
    totalMovedBack: formatNaira(movedBack),
    goalTarget: target == null ? 'No target set' : formatNaira(target),
    linkedRule: wallet?.linkedRule ?? wallet?.splitRule ?? wallet?.rule ?? null,
    created: createdDate && !Number.isNaN(createdDate.getTime())
      ? createdDate.toLocaleDateString('en-NG')
      : '—',
  };
}

export function normalizeBeneficiary(beneficiary) {
  const rawAccountNumber = beneficiary?.accountNumber ??
    beneficiary?.accountNo ??
    beneficiary?.account_number ??
    beneficiary?.account_no ??
    (typeof beneficiary?.account === 'string' ? beneficiary.account : null) ??
    beneficiary?.account?.accountNumber ??
    beneficiary?.account?.accountNo ??
    beneficiary?.account?.account_number ??
    '';
  const accountNumber = String(rawAccountNumber).trim();
  const maskedAccountNumber = String(beneficiary?.maskedAccountNumber || '').trim();
  const accountName =
    beneficiary?.accountName || beneficiary?.account?.accountName ||
    beneficiary?.beneficiaryName || beneficiary?.name || 'Beneficiary';
  const bankName = beneficiary?.bankName || beneficiary?.bank?.name || beneficiary?.bankCode || '—';
  const linkedRule = beneficiary?.linkedRule ?? beneficiary?.splitRule ?? beneficiary?.rule ?? null;
  const nextSplit = firstValue(
    beneficiary?.nextSplit,
    beneficiary?.nextSplitDate,
    beneficiary?.nextSplitRunDate,
    beneficiary?.nextRunDate,
    beneficiary?.nextExecutionDate,
    linkedRule?.nextSplit,
    linkedRule?.nextSplitDate,
    linkedRule?.nextSplitRunDate,
    linkedRule?.nextRunDate,
    linkedRule?.nextExecutionDate,
    linkedRule?.schedule?.nextRunAt,
  );

  return {
    ...beneficiary,
    id: getId(beneficiary, 'beneficiary'),
    name: accountName,
    bank: bankName,
    accountNumber,
    account: maskedAccountNumber || (
      accountNumber.length > 4 ? `••••${accountNumber.slice(-4)}` : accountNumber || '—'
    ),
    category: beneficiary?.category?.name || beneficiary?.categoryName ||
      (typeof beneficiary?.category === 'string' ? beneficiary.category : '—'),
    categoryId: beneficiary?.categoryId ?? beneficiary?.category?.id ?? beneficiary?.category?._id ?? '',
    narration: beneficiary?.narration || '',
    status: String(beneficiary?.status || 'active').toLowerCase(),
    totalAllocated: formatNaira(
      getAmountInKobo(beneficiary, ['totalAllocatedKobo', 'totalAllocated']),
    ),
    linkedRule,
    nextSplit: formatNextSplit(nextSplit),
  };
}

export function normalizeTransaction(transaction, index = 0) {
  const transactionType = String(
    transaction?.direction || transaction?.type || transaction?.transactionType || '',
  ).toLowerCase();
  const normalizedType = transactionType.replace(/[\s-]+/g, '_');
  const direction = ['in', 'credit', 'allocated', 'allocation', 'deposit', 'money_in']
    .includes(normalizedType) || normalizedType.includes('credit') ||
    normalizedType.includes('allocat')
    ? 'in'
    : 'out';
  const rawAmount = transaction?.amountKobo ?? transaction?.amount ?? transaction?.value ?? 0;
  const amount = Number(rawAmount);
  const formattedAmount = Number.isFinite(amount)
    ? formatNaira(Math.abs(amount))
    : String(rawAmount || '—');
  const dateValue = transaction?.date || transaction?.createdAt || transaction?.timestamp;
  const date = dateValue && !Number.isNaN(new Date(dateValue).getTime())
    ? new Date(dateValue).toLocaleString('en-NG')
    : '—';

  return {
    ...transaction,
    id: getId(transaction, 'transaction') || `${transactionType}-${index}`,
    reference: transaction?.reference || transaction?.referenceId ||
      transaction?.transactionReference || transaction?.id || '—',
    destination: transaction?.destinationName || transaction?.destination?.name ||
      transaction?.destination || transaction?.description || '—',
    category: transaction?.category?.name || transaction?.categoryName ||
      (typeof transaction?.category === 'string' ? transaction.category : '—'),
    date,
    status: transaction?.status || '—',
    amount: direction === 'in' ? `+${formattedAmount}` : `-${formattedAmount}`,
    direction,
  };
}

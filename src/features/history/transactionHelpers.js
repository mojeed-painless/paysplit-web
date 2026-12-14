import { formatNaira } from '../../utils/money.js';
import { getEntity, getPageData } from '../wallet/destinationHelpers.js';

const TYPE_LABELS = {
  wallet: 'Wallet',
  beneficiary: 'Beneficiary',
  salary: 'Salary',
};

function firstValue(...values) {
  return values.find((value) => value !== undefined && value !== null && value !== '');
}

function formatDate(value) {
  if (!value) return '—';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return String(value);
  return new Intl.DateTimeFormat('en-NG', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Africa/Lagos',
  }).format(parsed);
}

function normalizeType(transaction) {
  const value = String(
    firstValue(transaction?.destinationType, transaction?.type, transaction?.transactionType, ''),
  ).toLowerCase();
  return Object.keys(TYPE_LABELS).find((type) => value.includes(type)) || 'wallet';
}

function normalizeStatus(status) {
  const normalized = String(status || 'pending').trim().toLowerCase();
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

export function normalizeTransaction(transaction, index = 0) {
  const type = normalizeType(transaction);
  const signedAmount = Number(firstValue(
    transaction?.signedAmount,
    transaction?.amountKobo,
    transaction?.amount,
    transaction?.value,
  ));
  const hasAmount = Number.isFinite(signedAmount);
  const formattedAmount = hasAmount
    ? formatNaira(Math.abs(signedAmount))
    : String(firstValue(transaction?.amount, transaction?.value, '—'));
  const amount = hasAmount
    ? `${signedAmount < 0 ? '-' : signedAmount > 0 ? '+' : ''}${formattedAmount}`
    : formattedAmount;
  const direction = transaction?.direction
    ? String(transaction.direction).toLowerCase()
    : signedAmount < 0 ? 'out' : 'in';
  const destination = firstValue(
    transaction?.destinationName,
    transaction?.destination?.name,
    transaction?.walletName,
    transaction?.wallet?.name,
    transaction?.beneficiaryName,
    transaction?.beneficiary?.accountName,
    transaction?.employerName,
    transaction?.description,
    transaction?.destination,
    '—',
  );
  const rawStatus = String(transaction?.status || 'pending').toLowerCase();
  const typeTone = type === 'beneficiary' ? 'red' : type === 'salary' ? 'green' : 'blue';
  const dateValue = firstValue(
    transaction?.timestamp,
    transaction?.createdAt,
    transaction?.transactedAt,
    transaction?.date,
  );

  return {
    ...transaction,
    id: String(firstValue(transaction?.id, transaction?._id, `transaction-${index}`)),
    reference: String(firstValue(
      transaction?.reference,
      transaction?.transactionReference,
      transaction?.settlementReference,
      transaction?.id,
      '—',
    )),
    destination: String(destination),
    category: String(
      transaction?.category?.name ??
      transaction?.categoryName ??
      (typeof transaction?.category === 'string' ? transaction.category : '—'),
    ),
    type,
    typeLabel: TYPE_LABELS[type],
    date: formatDate(dateValue),
    timestamp: dateValue,
    status: normalizeStatus(rawStatus),
    statusKey: rawStatus,
    amount,
    amountValue: hasAmount ? Math.abs(signedAmount) : null,
    signedAmount: hasAmount ? signedAmount : null,
    direction,
    tone: direction === 'in' ? 'green' : typeTone,
    settlementReference: String(firstValue(
      transaction?.settlementReference,
      transaction?.reference,
      transaction?.transactionReference,
      '—',
    )),
  };
}

export function getTransactionPage(response, page, limit) {
  return getPageData(response, ['transactions', 'items'], 'transaction', page, limit);
}

export function getTransaction(response) {
  return getEntity(response, ['transaction', 'transactionDetails'], 'transaction');
}

export function getReceiptRows(transaction) {
  const receipt = transaction?.receiptDetails ??
    transaction?.receipt ??
    transaction?.metadata ??
    {};
  const source = Array.isArray(receipt)
    ? receipt.reduce((result, item) => {
        const key = item?.label ?? item?.name;
        if (key) result[key] = item?.value ?? item?.content ?? '';
        return result;
      }, {})
    : receipt;

  if (!source || typeof source !== 'object') return [];

  return Object.entries(source)
    .filter(([key, value]) => (
      value !== undefined && value !== null && value !== '' &&
      !['settlementReference', 'reference', 'status', 'amount', 'signedAmount'].includes(key)
    ))
    .map(([key, value]) => ({
      label: key.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/^./, (letter) => letter.toUpperCase()),
      value: typeof value === 'object' ? JSON.stringify(value) : String(value),
    }));
}

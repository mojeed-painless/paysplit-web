export const WALLETS = [
  { id: 'trip', name: 'Dec Trip Fund', category: 'Vacation', icon: 'plane', tone: 'green', balance: '₦220,000', target: '₦1,500,000', progress: 30, created: 'Dec 23 2026' },
  { id: 'emergency', name: 'Emergency Buffer', category: 'Emergency', icon: 'activity', tone: 'orange', balance: '₦220,000', target: '₦1,500,000', progress: 75, created: 'Dec 23 2026' },
  { id: 'wealth', name: 'Wealth Pocket', category: 'Investment', icon: 'wallet', tone: 'purple', balance: '₦220,000', target: '₦1,500,000', progress: 90, created: 'Dec 23 2026' },
];

const ref = 'PAY-20261025-9901';
const date = 'Nov 21, 2025 | 12:00PM';

export const ALL_ACTIVITY = [
  { id: 1, reference: ref, destination: 'Dec Trip Fund Wallet', category: 'Savings', date, status: 'Success', amount: '-₦850,000', direction: 'out' },
  { id: 2, reference: ref, destination: 'Emergency Buffer Wallet', category: 'Emergency', date, status: 'Success', amount: '-₦850,000', direction: 'out' },
  { id: 3, reference: ref, destination: 'Dec Trip Fund Wallet', category: 'Savings', date, status: 'Success', amount: '-₦850,000', direction: 'out' },
  { id: 4, reference: ref, destination: 'Emergency Buffer Wallet', category: 'Emergency', date, status: 'Success', amount: '-₦850,000', direction: 'out' },
  { id: 5, reference: ref, destination: 'Split from Salary', category: 'Salary', date, status: 'Success', amount: '₦850,000', direction: 'in' },
];

export const WALLET_HISTORY = ALL_ACTIVITY.map((r, i) =>
  i < 4 ? { ...r, destination: 'Dec Trip Fund Wallet', category: 'Savings' } : r
);

export const BENEFICIARIES = Array.from({ length: 4 }, (_, i) => ({
  id: i + 1,
  name: 'Funke Adebayo',
  bank: 'Zenith Bank PLC',
  account: '*****4857',
  category: 'Food & Drinks',
  nextSplit: 'Nov 25th',
}));

export const TRANSFERS = Array.from({ length: 10 }, (_, i) => ({
  id: i + 1,
  reference: 'PAY-20261025-9901',
  destination: 'Transfer from Tal...',
  category: 'Salary',
  date: 'Nov 21, 2025...',
  status: 'Success',
  amount: '-₦850,000',
}));

export const BENEFICIARY_DETAIL = {
  name: 'Funke Adebayo',
  accountNumber: '1029384756',
  bank: 'Zenith Bank PLC',
  category: 'Food & Drinks',
  narration: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Suspendisse',
};

export const NAV_LINKS = ['Dashboard', 'Transactions', 'Destination', 'Split Rules'];
export const CATEGORIES = ['Emergency', 'Vacation', 'Investment', 'Savings', 'Food & Drinks', 'Salary'];
export const ACCENT_COLORS = [
  { label: 'Green', value: '#16a912' },
  { label: 'Orange', value: '#fb5a24' },
  { label: 'Purple', value: '#7c3aed' },
  { label: 'Blue', value: '#33a5f7' },
];
export const BANKS = ['Access Bank', 'Zenith Bank PLC', 'GTBank', 'First Bank', 'UBA'];

const tx = (id, destination, category, type, tone, amount) => ({
  id, reference: 'PAY-20261025-9901', destination, category, type, tone,
  date: 'Nov 21, 2025 | 12:00PM', status: 'Success', amount,
});
const CYCLE = [
  ['Dec Trip Fund Wallet', 'Savings', 'wallet', 'blue', '-₦850,000'],
  ['Transfer to Funke Adebayo', 'Food & Drinks', 'beneficiary', 'red', '-₦850,000'],
  ['Transfer to Glory Adebayo', 'Family Support', 'beneficiary', 'red', '-₦850,000'],
  ['Emergency Buffer Wallet', 'Emergency', 'wallet', 'blue', '-₦850,000'],
  ['Transfer from Talent Nation', 'Salary', 'salary', 'green', '₦850,000'],
];
export const TRANSACTIONS = Array.from({ length: 10 }, (_, i) => tx(i + 1, ...CYCLE[i % 5]));

export const SALARY = { baseline: '₦850,000', allocated: '₦612,500', remainder: '₦237,500', percent: '72%' };

// Widths (% of the bar) follow the Figma frame; dot colours follow its legend.
export const ALLOCATION_SEGMENTS = [
  { label: 'Emergency Buffer', pct: 8.4, bar: '#33a5f7', dot: '#33a5f7', hatch: true },
  { label: 'Annual Rent Vault', pct: 9.6, bar: '#2ef0ee', dot: '#2ef0ee', hatch: true },
  { label: 'Mrs. Folashade Adebayo', pct: 15, bar: '#141414', dot: '#141414', hatch: true },
  { label: 'Wealth Index Pocket', pct: 15, bar: '#0b4a6f', dot: '#0b4a6f' },
  { label: 'Ikeja Electric Distribution (IKEDC)', pct: 15, bar: '#12349a', dot: '#141414' },
  { label: null, pct: 15, bar: '#33a5f7', hatch: true },
];

export const SPLIT_RULES = [
  { id: 1, name: "Mother's Monthly Allowance", destination: 'Mrs. Funke Adebayo (GTBank)', method: '₦50,000', date: 'Nov 21, 2025 | 12:00PM', allocated: '₦50,000', status: 'Active' },
  { id: 2, name: 'Freelance Tax Allocation', destination: 'Tax & Compliance Reserve (wallet)', method: '15%', date: 'Nov 21, 2025 | 12:00PM', allocated: '₦37,500', status: 'Active' },
  { id: 3, name: 'Emergency Fund', destination: 'Emergency Fund (wallet)', method: '10%', date: 'Nov 21, 2025 | 12:00PM', allocated: '₦45,000', status: 'Active' },
];

export const WALLET_OPTIONS = ['Rent & Housing (current bal: ₦0.00)', 'Dec Trip Fund (current bal: ₦220,000)', 'Emergency Buffer (current bal: ₦220,000)', 'Wealth Pocket (current bal: ₦220,000)'];
export const BENEFICIARY_OPTIONS = ['Funke Adebayo (Zenith Bank PLC)', 'Glory Adebayo (GTBank)'];

export const NOTIFICATION_CHANNELS = ['Push Notifications', 'SMS Alerts', 'Email Notifications'];
export const NOTIFICATION_ITEMS = Array.from({ length: 4 }, () => 'Lorem Ipsum is simply dummy text of the printing');
export const PAYDAYS = Array.from({ length: 31 }, (_, i) => {
  const n = i + 1;
  const s = n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th';
  return `${n}${s}`;
});

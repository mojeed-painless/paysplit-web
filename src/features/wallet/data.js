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

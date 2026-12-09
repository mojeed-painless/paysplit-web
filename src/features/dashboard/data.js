export const NAV_LINKS = ['Dashboard', 'Transactions', 'Destination', 'Split Rules'];

export const FUNDED = {
  balance: '₦850,000',
  notification: 'Split ₦47,500 to Emergency wallet account Lorem Ipsum is simply dummy.',
  splitAllocation: { value: '₦612,500', left: '6 Split running', right: '72% of Salary' },
  totalWallets: { value: '₦1,610,000', left: 'Active wallets', right: '4 Target wallets' },
  nextRun: { value: 'Nov 25, 2026', left: 'Fund Status:', status: 'Unavailable' },
  chartTotal: '₦850,000',
  remaining: '₦237,500',
  remainingPct: '28% Left',
  walletsTotal: '₦477,500',
  beneficiariesTotal: '₦135,000',
  tooltip: { date: 'December 05, 2025', up: '+₦525,250', upPct: '2.5%', down: '-₦135,000', downPct: '2.5%' },
  activity: [
    { name: 'Dec Trip Fund Wallet', category: 'Savings', date: 'Nov 21, 2025', status: 'Success', amount: '-₦850,000' },
    { name: 'Dec Trip Fund Wallet', category: 'Savings', date: 'Nov 29, 2025', status: 'Success', amount: '+₦150,000' }
  ],
  wallets: [
    { name: 'Dec Trip Fund', tag: 'Vacation', amount: '₦220,000', tone: 'green', icon: 'plane' },
    { name: 'Emergency Buffer', tag: 'Emergency', amount: '₦220,000', tone: 'orange', icon: 'activity' },
    { name: 'Wealth Pocket', tag: 'Investment', amount: '₦220,000', tone: 'purple', icon: 'wallet' }
  ]
};

export const EMPTY = {
  balance: '₦0.00',
  notification: 'Welcome to Paysplit your next step is to complete onboarding Lorem Ipsum is simply dummy.',
  splitAllocation: { value: '₦0.0', left: 'No set rule', right: '' },
  totalWallets: { value: '₦0.0', left: 'Active wallets', right: 'No wallet created' },
  nextRun: { value: '-', left: 'Fund Status:', status: 'Unavailable' },
  chartTotal: '₦0.0',
  remaining: '₦0.0',
  remainingPct: '-% Left',
  walletsTotal: '₦0.0',
  beneficiariesTotal: '₦0.0'
};

export const MONTHS = ['Jun 25', 'Jul 25', 'Aug 25', 'Sep 25', 'Oct 25', 'Nov 25', 'Dec 25', 'Jan 25', 'Feb 25'];
export const Y_LABELS = ['₦65', '₦45', '₦25', '₦0', '-₦25', '-₦45', '-₦65'];

/* [positive, negative] per month, in chart units (-65..65) */
export const CHART_BARS = [
  [48, 0],
  [0, -54],
  [60, -29],
  [35, 0],
  [53, -18],
  [0, -36],
  [76, 0],
  [30, -64],
  [0, -32]
];

export const ONBOARDING_STEPS = [
  { title: 'Signup Account', body: 'Create your Paysplit account', done: true },
  { title: 'Complete KYC', body: 'Verify using a government-issued ID', done: false },
  { title: 'Setup Checklist', body: 'Add salary source and set your first rule.', done: false }
];

const transaction = (id, destination, category, type, tone, amount) => ({
  id,
  reference: 'PAY-20261025-9901',
  destination,
  category,
  type,
  tone,
  date: 'Nov 21, 2025 | 12:00PM',
  status: 'Success',
  amount,
});

const CYCLE = [
  ['Dec Trip Fund Wallet', 'Savings', 'wallet', 'blue', '-₦850,000'],
  ['Transfer to Funke Adebayo', 'Food & Drinks', 'beneficiary', 'red', '-₦850,000'],
  ['Transfer to Glory Adebayo', 'Family Support', 'beneficiary', 'red', '-₦850,000'],
  ['Emergency Buffer Wallet', 'Emergency', 'wallet', 'blue', '-₦850,000'],
  ['Transfer from Talent Nation', 'Salary', 'salary', 'green', '₦850,000'],
];

export const TRANSACTIONS = Array.from(
  { length: 10 },
  (_, index) => transaction(index + 1, ...CYCLE[index % CYCLE.length]),
);

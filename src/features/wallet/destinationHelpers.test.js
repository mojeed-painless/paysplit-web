import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getPageData,
  normalizeBeneficiary,
  normalizeWallet,
} from './destinationHelpers.js';

test('preserves pagination metadata alongside an enveloped activity array', () => {
  const page = getPageData({
    data: Array.from({ length: 10 }, (_, index) => ({ id: index })),
    meta: { page: 1, limit: 10, total: 23 },
  }, ['activity', 'transactions', 'items'], 'wallet activity');

  assert.equal(page.items.length, 10);
  assert.equal(page.total, 23);
  assert.equal(page.totalPages, 3);
});

test('preserves each supported wallet accent color for card styling', () => {
  for (const accentColor of ['green', 'orange', 'purple', 'blue', 'red', 'yellow', 'teal', 'pink']) {
    const wallet = normalizeWallet({ id: 'wallet-1', accentColor });

    assert.equal(wallet.tone, accentColor);
    assert.equal(wallet.accentColor, accentColor);
  }
});

test('uses green styling when the wallet accent color is unsupported', () => {
  const wallet = normalizeWallet({ id: 'wallet-1', accentColor: 'unknown' });

  assert.equal(wallet.tone, 'green');
  assert.equal(wallet.accentColor, 'green');
});

test('reads wallet accent colors from supported API field variants', () => {
  assert.equal(normalizeWallet({ id: 'wallet-1', color: 'blue' }).tone, 'blue');
  assert.equal(normalizeWallet({ id: 'wallet-1', accent: { name: 'purple' } }).tone, 'purple');
  assert.equal(normalizeWallet({ id: 'wallet-1', metadata: { accentColor: 'pink' } }).tone, 'pink');
});

test('selects wallet icons from the selected category', () => {
  const categoryIcons = [
    ['Vacation', 'plane'],
    ['Emergency', 'activity'],
    ['Investment', 'wallet'],
    ['Savings', 'piggyBank'],
    ['Food & Drinks', 'utensils'],
    ['Salary', 'briefcase'],
  ];

  for (const [category, icon] of categoryIcons) {
    assert.equal(normalizeWallet({ category }).icon, icon);
  }
});

test('uses the wallet icon for unrecognized categories', () => {
  assert.equal(normalizeWallet({ category: 'Other' }).icon, 'wallet');
});

test('preserves the normalized wallet balance in kobo for dashboard totals', () => {
  const wallet = normalizeWallet({
    id: 'wallet-1',
    availableBalanceKobo: 125000,
    targetAmountKobo: 500000,
  });

  assert.equal(wallet.balanceKobo, 125000);
  assert.equal(wallet.noTarget, false);
});

test('normalizes account numbers from supported beneficiary response fields', () => {
  const responseShapes = [
    { account_number: '0123456789' },
    { account: '0123456789' },
    { account: { accountNumber: '0123456789' } },
  ];

  for (const response of responseShapes) {
    const beneficiary = normalizeBeneficiary({ id: 'beneficiary-1', ...response });

    assert.equal(beneficiary.accountNumber, '0123456789');
    assert.equal(beneficiary.account, '••••6789');
  }
});

test('displays the masked account number returned by the beneficiary list API', () => {
  const beneficiary = normalizeBeneficiary({
    id: 'beneficiary-1',
    maskedAccountNumber: '*****5968',
  });

  assert.equal(beneficiary.account, '*****5968');
  assert.equal(beneficiary.accountNumber, '');
});

test('displays the next split date from the beneficiary or linked rule', () => {
  const beneficiaryDate = normalizeBeneficiary({
    id: 'beneficiary-1',
    nextSplitDate: '2026-12-25',
  });
  const linkedRuleDate = normalizeBeneficiary({
    id: 'beneficiary-2',
    linkedRule: { nextRunDate: '2026-12-11' },
  });

  assert.equal(beneficiaryDate.nextSplit, 'Dec 25th');
  assert.equal(linkedRuleDate.nextSplit, 'Dec 11th');
});

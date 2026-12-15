import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getNextPaydayDate,
  normalizeCashFlow,
  normalizeDashboardSummary,
  normalizeSalaryAccount,
} from './dashboardHelpers.js';

test('normalizes dashboard summary fields from a nested API response', () => {
  const summary = normalizeDashboardSummary({
    data: {
      summary: {
        nextSplitRunDate: '2026-12-20',
        fundingStatus: 'Sufficient',
      },
    },
  });

  assert.equal(summary.nextSplitRunDate, '2026-12-20');
  assert.equal(summary.fundStatus, 'Sufficient');
});

test('does not assume the account is insufficient when the API omits fund status', () => {
  const summary = normalizeDashboardSummary({ summary: {} });

  assert.equal(summary.fundStatus, '');
});

test('normalizes kobo-suffixed salary partition amounts', () => {
  const summary = normalizeDashboardSummary({
    partition: {
      remainingKobo: 125000,
      walletsKobo: 250000,
      beneficiariesKobo: 375000,
    },
  });

  assert.equal(summary.partition.remainingKobo, 125000);
  assert.equal(summary.partition.walletsKobo, 250000);
  assert.equal(summary.partition.beneficiariesKobo, 375000);
});

test('normalizes the dashboard salary partition response fields', () => {
  const summary = normalizeDashboardSummary({
    salaryAccount: { balance: 206226900 },
    partition: {
      baselineSalary: 85000000,
      toWallets: 4937600,
      toBeneficiaries: 41050100,
      remaining: 39012300,
      remainingPercent: 45.9,
    },
  });

  assert.equal(summary.partition.walletsKobo, 4937600);
  assert.equal(summary.partition.beneficiariesKobo, 41050100);
  assert.equal(summary.partition.remainingKobo, 39012300);
});

test('normalizes cash-flow buckets, totals and month-over-month data', () => {
  const cashFlow = normalizeCashFlow({
    from: '2026-11-16',
    to: '2026-12-15',
    granularity: 'day',
    buckets: [
      {
        period: '2026-11-16',
        inflow: 0,
        toWallets: 0,
        toBeneficiaries: 0,
        movedBack: 0,
      },
      {
        period: '2026-12-15',
        inflow: 340000000,
        toWallets: 10562800,
        toBeneficiaries: 123150300,
        movedBack: 0,
      },
    ],
    totals: {
      inflow: 340000000,
      toWallets: 10562800,
      toBeneficiaries: 123150300,
      movedBack: 0,
    },
    monthOverMonth: {
      current: 340000000,
      previous: 0,
      changePercent: null,
    },
  });

  assert.equal(cashFlow.totalKobo, 340000000);
  assert.equal(cashFlow.deltaLabel, '');
  assert.equal(cashFlow.series.length, 2);
  assert.equal(cashFlow.series[1].id, '2026-12-15');
  assert.equal(cashFlow.series[1].inflowKobo, 340000000);
  assert.equal(cashFlow.series[1].walletsKobo, 10562800);
  assert.equal(cashFlow.series[1].beneficiariesKobo, 123150300);
  assert.equal(cashFlow.series[1].movedBackKobo, 0);
});

test('preserves the live salary-account balance returned by the account API', () => {
  const account = normalizeSalaryAccount({
    data: {
      status: 'active',
      balance: 124500,
    },
  });

  assert.equal(account.balanceKobo, 124500);
});

test('keeps salary-account balance unset when the API omits it', () => {
  const account = normalizeSalaryAccount({ status: 'active' });

  assert.equal(account.balanceKobo, null);
});

test('calculates the next payday in Lagos time and clamps to the month length', () => {
  assert.equal(
    getNextPaydayDate(25, new Date('2026-02-26T12:00:00Z')),
    '2026-03-25',
  );
  assert.equal(
    getNextPaydayDate(31, new Date('2026-02-27T12:00:00Z')),
    '2026-02-28',
  );
});

test('rejects invalid payday days', () => {
  assert.equal(getNextPaydayDate(0, new Date('2026-02-20T12:00:00Z')), null);
});

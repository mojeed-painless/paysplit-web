import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getNextPaydayDate,
  normalizeDashboardSummary,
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

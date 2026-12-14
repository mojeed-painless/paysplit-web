import assert from 'node:assert/strict';
import test from 'node:test';
import { normalizeSplitRule, normalizeSplitSummary } from './splitHelpers.js';

test('normalizes summary amounts and allocation breakdown from the API', () => {
  const summary = normalizeSplitSummary({
    data: {
      summary: {
        monthlySalaryBaselineKobo: 85000000,
        totalAllocatedKobo: 61250000,
        spendAccountRemainderKobo: 23750000,
        allocationProgressPercent: 72,
        allocationBreakdown: [
          { name: 'Emergency Buffer', percentage: 8.4, color: '#33a5f7' },
        ],
      },
    },
  });

  assert.equal(summary.baseline, '₦850,000.00');
  assert.equal(summary.allocated, '₦612,500.00');
  assert.equal(summary.remainder, '₦237,500.00');
  assert.equal(summary.percent, 72);
  assert.equal(summary.segments[0].label, 'Emergency Buffer');
  assert.equal(summary.segments[0].pct, 8.4);
});

test('normalizes the split-rules summary response field names', () => {
  const summary = normalizeSplitSummary({
    baselineSalary: 100000,
    totalAllocated: 44100,
    allocatedPercent: 44.1,
    remainder: 55900,
    segments: [
      {
        ruleId: 'rule-1',
        name: 'Monthly transfer',
        destinationName: 'Sample beneficiary',
        destinationType: 'beneficiary',
        color: null,
        amount: 10000,
        percent: 10,
      },
    ],
  });

  assert.equal(summary.baseline, '₦1,000.00');
  assert.equal(summary.allocated, '₦441.00');
  assert.equal(summary.remainder, '₦559.00');
  assert.equal(summary.percent, 44.1);
  assert.equal(summary.segments[0].label, 'Monthly transfer');
  assert.equal(summary.segments[0].pct, 10);
  assert.ok(summary.segments[0].bar);
});

test('normalizes split rule destinations, fixed amounts and status for edit form', () => {
  const rule = normalizeSplitRule({
    id: 'rule-1',
    name: 'Emergency fund',
    destinationType: 'wallet',
    walletId: 'wallet-1',
    method: 'fixed',
    value: 5000000,
    priority: 8,
    status: 'paused',
    wallet: { name: 'Emergency Wallet' },
    allocatedThisMonthKobo: 1250000,
  });

  assert.equal(rule.destination, 'Emergency Wallet');
  assert.equal(rule.method, '₦50,000.00');
  assert.equal(rule.methodKey, 'fixed');
  assert.equal(rule.rawValue, '50000');
  assert.equal(rule.status, 'paused');
  assert.equal(rule.allocated, '₦12,500.00');
});

test('normalizes percentage rule values for edit form', () => {
  const rule = normalizeSplitRule({
    id: 'rule-2',
    name: 'Monthly transfer',
    method: 'percentage',
    value: 12.5,
    destinationType: 'beneficiary',
    beneficiaryId: 'beneficiary-1',
  });

  assert.equal(rule.method, '12.5%');
  assert.equal(rule.rawValue, '12.5');
  assert.equal(rule.destinationType, 'beneficiary');
});

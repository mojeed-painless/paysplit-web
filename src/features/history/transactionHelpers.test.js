import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getReceiptRows,
  normalizeTransaction,
} from './transactionHelpers.js';

test('normalizes signed transaction amounts and status for the history table', () => {
  const outgoing = normalizeTransaction({
    id: 'tx-out',
    type: 'wallet',
    signedAmount: -125000,
    status: 'success',
  });
  const incoming = normalizeTransaction({
    id: 'tx-in',
    type: 'salary',
    signedAmount: 125000,
    status: 'pending',
  });

  assert.equal(outgoing.amount, '-₦1,250.00');
  assert.equal(outgoing.direction, 'out');
  assert.equal(outgoing.status, 'Success');
  assert.equal(incoming.amount, '+₦1,250.00');
  assert.equal(incoming.direction, 'in');
  assert.equal(incoming.tone, 'green');
});

test('normalizes transaction destination, category, reference and Lagos timestamp', () => {
  const transaction = normalizeTransaction({
    id: 'tx-1',
    destinationType: 'beneficiary',
    beneficiary: { accountName: 'Sample Recipient' },
    category: { name: 'Food & Drinks' },
    settlementReference: 'SETTLE-123',
    createdAt: '2026-12-14T06:00:00.000Z',
  });

  assert.equal(transaction.typeLabel, 'Beneficiary');
  assert.equal(transaction.destination, 'Sample Recipient');
  assert.equal(transaction.category, 'Food & Drinks');
  assert.equal(transaction.reference, 'SETTLE-123');
  assert.ok(transaction.date.includes('14 Dec 2026'));
  assert.match(transaction.date, /(?:^|[^\d])0?7:00(?:[^\d]|$)/);
});

test('extracts additional receipt metadata for the details drawer', () => {
  assert.deepEqual(
    getReceiptRows({ receipt: { channel: 'Mobile app', receiptNumber: 'R-100' } }),
    [
      { label: 'Channel', value: 'Mobile app' },
      { label: 'Receipt Number', value: 'R-100' },
    ],
  );
});

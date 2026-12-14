import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatTierLabel,
  getAccountIdentifier,
  getAccountTier,
} from './accountHelpers.js';

test('reads tier from the profile response when it is outside the nested user object', () => {
  const response = {
    data: {
      user: { firstName: 'Example', lastName: 'User' },
      tier: 2,
    },
  };

  assert.equal(getAccountTier(response), 2);
});

test('reads account ID from the profile response instead of the nested user ID', () => {
  const response = {
    data: {
      user: { id: 'user-uuid', firstName: 'Example' },
      accountId: 'USER12345',
    },
  };

  assert.equal(getAccountIdentifier(response), 'USER12345');
  assert.equal(getAccountIdentifier({ data: { user: { accountId: 'USER67890' } } }), 'USER67890');
});

test('uses a nested or existing tier when the response has no top-level tier', () => {
  assert.equal(getAccountTier({ data: { user: { tier: 2 } } }), 2);
  assert.equal(getAccountTier({}, 2), 2);
});

test('formats numeric tier values for display without changing existing labels', () => {
  assert.equal(formatTierLabel(2), 'Tier 2');
  assert.equal(formatTierLabel('2'), 'Tier 2');
  assert.equal(formatTierLabel('Tier 2'), 'Tier 2');
  assert.equal(formatTierLabel(null), 'Tier 1');
});

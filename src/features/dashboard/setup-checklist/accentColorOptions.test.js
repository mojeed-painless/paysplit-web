import assert from 'node:assert/strict';
import test from 'node:test';
import { DEFAULT_ACCENT_COLORS, normalizeAccentColors } from './accentColorOptions.js';

test('uses supported default colors when the API returns no supported options', () => {
  const colors = normalizeAccentColors({ colors: ['chartreuse', 'invalid'] });

  assert.deepEqual(colors, DEFAULT_ACCENT_COLORS);
});

test('normalizes supported colors from the API response', () => {
  const colors = normalizeAccentColors({
    data: { accentColors: [{ value: 'GREEN' }, { name: 'blue' }, 'green'] },
  });

  assert.deepEqual(colors, ['green', 'blue']);
});

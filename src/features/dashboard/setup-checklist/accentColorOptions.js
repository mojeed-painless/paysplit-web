export const DEFAULT_ACCENT_COLORS = Object.freeze([
  'green',
  'orange',
  'purple',
  'blue',
  'red',
  'yellow',
  'teal',
  'pink',
]);

const SUPPORTED_ACCENT_COLORS = new Set(DEFAULT_ACCENT_COLORS);

function getColorCollection(response) {
  const payload = response?.data ?? response;
  const candidates = [payload, payload?.data, payload?.result];
  const keys = ['accentColors', 'colors', 'items'];

  for (const candidate of candidates) {
    if (Array.isArray(candidate)) {
      return candidate;
    }

    const collection = keys.map((key) => candidate?.[key]).find(Array.isArray);
    if (collection) {
      return collection;
    }
  }

  return [];
}

export function normalizeAccentColors(response) {
  const colors = getColorCollection(response)
    .map((item) => String(
      typeof item === 'string'
        ? item
        : item?.value ?? item?.name ?? item?.color ?? item?.accentColor ?? '',
    ).toLowerCase())
    .filter((color) => SUPPORTED_ACCENT_COLORS.has(color));
  const supportedColors = [...new Set(colors)];

  if (supportedColors.length) {
    return supportedColors;
  }

  return DEFAULT_ACCENT_COLORS;
}

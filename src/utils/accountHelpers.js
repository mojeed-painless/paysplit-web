export function getAccountTier(response, fallback) {
  const payload = response?.data ?? response;
  const candidates = [
    payload?.tier,
    payload?.data?.tier,
    payload?.result?.tier,
    payload?.user?.tier,
    payload?.data?.user?.tier,
    payload?.result?.user?.tier,
  ];
  const tier = candidates.find((value) => value !== undefined && value !== null && value !== '');
  return tier ?? fallback;
}

export function getAccountIdentifier(response, fallback) {
  const payload = response?.data ?? response;
  const candidates = [
    payload?.accountId,
    payload?.data?.accountId,
    payload?.result?.accountId,
    payload?.user?.accountId,
    payload?.data?.user?.accountId,
    payload?.result?.user?.accountId,
  ];
  const accountId = candidates.find(
    (value) => value !== undefined && value !== null && value !== '',
  );
  return accountId ?? fallback;
}

export function formatTierLabel(tier) {
  if (typeof tier === 'number' && Number.isFinite(tier)) {
    return `Tier ${tier}`;
  }

  const value = String(tier ?? '').trim();
  if (!value) return 'Tier 1';
  return /^\d+$/.test(value) ? `Tier ${value}` : value;
}

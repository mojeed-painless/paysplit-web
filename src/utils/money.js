export const toKobo = (naira) => Math.round(Number(naira) * 100);

export const fromKobo = (kobo) => Number(kobo) / 100;

export const formatNaira = (kobo) =>
  new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(kobo || 0) / 100);
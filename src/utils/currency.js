export const CURRENCIES = {
  USD: { symbol: '$', rate: 1, label: 'USD' },
  EUR: { symbol: '€', rate: 0.92, label: 'EUR' },
  GBP: { symbol: '£', rate: 0.79, label: 'GBP' },
  JPY: { symbol: '¥', rate: 152, label: 'JPY' },
};

export const LANGUAGES = ['EN', 'FR', 'JP'];

export function formatPrice(amountInUsd, currencyCode = 'USD') {
  const curr = CURRENCIES[currencyCode] || CURRENCIES.USD;
  const converted = Math.round(amountInUsd * curr.rate);
  return `${curr.symbol}${converted.toLocaleString('en-US')}`;
}

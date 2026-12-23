export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(Number(amount) || 0);
}

export function formatCategoryLabel(category) {
  return String(category || '')
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function getDiscountedPrice(price, discountPercentage = 0) {
  if (!discountPercentage || discountPercentage <= 0) return Number(price) || 0;
  return Math.max(0, price - (price * discountPercentage) / 100);
}

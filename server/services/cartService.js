const TAX_RATE = 0.08;
const FREE_SHIPPING_THRESHOLD = 50;
const STANDARD_SHIPPING_FEE = 5.99;

const cartItems = new Map();

function createHttpError(message, status = 400) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function roundCurrency(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function computeDiscountedUnitPrice(price, discountPercentage = 0) {
  const discount = discountPercentage > 0 ? (price * discountPercentage) / 100 : 0;
  return roundCurrency(Math.max(0, price - discount));
}

function formatCartItem(item) {
  const unitPrice = roundCurrency(item.price);
  const discountedUnitPrice = computeDiscountedUnitPrice(
    item.price,
    item.discountPercentage
  );
  const lineSubtotal = roundCurrency(unitPrice * item.quantity);
  const lineTotal = roundCurrency(discountedUnitPrice * item.quantity);
  const lineSavings = roundCurrency(lineSubtotal - lineTotal);

  return {
    ...item,
    unitPrice,
    discountedUnitPrice,
    lineSubtotal,
    lineTotal,
    lineSavings,
  };
}

export function getCartSummary() {
  const formattedItems = Array.from(cartItems.values()).map(formatCartItem);
  const uniqueItems = formattedItems.length;
  const totalItems = formattedItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = roundCurrency(
    formattedItems.reduce((sum, item) => sum + item.lineSubtotal, 0)
  );
  const discountedSubtotal = roundCurrency(
    formattedItems.reduce((sum, item) => sum + item.lineTotal, 0)
  );
  const totalDiscount = roundCurrency(subtotal - discountedSubtotal);
  const shipping =
    totalItems === 0
      ? 0
      : discountedSubtotal >= FREE_SHIPPING_THRESHOLD
        ? 0
        : STANDARD_SHIPPING_FEE;
  const freeShippingRemaining =
    totalItems === 0
      ? FREE_SHIPPING_THRESHOLD
      : roundCurrency(Math.max(0, FREE_SHIPPING_THRESHOLD - discountedSubtotal));
  const tax = roundCurrency(discountedSubtotal * TAX_RATE);
  const grandTotal = roundCurrency(discountedSubtotal + shipping + tax);

  return {
    uniqueItems,
    totalItems,
    subtotal,
    totalDiscount,
    discountedSubtotal,
    shipping,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    freeShippingRemaining,
    taxRate: TAX_RATE,
    tax,
    grandTotal,
  };
}

export function getCart() {
  const items = Array.from(cartItems.values()).map(formatCartItem);
  return {
    items,
    summary: getCartSummary(),
  };
}

export function addToCart(product, quantity = 1) {
  const parsedQty = Number(quantity);
  if (!Number.isInteger(parsedQty) || parsedQty <= 0) {
    throw createHttpError('Quantity must be a positive integer.', 400);
  }

  const availableStock = Number(product.stock ?? 0);
  if (availableStock <= 0) {
    throw createHttpError(`"${product.title}" is currently out of stock.`, 400);
  }

  const existing = cartItems.get(product.id);
  const nextQuantity = (existing?.quantity ?? 0) + parsedQty;

  if (nextQuantity > availableStock) {
    throw createHttpError(
      `Cannot add ${parsedQty} more. Only ${availableStock} unit(s) of "${product.title}" available in stock.`,
      400
    );
  }

  const itemRecord = {
    id: product.id,
    productId: product.id,
    title: product.title,
    price: Number(product.price),
    discountPercentage: Number(product.discountPercentage ?? 0),
    thumbnail: product.thumbnail ?? '',
    brand: product.brand ?? '',
    category: product.category ?? '',
    stock: availableStock,
    quantity: nextQuantity,
  };

  cartItems.set(product.id, itemRecord);

  return {
    created: !existing,
    item: formatCartItem(itemRecord),
    ...getCart(),
  };
}

export function updateCartItemQuantity(id, quantity) {
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) {
    throw createHttpError('Invalid cart item id.', 400);
  }

  const existing = cartItems.get(productId);
  if (!existing) {
    throw createHttpError(`Cart item with id ${productId} not found.`, 404);
  }

  const parsedQty = Number(quantity);
  if (!Number.isInteger(parsedQty) || parsedQty < 0) {
    throw createHttpError('Quantity must be an integer greater than or equal to 0.', 400);
  }

  if (parsedQty === 0) {
    cartItems.delete(productId);
    return {
      removed: true,
      item: null,
      ...getCart(),
    };
  }

  if (parsedQty > existing.stock) {
    throw createHttpError(
      `Only ${existing.stock} unit(s) of "${existing.title}" available in stock.`,
      400
    );
  }

  const updated = { ...existing, quantity: parsedQty };
  cartItems.set(productId, updated);

  return {
    removed: false,
    item: formatCartItem(updated),
    ...getCart(),
  };
}

export function removeCartItem(id) {
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) {
    throw createHttpError('Invalid cart item id.', 400);
  }

  const existing = cartItems.get(productId);
  if (!existing) {
    throw createHttpError(`Cart item with id ${productId} not found.`, 404);
  }

  cartItems.delete(productId);
  return {
    deletedId: productId,
    deletedItem: formatCartItem(existing),
    ...getCart(),
  };
}

export function clearCart() {
  cartItems.clear();
  return {
    message: 'Cart cleared successfully.',
    ...getCart(),
  };
}

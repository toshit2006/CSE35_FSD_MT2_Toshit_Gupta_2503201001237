const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'
).replace(/\/$/, '');

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}`);
  }

  return data;
}

export function fetchProducts({ category, sortBy, order } = {}) {
  const params = new URLSearchParams();
  if (category && category !== 'all') params.set('category', category);
  if (sortBy) params.set('sortBy', sortBy);
  if (order) params.set('order', order);

  const queryString = params.toString();
  return request(`/products${queryString ? `?${queryString}` : ''}`);
}

export function fetchProductById(id) {
  return request(`/products/${id}`);
}

export function searchProducts(query) {
  const params = new URLSearchParams({ q: query });
  return request(`/products/search?${params.toString()}`);
}

export function fetchCart() {
  return request('/cart');
}

export function fetchCartSummary() {
  return request('/cart/summary');
}

export function addToCart(productId, quantity = 1) {
  return request('/cart', {
    method: 'POST',
    body: JSON.stringify({ productId, quantity }),
  });
}

export function updateCartItemQuantity(productId, quantity) {
  return request(`/cart/${productId}`, {
    method: 'PUT',
    body: JSON.stringify({ quantity }),
  });
}

export function removeCartItem(productId) {
  return request(`/cart/${productId}`, {
    method: 'DELETE',
  });
}

export function clearCart() {
  return request('/cart/', {
    method: 'DELETE',
  });
}

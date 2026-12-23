const DUMMYJSON_PRODUCTS_URL = 'https://dummyjson.com/products';
const CACHE_TTL_MS = 5 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 10000;

let productsCache = [];
let productsById = new Map();
let lastFetchedAt = 0;
let pendingLoadPromise = null;

function createHttpError(message, status = 500) {
  const error = new Error(message);
  error.status = status;
  return error;
}

async function fetchJson(url) {
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw createHttpError(
      `Upstream product service responded with status ${response.status}`,
      response.status === 404 ? 404 : 502
    );
  }

  return response.json();
}

function setProductsCache(products) {
  productsCache = Array.isArray(products) ? products : [];
  productsById = new Map(productsCache.map((product) => [product.id, product]));
  lastFetchedAt = Date.now();
}

export async function loadProductsDatabase(forceRefresh = false) {
  const isCacheFresh =
    !forceRefresh &&
    productsCache.length > 0 &&
    Date.now() - lastFetchedAt < CACHE_TTL_MS;

  if (isCacheFresh) {
    return productsCache;
  }

  if (pendingLoadPromise) {
    return pendingLoadPromise;
  }

  pendingLoadPromise = (async () => {
    try {
      const data = await fetchJson(`${DUMMYJSON_PRODUCTS_URL}?limit=0`);
      setProductsCache(data.products);
      return productsCache;
    } catch (error) {
      if (productsCache.length > 0) {
        console.warn('Using cached products after refresh error:', error.message);
        return productsCache;
      }
      throw createHttpError(
        `Unable to load products from DummyJSON: ${error.message}`,
        503
      );
    } finally {
      pendingLoadPromise = null;
    }
  })();

  return pendingLoadPromise;
}

function getUniqueCategories(products) {
  const categories = new Set(
    products.map((product) => product.category).filter(Boolean)
  );
  return Array.from(categories).sort((a, b) => a.localeCompare(b));
}

function sortProducts(products, sortBy, order = 'asc') {
  if (!sortBy) return products;

  const direction = order === 'desc' ? -1 : 1;
  return [...products].sort((a, b) => {
    if (sortBy === 'price' || sortBy === 'rating') {
      return ((a[sortBy] ?? 0) - (b[sortBy] ?? 0)) * direction;
    }
    if (sortBy === 'title') {
      return String(a.title ?? '').localeCompare(String(b.title ?? '')) * direction;
    }
    return 0;
  });
}

export async function getAllProducts({ category, limit, skip, sortBy, order } = {}) {
  const allProducts = await loadProductsDatabase();
  const categories = getUniqueCategories(allProducts);

  let filtered = allProducts;
  if (category && category.toLowerCase() !== 'all') {
    const normalizedCategory = category.toLowerCase();
    filtered = filtered.filter(
      (product) => String(product.category ?? '').toLowerCase() === normalizedCategory
    );
  }

  const sorted = sortProducts(filtered, sortBy, order);
  const parsedSkip = Number.isFinite(Number(skip)) && Number(skip) > 0 ? Number(skip) : 0;
  const parsedLimit =
    limit !== undefined && Number.isFinite(Number(limit)) && Number(limit) > 0
      ? Number(limit)
      : sorted.length;

  const paginated = sorted.slice(parsedSkip, parsedSkip + parsedLimit);

  return {
    products: paginated,
    total: sorted.length,
    skip: parsedSkip,
    limit: paginated.length,
    categories,
    source: DUMMYJSON_PRODUCTS_URL,
  };
}

export async function getProductById(id) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    throw createHttpError('Invalid product id. Expected a positive integer.', 400);
  }

  try {
    await loadProductsDatabase();
    if (productsById.has(numericId)) {
      return productsById.get(numericId);
    }
  } catch {
    // Fall through to single-product upstream fetch
  }

  try {
    const product = await fetchJson(`${DUMMYJSON_PRODUCTS_URL}/${numericId}`);
    return product;
  } catch (error) {
    if (error.status === 404) {
      throw createHttpError(`Product with id ${numericId} not found`, 404);
    }
    throw createHttpError(
      `Unable to fetch product ${numericId}: ${error.message}`,
      error.status || 502
    );
  }
}

function searchInMemory(products, query) {
  const q = query.toLowerCase();
  return products.filter((product) => {
    const searchable = [
      product.title,
      product.description,
      product.category,
      product.brand,
      ...(Array.isArray(product.tags) ? product.tags : []),
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return searchable.includes(q);
  });
}

export async function searchProducts(query) {
  const trimmedQuery = String(query ?? '').trim();
  if (!trimmedQuery) {
    return getAllProducts();
  }

  const allProducts = await loadProductsDatabase();
  const categories = getUniqueCategories(allProducts);

  try {
    const searchUrl = `${DUMMYJSON_PRODUCTS_URL}/search?q=${encodeURIComponent(trimmedQuery)}&limit=0`;
    const data = await fetchJson(searchUrl);
    const results = Array.isArray(data.products) ? data.products : [];
    return {
      products: results,
      total: results.length,
      query: trimmedQuery,
      categories,
      source: `${DUMMYJSON_PRODUCTS_URL}/search`,
    };
  } catch {
    const fallbackResults = searchInMemory(allProducts, trimmedQuery);
    return {
      products: fallbackResults,
      total: fallbackResults.length,
      query: trimmedQuery,
      categories,
      source: 'cached-dummyjson-products',
    };
  }
}

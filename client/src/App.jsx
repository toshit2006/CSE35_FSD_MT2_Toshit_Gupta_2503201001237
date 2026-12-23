import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  addToCart,
  clearCart,
  fetchCart,
  fetchCartSummary,
  fetchProducts,
  removeCartItem,
  searchProducts,
  updateCartItemQuantity,
} from './api/shopApi';
import CartDrawer from './components/CartDrawer';
import CategoryFilter from './components/CategoryFilter';
import Navbar from './components/Navbar';
import ProductDetailModal from './components/ProductDetailModal';
import ProductList from './components/ProductList';
import Toast from './components/Toast';

const SORT_MAP = {
  featured: { sortBy: undefined, order: undefined },
  'price-asc': { sortBy: 'price', order: 'asc' },
  'price-desc': { sortBy: 'price', order: 'desc' },
  'rating-desc': { sortBy: 'rating', order: 'desc' },
  'title-asc': { sortBy: 'title', order: 'asc' },
};

export default function App() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [sortOption, setSortOption] = useState('featured');

  const [searchInput, setSearchInput] = useState('');
  const [activeSearchQuery, setActiveSearchQuery] = useState('');

  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState('');

  const [cartItems, setCartItems] = useState([]);
  const [cartSummary, setCartSummary] = useState(null);
  const [busyProductId, setBusyProductId] = useState(null);
  const [isCartBusy, setIsCartBusy] = useState(false);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const cartItemsMap = useMemo(() => {
    return new Map(cartItems.map((item) => [item.productId ?? item.id, item]));
  }, [cartItems]);

  const loadCatalog = useCallback(async () => {
    setProductsLoading(true);
    setProductsError('');

    try {
      let data;
      if (activeSearchQuery) {
        data = await searchProducts(activeSearchQuery);
      } else {
        const sortParams = SORT_MAP[sortOption] || {};
        data = await fetchProducts({
          category: activeCategory,
          ...sortParams,
        });
      }

      setProducts(data.products || []);
      if (Array.isArray(data.categories) && data.categories.length > 0) {
        setCategories(data.categories);
      }
    } catch (error) {
      setProductsError(error.message || 'Unable to load products from backend.');
    } finally {
      setProductsLoading(false);
    }
  }, [activeCategory, activeSearchQuery, sortOption]);

  const syncCartState = useCallback(async () => {
    try {
      const [cartData, summaryData] = await Promise.all([
        fetchCart(),
        fetchCartSummary(),
      ]);
      setCartItems(cartData.items || []);
      setCartSummary(summaryData);
    } catch {
      // Backend error toast handled on active user actions
    }
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  useEffect(() => {
    syncCartState();
  }, [syncCartState]);

  useEffect(() => {
    const trimmed = searchInput.trim();
    const timer = window.setTimeout(() => {
      setActiveSearchQuery(trimmed);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setActiveSearchQuery(searchInput.trim());
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setActiveSearchQuery('');
  };

  const handleResetHome = () => {
    setSearchInput('');
    setActiveSearchQuery('');
    setActiveCategory('all');
    setSortOption('featured');
  };

  const refreshSummary = async (fallbackSummary) => {
    try {
      const latestSummary = await fetchCartSummary();
      setCartSummary(latestSummary);
    } catch {
      if (fallbackSummary) setCartSummary(fallbackSummary);
    }
  };

  const handleAddToCart = async (productId, quantity = 1) => {
    setBusyProductId(productId);
    setOrderPlaced(false);
    try {
      const data = await addToCart(productId, quantity);
      setCartItems(data.items || []);
      await refreshSummary(data.summary);
      addToast(data.message || 'Item added to cart');
    } catch (error) {
      addToast(error.message, 'error');
    } finally {
      setBusyProductId(null);
    }
  };

  const handleUpdateQuantity = async (productId, nextQuantity) => {
    setBusyProductId(productId);
    try {
      if (nextQuantity <= 0) {
        const data = await removeCartItem(productId);
        setCartItems(data.items || []);
        await refreshSummary(data.summary);
        addToast(data.message || 'Item removed from cart');
      } else {
        const data = await updateCartItemQuantity(productId, nextQuantity);
        setCartItems(data.items || []);
        await refreshSummary(data.summary);
      }
    } catch (error) {
      addToast(error.message, 'error');
    } finally {
      setBusyProductId(null);
    }
  };

  const handleRemoveItem = async (productId) => {
    setBusyProductId(productId);
    try {
      const data = await removeCartItem(productId);
      setCartItems(data.items || []);
      await refreshSummary(data.summary);
      addToast(data.message || 'Item removed from cart');
    } catch (error) {
      addToast(error.message, 'error');
    } finally {
      setBusyProductId(null);
    }
  };

  const handleClearCart = async () => {
    setIsCartBusy(true);
    try {
      const data = await clearCart();
      setCartItems(data.items || []);
      await refreshSummary(data.summary);
      addToast('Cart cleared');
    } catch (error) {
      addToast(error.message, 'error');
    } finally {
      setIsCartBusy(false);
    }
  };

  const handleCheckout = async () => {
    setIsCartBusy(true);
    try {
      const data = await clearCart();
      setCartItems(data.items || []);
      await refreshSummary(data.summary);
      setOrderPlaced(true);
      addToast('Order placed successfully!');
    } catch (error) {
      addToast(error.message, 'error');
    } finally {
      setIsCartBusy(false);
    }
  };

  const handleOpenCart = () => {
    setOrderPlaced(false);
    setIsCartOpen(true);
    syncCartState();
  };

  return (
    <div className="app-shell">
      <Navbar
        searchInput={searchInput}
        onSearchChange={setSearchInput}
        onSearchSubmit={handleSearchSubmit}
        onClearSearch={handleClearSearch}
        cartSummary={cartSummary}
        onOpenCart={handleOpenCart}
        onResetHome={handleResetHome}
      />

      <main className="container main-content">
        <CategoryFilter
          categories={categories}
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
          sortOption={sortOption}
          onSortChange={setSortOption}
          totalCount={products.length}
          isSearchActive={Boolean(activeSearchQuery)}
          searchQuery={activeSearchQuery}
        />

        <ProductList
          products={products}
          cartItemsMap={cartItemsMap}
          busyProductId={busyProductId}
          loading={productsLoading}
          error={productsError}
          searchQuery={activeSearchQuery}
          onAddToCart={handleAddToCart}
          onUpdateQuantity={handleUpdateQuantity}
          onSelectProduct={setSelectedProductId}
          onRetry={loadCatalog}
          onResetSearch={handleResetHome}
        />
      </main>

      <footer className="app-footer">
        <div className="container footer-inner">
          <p>ShopSphere — React Frontend + Express Backend</p>
          <p>Catalog powered via Express API</p>
        </div>
      </footer>

      <ProductDetailModal
        productId={selectedProductId}
        cartItem={selectedProductId ? cartItemsMap.get(selectedProductId) : null}
        isBusy={busyProductId === selectedProductId}
        onClose={() => setSelectedProductId(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        summary={cartSummary}
        busyItemId={busyProductId}
        isCartBusy={isCartBusy}
        orderPlaced={orderPlaced}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onCheckout={handleCheckout}
        onDismissOrder={() => setOrderPlaced(false)}
      />

      <Toast toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

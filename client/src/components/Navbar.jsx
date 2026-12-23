import { Search, ShoppingBag, ShoppingCart, X } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

export default function Navbar({
  searchInput,
  onSearchChange,
  onSearchSubmit,
  onClearSearch,
  cartSummary,
  onOpenCart,
  onResetHome,
}) {
  const totalItems = cartSummary?.totalItems ?? 0;
  const grandTotal = cartSummary?.grandTotal ?? 0;

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <button
          type="button"
          className="brand-btn"
          onClick={onResetHome}
          aria-label="ShopSphere Home"
        >
          <span className="brand-icon">
            <ShoppingBag size={20} strokeWidth={2.2} />
          </span>
          <span className="brand-text">
            <strong>ShopSphere</strong>
            <small>Curated Store</small>
          </span>
        </button>

        <form className="search-form" onSubmit={onSearchSubmit} role="search">
          <Search size={18} className="search-icon" aria-hidden="true" />
          <input
            type="search"
            className="search-input"
            placeholder="Search products (e.g. phone, laptop, watch)..."
            value={searchInput}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search products"
          />
          {searchInput && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={onClearSearch}
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
          <button type="submit" className="search-submit-btn">
            Search
          </button>
        </form>

        <button
          type="button"
          className="cart-trigger-btn"
          onClick={onOpenCart}
          aria-label={`Open shopping cart with ${totalItems} items`}
        >
          <span className="cart-trigger-icon">
            <ShoppingCart size={20} />
            {totalItems > 0 && <span className="cart-badge">{totalItems}</span>}
          </span>
          <span className="cart-trigger-meta">
            <span className="cart-trigger-label">Cart</span>
            <span className="cart-trigger-total">{formatCurrency(grandTotal)}</span>
          </span>
        </button>
      </div>
    </header>
  );
}

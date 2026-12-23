import { AlertCircle, PackageSearch, RotateCcw } from 'lucide-react';
import ProductCard from './ProductCard';

export default function ProductList({
  products,
  cartItemsMap,
  busyProductId,
  loading,
  error,
  searchQuery,
  onAddToCart,
  onUpdateQuantity,
  onSelectProduct,
  onRetry,
  onResetSearch,
}) {
  if (loading) {
    return (
      <div className="product-grid" aria-busy="true" aria-label="Loading products">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div key={idx} className="product-skeleton">
            <div className="skeleton-img" />
            <div className="skeleton-body">
              <div className="skeleton-line short" />
              <div className="skeleton-line" />
              <div className="skeleton-line medium" />
              <div className="skeleton-btn" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-box error-box" role="alert">
        <AlertCircle size={36} />
        <h2>Could not load products</h2>
        <p>{error}</p>
        <button type="button" className="primary-btn" onClick={onRetry}>
          <RotateCcw size={16} />
          <span>Try Again</span>
        </button>
      </div>
    );
  }

  if (!products.length) {
    return (
      <div className="state-box empty-box">
        <PackageSearch size={40} />
        <h2>No matching products found</h2>
        <p>
          {searchQuery
            ? `We couldn't find any products matching "${searchQuery}".`
            : 'No products are available in this category right now.'}
        </p>
        <button type="button" className="primary-btn" onClick={onResetSearch}>
          Browse All Products
        </button>
      </div>
    );
  }

  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          cartItem={cartItemsMap.get(product.id)}
          isBusy={busyProductId === product.id}
          onAddToCart={onAddToCart}
          onUpdateQuantity={onUpdateQuantity}
          onSelectProduct={onSelectProduct}
        />
      ))}
    </div>
  );
}

import { Eye, Minus, Plus, ShoppingCart, Star } from 'lucide-react';
import {
  formatCategoryLabel,
  formatCurrency,
  getDiscountedPrice,
} from '../utils/formatters';

export default function ProductCard({
  product,
  cartItem,
  isBusy,
  onAddToCart,
  onUpdateQuantity,
  onSelectProduct,
}) {
  const discountedPrice = getDiscountedPrice(
    product.price,
    product.discountPercentage
  );
  const hasDiscount = Number(product.discountPercentage) >= 1;
  const isOutOfStock = Number(product.stock) <= 0;
  const qtyInCart = cartItem?.quantity ?? 0;

  return (
    <article className="product-card">
      <div className="product-media">
        <button
          type="button"
          className="product-image-btn"
          onClick={() => onSelectProduct(product.id)}
          aria-label={`View details for ${product.title}`}
        >
          <img
            src={product.thumbnail}
            alt={product.title}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src =
                'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="220" viewBox="0 0 300 220"><rect width="300" height="220" fill="%23f1f5f9"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%2394a3b8" font-family="sans-serif" font-size="14">No Image</text></svg>';
            }}
          />
        </button>

        {hasDiscount && (
          <span className="discount-badge">
            -{Math.round(product.discountPercentage)}%
          </span>
        )}

        <button
          type="button"
          className="quick-view-btn"
          onClick={() => onSelectProduct(product.id)}
          title="Quick view details"
        >
          <Eye size={15} />
          <span>Details</span>
        </button>
      </div>

      <div className="product-body">
        <div className="product-meta-row">
          <span className="product-category">
            {formatCategoryLabel(product.category)}
          </span>
          <span className="product-rating" title={`Rated ${product.rating} out of 5`}>
            <Star size={13} fill="currentColor" />
            <span>{Number(product.rating || 0).toFixed(1)}</span>
          </span>
        </div>

        <button
          type="button"
          className="product-title-btn"
          onClick={() => onSelectProduct(product.id)}
        >
          <h3>{product.title}</h3>
        </button>

        <p className="product-desc">{product.description}</p>

        <div className="product-footer">
          <div className="price-block">
            <span className="price-current">{formatCurrency(discountedPrice)}</span>
            {hasDiscount && (
              <span className="price-original">{formatCurrency(product.price)}</span>
            )}
          </div>

          <span
            className={`stock-pill ${
              isOutOfStock
                ? 'out'
                : product.stock <= 5
                  ? 'low'
                  : 'in'
            }`}
          >
            {isOutOfStock
              ? 'Out of stock'
              : product.stock <= 5
                ? `Only ${product.stock} left`
                : 'In stock'}
          </span>
        </div>

        <div className="product-actions">
          {qtyInCart > 0 ? (
            <div className="qty-stepper full-width" aria-label={`Quantity for ${product.title}`}>
              <button
                type="button"
                className="qty-btn"
                disabled={isBusy}
                onClick={() => onUpdateQuantity(product.id, qtyInCart - 1)}
                aria-label={`Decrease quantity of ${product.title}`}
              >
                <Minus size={15} />
              </button>
              <span className="qty-value">{qtyInCart} in cart</span>
              <button
                type="button"
                className="qty-btn"
                disabled={isBusy || qtyInCart >= product.stock}
                onClick={() => onUpdateQuantity(product.id, qtyInCart + 1)}
                aria-label={`Increase quantity of ${product.title}`}
              >
                <Plus size={15} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="add-to-cart-btn"
              disabled={isOutOfStock || isBusy}
              onClick={() => onAddToCart(product.id, 1)}
            >
              <ShoppingCart size={16} />
              <span>{isBusy ? 'Adding...' : isOutOfStock ? 'Unavailable' : 'Add to Cart'}</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

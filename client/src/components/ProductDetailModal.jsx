import { useEffect, useState } from 'react';
import {
  Check,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  X,
} from 'lucide-react';
import { fetchProductById } from '../api/shopApi';
import {
  formatCategoryLabel,
  formatCurrency,
  getDiscountedPrice,
} from '../utils/formatters';

export default function ProductDetailModal({
  productId,
  cartItem,
  isBusy,
  onClose,
  onAddToCart,
}) {
  const [product, setProduct] = useState(null);
  const [activeImage, setActiveImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!productId) return undefined;

    let isCancelled = false;
    setLoading(true);
    setError('');
    setQuantity(1);

    fetchProductById(productId)
      .then((data) => {
        if (isCancelled) return;
        setProduct(data);
        setActiveImage(data.images?.[0] || data.thumbnail || '');
      })
      .catch((err) => {
        if (!isCancelled) {
          setError(err.message || 'Failed to load product details.');
        }
      })
      .finally(() => {
        if (!isCancelled) setLoading(false);
      });

    return () => {
      isCancelled = true;
    };
  }, [productId]);

  useEffect(() => {
    if (!productId) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [productId, onClose]);

  if (!productId) return null;

  const images = product
    ? Array.from(
        new Set([product.thumbnail, ...(product.images || [])].filter(Boolean))
      )
    : [];
  const discountedPrice = product
    ? getDiscountedPrice(product.price, product.discountPercentage)
    : 0;
  const maxAddable = product
    ? Math.max(0, product.stock - (cartItem?.quantity ?? 0))
    : 0;

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Product details"
    >
      <div className="modal-panel">
        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Close product details"
        >
          <X size={20} />
        </button>

        {loading ? (
          <div className="modal-loading">
            <div className="spinner" />
            <p>Loading product details...</p>
          </div>
        ) : error ? (
          <div className="modal-error">
            <p>{error}</p>
            <button type="button" className="primary-btn" onClick={onClose}>
              Close
            </button>
          </div>
        ) : (
          product && (
            <div className="modal-content-grid">
              <div className="modal-gallery">
                <div className="modal-main-image">
                  <img
                    src={activeImage || product.thumbnail}
                    alt={product.title}
                  />
                </div>
                {images.length > 1 && (
                  <div className="modal-thumbnails">
                    {images.map((imgUrl, index) => (
                      <button
                        key={imgUrl}
                        type="button"
                        className={`thumb-btn ${
                          activeImage === imgUrl ? 'active' : ''
                        }`}
                        onClick={() => setActiveImage(imgUrl)}
                        aria-label={`View image ${index + 1}`}
                      >
                        <img src={imgUrl} alt="" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="modal-details">
                <div className="modal-badges">
                  <span className="product-category">
                    {formatCategoryLabel(product.category)}
                  </span>
                  {product.brand && (
                    <span className="brand-pill">{product.brand}</span>
                  )}
                  <span className="product-rating">
                    <Star size={14} fill="currentColor" />
                    <span>{Number(product.rating || 0).toFixed(1)}</span>
                  </span>
                </div>

                <h2>{product.title}</h2>
                <p className="modal-description">{product.description}</p>

                <div className="modal-price-row">
                  <span className="modal-price">
                    {formatCurrency(discountedPrice)}
                  </span>
                  {product.discountPercentage >= 1 && (
                    <>
                      <span className="price-original">
                        {formatCurrency(product.price)}
                      </span>
                      <span className="savings-pill">
                        Save {Math.round(product.discountPercentage)}%
                      </span>
                    </>
                  )}
                </div>

                <div className="modal-info-list">
                  <div>
                    <Check size={15} />
                    <span>
                      {product.availabilityStatus || 'In Stock'} ({product.stock}{' '}
                      available)
                    </span>
                  </div>
                  {product.shippingInformation && (
                    <div>
                      <Truck size={15} />
                      <span>{product.shippingInformation}</span>
                    </div>
                  )}
                  {product.warrantyInformation && (
                    <div>
                      <ShieldCheck size={15} />
                      <span>{product.warrantyInformation}</span>
                    </div>
                  )}
                </div>

                {cartItem && (
                  <p className="in-cart-note">
                    Currently {cartItem.quantity} in your cart.
                  </p>
                )}

                <div className="modal-buy-row">
                  <div className="qty-stepper" aria-label="Select quantity">
                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1 || maxAddable === 0}
                      aria-label="Decrease quantity"
                    >
                      <Minus size={15} />
                    </button>
                    <span className="qty-value">{quantity}</span>
                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() =>
                        setQuantity((q) => Math.min(maxAddable || 1, q + 1))
                      }
                      disabled={quantity >= maxAddable}
                      aria-label="Increase quantity"
                    >
                      <Plus size={15} />
                    </button>
                  </div>

                  <button
                    type="button"
                    className="add-to-cart-btn modal-add-btn"
                    disabled={maxAddable <= 0 || isBusy}
                    onClick={() => {
                      onAddToCart(product.id, quantity);
                      onClose();
                    }}
                  >
                    <ShoppingCart size={17} />
                    <span>
                      {product.stock <= 0
                        ? 'Out of stock'
                        : maxAddable <= 0
                          ? 'Max stock in cart'
                          : isBusy
                            ? 'Adding...'
                            : `Add ${quantity} to Cart`}
                    </span>
                  </button>
                </div>

                {Array.isArray(product.reviews) && product.reviews.length > 0 && (
                  <div className="modal-reviews">
                    <h4>Customer Reviews</h4>
                    <div className="reviews-list">
                      {product.reviews.slice(0, 3).map((review, idx) => (
                        <div key={idx} className="review-item">
                          <div className="review-header">
                            <strong>{review.reviewerName}</strong>
                            <span className="product-rating">
                              <Star size={12} fill="currentColor" />
                              {review.rating}
                            </span>
                          </div>
                          <p>{review.comment}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}

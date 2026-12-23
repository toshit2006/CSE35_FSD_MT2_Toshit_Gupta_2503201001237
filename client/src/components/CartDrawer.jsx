import { useEffect } from 'react';
import { CheckCircle2, ShoppingBag, Trash2, X } from 'lucide-react';
import CartItem from './CartItem';
import CartSummary from './CartSummary';

export default function CartDrawer({
  isOpen,
  items,
  summary,
  busyItemId,
  isCartBusy,
  orderPlaced,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onCheckout,
  onDismissOrder,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="drawer-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
    >
      <aside className="drawer-panel">
        <div className="drawer-header">
          <div className="drawer-title">
            <ShoppingBag size={20} />
            <h2>Your Cart</h2>
            <span className="drawer-count">{summary?.totalItems ?? 0}</span>
          </div>

          <div className="drawer-header-actions">
            {items.length > 0 && (
              <button
                type="button"
                className="clear-cart-btn"
                disabled={isCartBusy}
                onClick={onClearCart}
              >
                <Trash2 size={14} />
                <span>Clear Cart</span>
              </button>
            )}
            <button
              type="button"
              className="drawer-close-btn"
              onClick={onClose}
              aria-label="Close cart"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {orderPlaced ? (
          <div className="drawer-empty order-confirmed">
            <CheckCircle2 size={48} className="success-icon" />
            <h3>Order Confirmed!</h3>
            <p>
              Thank you for shopping with ShopSphere. Your order has been placed
              and your cart has been cleared.
            </p>
            <button
              type="button"
              className="primary-btn"
              onClick={() => {
                onDismissOrder();
                onClose();
              }}
            >
              Continue Shopping
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="drawer-empty">
            <ShoppingBag size={44} />
            <h3>Your cart is empty</h3>
            <p>
              Explore our catalog and add items to see your live cart summary.
            </p>
            <button type="button" className="primary-btn" onClick={onClose}>
              Browse Products
            </button>
          </div>
        ) : (
          <>
            <ul className="cart-items-list">
              {items.map((item) => (
                <CartItem
                  key={item.id}
                  item={item}
                  isBusy={isCartBusy || busyItemId === item.id}
                  onUpdateQuantity={onUpdateQuantity}
                  onRemove={onRemoveItem}
                />
              ))}
            </ul>
            <CartSummary
              summary={summary}
              isBusy={isCartBusy}
              onCheckout={onCheckout}
            />
          </>
        )}
      </aside>
    </div>
  );
}

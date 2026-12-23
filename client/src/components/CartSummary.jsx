import { ArrowRight, Truck } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

export default function CartSummary({ summary, isBusy, onCheckout }) {
  const {
    totalItems = 0,
    subtotal = 0,
    totalDiscount = 0,
    discountedSubtotal = 0,
    shipping = 0,
    freeShippingThreshold = 50,
    freeShippingRemaining = 50,
    tax = 0,
    grandTotal = 0,
  } = summary || {};

  const shippingProgress = Math.min(
    100,
    Math.round((discountedSubtotal / freeShippingThreshold) * 100)
  );

  return (
    <div className="cart-summary">
      <div className="shipping-progress-box">
        <div className="shipping-progress-text">
          <Truck size={15} />
          {freeShippingRemaining === 0 ? (
            <span>You unlocked <strong>FREE shipping!</strong></span>
          ) : (
            <span>
              Add <strong>{formatCurrency(freeShippingRemaining)}</strong> more
              for free shipping
            </span>
          )}
        </div>
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${shippingProgress}%` }}
          />
        </div>
      </div>

      <dl className="summary-rows">
        <div className="summary-row">
          <dt>Items ({totalItems})</dt>
          <dd>{formatCurrency(subtotal)}</dd>
        </div>

        {totalDiscount > 0 && (
          <div className="summary-row discount">
            <dt>Discount savings</dt>
            <dd>-{formatCurrency(totalDiscount)}</dd>
          </div>
        )}

        <div className="summary-row">
          <dt>Shipping</dt>
          <dd>{shipping === 0 ? 'Free' : formatCurrency(shipping)}</dd>
        </div>

        <div className="summary-row">
          <dt>Estimated tax (8%)</dt>
          <dd>{formatCurrency(tax)}</dd>
        </div>

        <div className="summary-row total">
          <dt>Total</dt>
          <dd>{formatCurrency(grandTotal)}</dd>
        </div>
      </dl>

      <button
        type="button"
        className="checkout-btn"
        disabled={isBusy || totalItems === 0}
        onClick={onCheckout}
      >
        <span>Place Order • {formatCurrency(grandTotal)}</span>
        <ArrowRight size={17} />
      </button>
    </div>
  );
}

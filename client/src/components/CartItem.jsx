import { Minus, Plus, Trash2 } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

export default function CartItem({ item, isBusy, onUpdateQuantity, onRemove }) {
  return (
    <li className="cart-item">
      <img
        src={item.thumbnail}
        alt={item.title}
        className="cart-item-img"
      />

      <div className="cart-item-info">
        <div className="cart-item-header">
          <h4>{item.title}</h4>
          <button
            type="button"
            className="icon-danger-btn"
            disabled={isBusy}
            onClick={() => onRemove(item.id)}
            aria-label={`Remove ${item.title} from cart`}
            title="Remove item"
          >
            <Trash2 size={15} />
          </button>
        </div>

        <div className="cart-item-price-meta">
          <span>{formatCurrency(item.discountedUnitPrice)} each</span>
          {item.lineSavings > 0 && (
            <span className="cart-savings-tag">
              Saved {formatCurrency(item.lineSavings)}
            </span>
          )}
        </div>

        <div className="cart-item-controls">
          <div className="qty-stepper compact">
            <button
              type="button"
              className="qty-btn"
              disabled={isBusy}
              onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
              aria-label={`Decrease ${item.title} quantity`}
            >
              <Minus size={14} />
            </button>
            <span className="qty-value">{item.quantity}</span>
            <button
              type="button"
              className="qty-btn"
              disabled={isBusy || item.quantity >= item.stock}
              onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
              aria-label={`Increase ${item.title} quantity`}
            >
              <Plus size={14} />
            </button>
          </div>

          <strong className="cart-item-total">
            {formatCurrency(item.lineTotal)}
          </strong>
        </div>
      </div>
    </li>
  );
}

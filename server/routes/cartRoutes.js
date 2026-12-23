import { Router } from 'express';
import { getProductById } from '../services/productService.js';
import {
  addToCart,
  clearCart,
  getCart,
  getCartSummary,
  removeCartItem,
  updateCartItemQuantity,
} from '../services/cartService.js';

const router = Router();

router.get('/summary', (_req, res) => {
  res.json(getCartSummary());
});

router.get('/', (_req, res) => {
  res.json(getCart());
});

router.post('/', async (req, res, next) => {
  try {
    const rawProductId = req.body?.productId ?? req.body?.id;
    const quantity = req.body?.quantity ?? 1;

    if (rawProductId === undefined || rawProductId === null) {
      return res.status(400).json({ error: 'productId is required.' });
    }

    const product = await getProductById(rawProductId);
    const result = addToCart(product, quantity);

    res.status(result.created ? 201 : 200).json({
      message: result.created
        ? `Added "${product.title}" to cart.`
        : `Updated "${product.title}" quantity in cart.`,
      ...result,
    });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', (req, res, next) => {
  try {
    if (req.body?.quantity === undefined) {
      return res.status(400).json({ error: 'quantity is required.' });
    }

    const result = updateCartItemQuantity(req.params.id, req.body.quantity);
    res.json({
      message: result.removed
        ? 'Item removed from cart.'
        : 'Cart item quantity updated.',
      ...result,
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', (req, res, next) => {
  try {
    const result = removeCartItem(req.params.id);
    res.json({
      message: `Removed "${result.deletedItem.title}" from cart.`,
      ...result,
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/', (_req, res) => {
  const result = clearCart();
  res.json(result);
});

export default router;

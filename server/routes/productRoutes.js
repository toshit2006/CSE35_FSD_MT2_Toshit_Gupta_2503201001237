import { Router } from 'express';
import {
  getAllProducts,
  getProductById,
  searchProducts,
} from '../services/productService.js';

const router = Router();

// Register /search before /:id so "search" is not interpreted as a product id
router.get('/search', async (req, res, next) => {
  try {
    const query = req.query.q ?? '';
    const result = await searchProducts(query);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const { category, limit, skip, sortBy, order } = req.query;
    const result = await getAllProducts({ category, limit, skip, sortBy, order });
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const product = await getProductById(req.params.id);
    res.json(product);
  } catch (error) {
    next(error);
  }
});

export default router;

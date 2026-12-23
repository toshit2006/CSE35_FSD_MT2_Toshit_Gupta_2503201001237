import cors from 'cors';
import express from 'express';
import cartRoutes from './routes/cartRoutes.js';
import productRoutes from './routes/productRoutes.js';
import { loadProductsDatabase } from './services/productService.js';

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'shopping-cart-backend' });
});

app.use('/products', productRoutes);
app.use('/cart', cartRoutes);

app.use((req, res) => {
  res.status(404).json({
    error: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  res.status(status).json({
    error: err.message || 'Internal server error',
  });
});

app.listen(PORT, () => {
  console.log(`Express server running at http://localhost:${PORT}`);
  loadProductsDatabase()
    .then((products) => {
      console.log(
        `Loaded ${products.length} products from https://dummyjson.com/products`
      );
    })
    .catch((error) => {
      console.warn(
        `Initial product preload skipped (${error.message}). Will retry on first request.`
      );
    });
});

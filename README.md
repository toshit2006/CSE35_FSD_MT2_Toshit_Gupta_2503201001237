# Responsive Shopping Cart Application (React + Express)

A full-stack responsive shopping cart application with a **React** frontend (`client/`) and an **Express** backend (`server/`) powered by product data from [https://dummyjson.com/products](https://dummyjson.com/products). The React application communicates strictly with the Express backend.

## Project Structure

```text
Shopping Cart Application/
├── server/
│   ├── index.js
│   ├── package.json
│   ├── routes/
│   │   ├── cartRoutes.js
│   │   └── productRoutes.js
│   └── services/
│       ├── cartService.js
│       └── productService.js
└── client/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css
        ├── api/
        │   └── shopApi.js
        ├── utils/
        │   └── formatters.js
        └── components/
            ├── CartDrawer.jsx
            ├── CartItem.jsx
            ├── CartSummary.jsx
            ├── CategoryFilter.jsx
            ├── Navbar.jsx
            ├── ProductCard.jsx
            ├── ProductDetailModal.jsx
            ├── ProductList.jsx
            └── Toast.jsx
```

## Running the Application

### 1. Start the Express Backend (Port 5000)

```bash
cd server
npm install
npm run dev
```

### 2. Start the React Frontend (Port 5173)

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## Backend API Reference

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/products` | Get all products (supports `?category=`, `?sortBy=`, `?order=`, `?limit=`, `?skip=`) |
| `GET` | `/products/:id` | Get product by ID |
| `GET` | `/products/search?q=phone` | Search products |
| `POST` | `/cart` | Add item (`{ productId, quantity }`) |
| `GET` | `/cart` | Show cart items and summary |
| `PUT` | `/cart/:id` | Update item quantity (`{ quantity }`) |
| `DELETE` | `/cart/:id` | Delete item from cart |
| `DELETE` | `/cart/` | Clear entire cart |
| `GET` | `/cart/summary` | Get cart summary totals |

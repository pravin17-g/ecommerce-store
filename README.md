# E-Commerce Storefront and Seller Admin Portal

## Project Overview

A responsive, frontend-only e-commerce application built with React and Vite. Buyers can browse and search a catalogue of 25 products, view product details and manage a shopping cart. A seller can log in with a demo account, view, add and edit products, and view a read-only list of mock orders.

There is no backend and no database. Product and order data start as local JSON files, and runtime changes are kept in the browser's `localStorage`.

## Features

### Buyer storefront
- Home page with a store introduction, product categories and selected products
- Product listing showing all 25 products
- Search by product name (case-insensitive)
- Category filter (All Categories, Electronics, Clothing, Home & Kitchen, Books, Accessories)
- Search and category filter work together, with a clear message when nothing matches
- Product details page, opened by product ID, with image, category, description, price and stock
- A friendly message for product IDs that do not exist
- Shopping cart: add products, increase or decrease quantity (limited to available stock), remove products, subtotal and total
- Cart contents persist across page refreshes

### Seller portal
- Demo seller login with form validation and error messages
- Seller product list (name, category, price, stock) with Edit and Add Product actions
- Add and edit products with validation and a local image upload with preview
- Read-only order list loaded from local mock data
- Seller pages are protected from normal unauthenticated navigation
- Products added or edited by the seller appear in the buyer storefront and survive refreshes

### General
- Loading indicators for every data-loading operation
- Error messages with a Try Again action when loading fails
- Responsive layout for desktop and mobile

## Technology Stack

- React 19
- Vite 8
- JavaScript (ES modules)
- React Router (`react-router-dom` 7)
- HTML and plain CSS (no CSS framework)
- Local JSON mock data and browser `localStorage`
- ESLint

## Project Structure

```
ecommerce-store/
├── public/
│   └── images/               # Product images used by the seed data
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── Footer.jsx
│   │   ├── ProductCard.jsx
│   │   ├── SearchBar.jsx
│   │   ├── CategoryFilter.jsx
│   │   ├── Loading.jsx
│   │   └── ErrorMessage.jsx
│   ├── context/
│   │   └── CartContext.jsx   # Shared cart state and localStorage persistence
│   ├── data/
│   │   ├── products.json    # Initial product data (25 products)
│   │   └── orders.json      # Mock orders (read-only)
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Products.jsx
│   │   ├── ProductDetails.jsx
│   │   ├── Cart.jsx
│   │   ├── SellerLogin.jsx
│   │   ├── SellerDashboard.jsx
│   │   ├── SellerProductForm.jsx
│   │   └── SellerOrders.jsx
│   ├── services/
│   │   └── mockApi.js       # Simulated asynchronous API over local data
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── eslint.config.js
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## Prerequisites

- **Node.js 20.19 or newer, or 22.12 or newer** (required by Vite 8). Check with `node -v`.
- **npm** (installed with Node.js). Check with `npm -v`.
- A modern web browser.

## Installation

```bash
git clone <your-repository-url>
cd ecommerce-store
npm install
```

## Running the Application

Start the development server:

```bash
npm run dev
```

Open the local address printed in the terminal, usually `http://localhost:5173/`.

Build the production bundle to verify that it compiles:

```bash
npm run build
```

Optionally preview the built bundle locally (this is not a deployment):

```bash
npm run preview
```

Run the linter:

```bash
npm run lint
```

## Demo Seller Credentials

| Field | Value |
|---|---|
| Email | `seller@example.com` |
| Password | `seller123` |

Seller login is at `/seller/login`, or use the **Seller** link in the navigation bar. These credentials are for demonstration only (see Known Limitations).

### Routes

| Path | Page |
|---|---|
| `/` | Home |
| `/products` | Product listing with search and category filter |
| `/products/:id` | Product details |
| `/cart` | Shopping cart |
| `/seller/login` | Seller login |
| `/seller/dashboard` | Seller product list |
| `/seller/products/new` | Add product |
| `/seller/products/:id/edit` | Edit product |
| `/seller/orders` | Read-only order list |

## Local JSON Mock Data

- `src/data/products.json` holds the initial 25 products: 5 in each of Electronics, Clothing, Home & Kitchen, Books and Accessories. Each product has `id`, `name`, `category`, `price`, `description`, `image` and `stock`.
- `src/data/orders.json` holds a small set of mock orders that the seller can view.
- `src/services/mockApi.js` is a simulated API. Its functions (`getProducts`, `getProductById`, `addProduct`, `updateProduct`, `getOrders` and others) return promises after a short delay so that loading states are visible. All pages read and write data only through this file.
- The JSON files are bundled with the app and are never modified at runtime.

## localStorage Persistence

The app uses the browser's `localStorage` to keep data between page loads:

| Key | Contents |
|---|---|
| `ecommerce-products` | The full product list after the seller adds or edits a product. Until the first change, products are read from `products.json`. |
| `ecommerce-cart` | The buyer's cart contents. |

The seller login session uses `sessionStorage` (key `seller-session`), so it ends when the browser tab is closed.

If stored product or cart data is missing or damaged, the app falls back to `products.json` or to an empty cart.

To reset the products to the original 25, open the browser console and run:

```js
localStorage.removeItem("ecommerce-products");
```

then refresh the page. To clear the cart, remove `ecommerce-cart` the same way.

## Known Limitations

- There is no real backend. All logic runs in the browser.
- There is no real database. Data comes from local JSON files and the browser's `localStorage`.
- Seller login is demo-only. The credentials are in the front-end code and the check happens in the browser, so it is not real security.
- There is no payment integration.
- There is no completed checkout. The cart is the last step.
- Persistence uses local browser storage, so data exists only in one browser on one device, and it is lost if the browser data is cleared.
- Product image uploads are local only. Chosen images are resized in the browser and stored as text in `localStorage`, not uploaded anywhere. Browser storage is limited (about 5 MB), so very many uploaded images can fill it.
- Seed product images are read from `public/images/`. If an image file is missing, an empty placeholder box is shown.
- Cart lines keep the price and stock from the moment a product was added, so a later seller edit does not update products already in a cart.
- The seller cannot delete products, and orders cannot be created or changed.

## Testing

There is no automated test suite. Verify the application with the checks below.

### Automated checks

```bash
npm run lint
npm run build
```

Both should finish without errors. Check that both JSON files are valid and the product count is 25:

```bash
node -e "const p=JSON.parse(require('fs').readFileSync('src/data/products.json','utf8')); JSON.parse(require('fs').readFileSync('src/data/orders.json','utf8')); console.log('Valid JSON, products:', p.length)"
```

### Manual checks

**Buyer**
1. Open the home page and confirm the intro, categories and selected products show.
2. Open **Products** and confirm 25 products are listed.
3. Search `wireless`. Two products should appear. Search `xyz` and confirm the "No products found" message.
4. Select a category and confirm only that category's products show. Combine it with a search.
5. Open a product's details, and open `/products/999` to see the "does not exist" message.
6. Add a product to the cart, change its quantity, then remove it.
7. Add items and refresh the page. The cart should be unchanged.

**Seller**
1. Open `/seller/dashboard` while logged out and confirm you are redirected to the login page.
2. Try wrong credentials and confirm an error shows. Log in with the demo credentials.
3. Add a product with an image, then confirm it appears on the seller list and on `/products`.
4. Edit a product and confirm the changes appear on the dashboard and the storefront, also after a refresh.
5. Submit the product form with empty or invalid values and confirm validation messages.
6. Open **Orders** and confirm the list is read-only.

**Responsive**
- In browser DevTools (F12, then Ctrl+Shift+M), check the pages at about 1440 px and 375 px wide. There should be no sideways page scrolling.

## Screenshots and Demo Recording

To capture screenshots:
1. Run `npm run dev` and open the app in the browser.
2. Use DevTools device mode (Ctrl+Shift+M) to set the width to 1440 px or 375 px.
3. Take screenshots of: Home, Products (with a search), Product Details, Cart, Seller Login, Seller Products, Add Product form and Seller Orders.

To record a demo, use a screen recorder (for example Windows Game Bar with Win+G, or OBS Studio) and follow this path: browse and search, add to the cart, refresh to show the cart persists, log in as the seller, add and edit a product, check it in the storefront, then show the read-only orders.

## Submission Checklist

| Status | Item | How to verify |
|---|---|---|
| ✅ | Storefront home, listing, detail and cart pages work end to end | Follow the **Buyer** manual checks in the Testing section |
| ✅ | Search and category filter return correct results on the mock data | `wireless` returns 2 products, each category returns 5, `xyz` shows the empty-results message |
| ✅ | Seller can log in, add, edit and view products, and see the order list | Follow the **Seller** manual checks in the Testing section |
| ✅ | Layout checked on desktop and phone width | Check at 1440 px and 375 px, with no sideways page scrolling |
| ✅ | Loading and error states shown for every data call | Spinners on each page, and Try Again appears when a data call fails |
| ✅ | README lists setup steps, assumptions and known gaps | See Installation, Assumptions and Known Limitations above |
| ✅ | Demo recording or screenshots added to the repository | Images are in `screenshots/` and show on GitHub |
| ✅ | Pushed to my own GitHub repository, pull request opened from a feature branch, merged by me, repository link submitted | The merged pull request shows on GitHub |
````

[Demo recording] (https://drive.google.com/file/d/1BmUQtorU4UuXJEyZY0dqAYGKgXZO09hK/view?usp=drivesdk)
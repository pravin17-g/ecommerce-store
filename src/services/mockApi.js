import productsData from "../data/products.json";
import ordersData from "../data/orders.json";

const DELAY_MS = 300;
const PRODUCTS_KEY = "ecommerce-products";
const SESSION_KEY = "seller-session";

export const CATEGORIES = [
  "Electronics",
  "Clothing",
  "Home & Kitchen",
  "Books",
  "Accessories",
];

// DEMONSTRATION CREDENTIALS ONLY.
// They live in the browser bundle, so this is not real security.
const DEMO_SELLER = {
  email: "seller@example.com",
  password: "seller123",
};

function wait() {
  return new Promise((resolve) => setTimeout(resolve, DELAY_MS));
}

function respond(value) {
  return new Promise((resolve) => setTimeout(() => resolve(value), DELAY_MS));
}

/* ---------- Product storage (localStorage, seeded from products.json) ---------- */

function isValidProduct(p) {
  return (
    p !== null &&
    typeof p === "object" &&
    Number.isFinite(Number(p.id)) &&
    typeof p.name === "string" &&
    typeof p.category === "string" &&
    typeof p.description === "string" &&
    typeof p.image === "string" &&
    typeof p.price === "number" &&
    Number.isFinite(p.price) &&
    Number.isInteger(p.stock) &&
    p.stock >= 0
  );
}

// products.json is never modified. It is the starting dataset, and the
// seller's changes are saved as a full copy in localStorage.
function loadProducts() {
  try {
    const saved = localStorage.getItem(PRODUCTS_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (
        Array.isArray(parsed) &&
        parsed.length > 0 &&
        parsed.every(isValidProduct)
      ) {
        return parsed;
      }
    }
  } catch {
    // Unreadable or damaged storage: fall back to the seed data below.
  }
  return productsData.map((p) => ({ ...p }));
}

function saveProducts(products) {
  try {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
  } catch {
    throw new Error(
      "Could not save. Browser storage may be full. Try a smaller image."
    );
  }
}

function buildProduct(id, data) {
  return {
    id,
    name: String(data.name).trim(),
    category: data.category,
    price: Number(data.price),
    description: String(data.description).trim(),
    image: data.image,
    stock: parseInt(data.stock, 10),
  };
}

/* ---------- Storefront and seller product API ---------- */

export function getProducts() {
  return respond(loadProducts());
}

export function getProductById(id) {
  const product = loadProducts().find((p) => String(p.id) === String(id));
  return respond(product || null);
}

export function getCategories() {
  return respond([...CATEGORIES]);
}

// Selected products for the home page: the first product of each category.
export function getFeaturedProducts() {
  const seen = new Set();
  const featured = loadProducts().filter((p) => {
    if (seen.has(p.category)) return false;
    seen.add(p.category);
    return true;
  });
  return respond(featured);
}

export async function addProduct(data) {
  await wait();
  const products = loadProducts();
  const nextId = products.reduce((max, p) => Math.max(max, Number(p.id)), 0) + 1;
  const product = buildProduct(nextId, data);
  saveProducts([...products, product]);
  return product;
}

export async function updateProduct(id, data) {
  await wait();
  const products = loadProducts();
  const index = products.findIndex((p) => String(p.id) === String(id));
  if (index === -1) {
    throw new Error("Product not found.");
  }
  const updated = buildProduct(products[index].id, data);
  const next = [...products];
  next[index] = updated;
  saveProducts(next);
  return updated;
}

/* ---------- Orders (read-only: no write functions exist) ---------- */

export function getOrders() {
  return respond(ordersData.map((order) => ({ ...order })));
}

/* ---------- Demo seller login and session ---------- */

export async function loginSeller(email, password) {
  await wait();
  const valid =
    String(email).trim().toLowerCase() === DEMO_SELLER.email &&
    password === DEMO_SELLER.password;
  return valid
    ? { success: true }
    : { success: false, error: "Invalid email or password." };
}

export function getSellerSession() {
  try {
    return sessionStorage.getItem(SESSION_KEY) === "true";
  } catch {
    return false;
  }
}

export function startSellerSession() {
  try {
    sessionStorage.setItem(SESSION_KEY, "true");
  } catch {
    // Ignore storage errors.
  }
}

export function endSellerSession() {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore storage errors.
  }
}
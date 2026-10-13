import { readFileSync, existsSync } from "node:fs";

const products = JSON.parse(readFileSync("src/data/products.json", "utf8"));
const orders = JSON.parse(readFileSync("src/data/orders.json", "utf8"));

const required = ["id", "name", "category", "price", "description", "image", "stock"];
const categories = ["Electronics", "Clothing", "Home & Kitchen", "Books", "Accessories"];

console.log("Total products:", products.length, products.length === 25 ? "OK" : "FAIL");

const ids = new Set(products.map(p => p.id));
console.log("Unique IDs:", ids.size, ids.size === 25 ? "OK" : "FAIL");

categories.forEach(c => {
  const n = products.filter(p => p.category === c).length;
  console.log(`${c}:`, n, n === 5 ? "OK" : "FAIL");
});

const missing = products.filter(p => required.some(k => p[k] === undefined || p[k] === ""));
console.log("Products missing fields:", missing.length, missing.length === 0 ? "OK" : "FAIL");

const missingImages = products.filter(p => !existsSync("public" + p.image));
console.log("Images not found in public/images:", missingImages.length);
missingImages.forEach(p => console.log("  -", p.image));

const badOrders = orders.filter(o => o.items.some(i => !ids.has(i.productId)));
console.log("Orders:", orders.length, "| with unknown product IDs:", badOrders.length);
import { useEffect, useMemo, useState } from "react";
import { getProducts } from "../services/mockApi";
import ProductCard from "../components/ProductCard";
import SearchBar from "../components/SearchBar";
import CategoryFilter from "../components/CategoryFilter";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";

const LOADING_STATE = { status: "loading", products: [] };

function Products() {
  const [state, setState] = useState(LOADING_STATE);
  const [reloadKey, setReloadKey] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  useEffect(() => {
    let cancelled = false;

    getProducts()
      .then((products) => {
        if (!cancelled) setState({ status: "success", products });
      })
      .catch(() => {
        if (!cancelled) setState({ status: "error", products: [] });
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const handleRetry = () => {
    setState(LOADING_STATE);
    setReloadKey((key) => key + 1);
  };

  const products = state.products;

  // Category list comes from the product data, in the order it first appears.
  const categories = useMemo(
    () => [...new Set(products.map((p) => p.category))],
    [products]
  );

  // Single place where search and category filtering are combined.
  const filteredProducts = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === "" || product.category === selectedCategory;
      const matchesSearch = product.name.toLowerCase().includes(term);
      return matchesCategory && matchesSearch;
    });
  }, [products, searchTerm, selectedCategory]);

  return (
    <div className="container">
      <h1 className="page-title">All Products</h1>

      {state.status === "loading" && <Loading message="Loading products..." />}

      {state.status === "error" && (
        <ErrorMessage
          message="Could not load products. Please try again."
          onRetry={handleRetry}
        />
      )}

      {state.status === "success" && (
        <>
          <div className="filters">
            <SearchBar value={searchTerm} onChange={setSearchTerm} />
            <CategoryFilter
              categories={categories}
              selected={selectedCategory}
              onChange={setSelectedCategory}
            />
          </div>

          <p className="result-count">
            Showing {filteredProducts.length} of {products.length} products
          </p>

          {filteredProducts.length === 0 ? (
            <div className="no-results">
              <p>No products found. Try another search or category.</p>
            </div>
          ) : (
            <div className="product-grid">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Products;
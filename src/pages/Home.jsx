import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCategories, getFeaturedProducts } from "../services/mockApi";
import ProductCard from "../components/ProductCard";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";

const LOADING_STATE = { status: "loading", categories: [], featured: [] };

function Home() {
  const [state, setState] = useState(LOADING_STATE);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    Promise.all([getCategories(), getFeaturedProducts()])
      .then(([categories, featured]) => {
        if (!cancelled) setState({ status: "success", categories, featured });
      })
      .catch(() => {
        if (!cancelled) setState({ status: "error", categories: [], featured: [] });
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const handleRetry = () => {
    setState(LOADING_STATE);
    setReloadKey((key) => key + 1);
  };

  return (
    <div className="container">
      <section className="hero">
        <h1>Welcome to ShopEasy</h1>
        <p>
          Your one-stop store for electronics, clothing, home and kitchen
          essentials, books and accessories. Browse the collection and add your
          favourites to the cart.
        </p>
        <Link to="/products" className="btn btn-primary btn-large">
          Shop All Products
        </Link>
      </section>

      {state.status === "loading" && <Loading message="Loading store..." />}

      {state.status === "error" && (
        <ErrorMessage
          message="Could not load the store. Please try again."
          onRetry={handleRetry}
        />
      )}

      {state.status === "success" && (
        <>
          <section className="section">
            <h2>Shop by Category</h2>
            <div className="category-grid">
              {state.categories.map((category) => (
                <Link to="/products" key={category} className="category-card">
                  {category}
                </Link>
              ))}
            </div>
          </section>

          <section className="section">
            <div className="section-header">
              <h2>Selected Products</h2>
              <Link to="/products" className="link-more">
                View all products &rarr;
              </Link>
            </div>
            <div className="product-grid">
              {state.featured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default Home;
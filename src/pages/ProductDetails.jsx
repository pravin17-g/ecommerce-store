import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getProductById } from "../services/mockApi";
import { useCart } from "../context/CartContext";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";

function ProductDetails() {
  const { id } = useParams();
  const { addToCart, getItemQuantity } = useCart();
  const [state, setState] = useState({ status: "loading", product: null, forId: null });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    getProductById(id)
      .then((product) => {
        if (!cancelled) setState({ status: "success", product, forId: id });
      })
      .catch(() => {
        if (!cancelled) setState({ status: "error", product: null, forId: id });
      });

    return () => {
      cancelled = true;
    };
  }, [id, reloadKey]);

  const handleRetry = () => {
    setState({ status: "loading", product: null, forId: id });
    setReloadKey((key) => key + 1);
  };

  // Loading until the result belongs to the product currently in the URL.
  if (state.status === "loading" || state.forId !== id) {
    return <Loading message="Loading product..." />;
  }

  if (state.status === "error") {
    return (
      <div className="container">
        <ErrorMessage
          message="Could not load this product. Please try again."
          onRetry={handleRetry}
        >
          <Link to="/products" className="btn btn-secondary">
            Back to Products
          </Link>
        </ErrorMessage>
      </div>
    );
  }

  const product = state.product;

  if (!product) {
    return (
      <div className="container">
        <ErrorMessage message="Sorry, this product does not exist.">
          <Link to="/products" className="btn btn-secondary">
            Back to Products
          </Link>
        </ErrorMessage>
      </div>
    );
  }

  const inCart = getItemQuantity(product.id);
  const outOfStock = product.stock < 1;
  const maxReached = inCart >= product.stock;

  let buttonLabel = "Add to Cart";
  if (outOfStock) buttonLabel = "Out of Stock";
  else if (maxReached) buttonLabel = "Max Quantity in Cart";

  return (
    <div className="container">
      <Link to="/products" className="back-link">
        &larr; Back to Products
      </Link>

      <div className="product-details">
        <div className="product-details-image">
          <img
            src={product.image}
            alt={product.name}
            onError={(e) => {
              e.currentTarget.style.visibility = "hidden";
            }}
          />
        </div>

        <div className="product-details-info">
          <span className="product-category">{product.category}</span>
          <h1>{product.name}</h1>
          <p className="product-price product-price-large">
            ₹{product.price.toLocaleString("en-IN")}
          </p>
          <p className="product-description">{product.description}</p>
          <p className={outOfStock ? "stock stock-out" : "stock stock-in"}>
            {outOfStock ? "Out of stock" : `${product.stock} in stock`}
          </p>
          {inCart > 0 && <p className="in-cart-note">{inCart} in your cart</p>}
          <div className="product-details-actions">
            <button
              type="button"
              className="btn btn-primary btn-large"
              onClick={() => addToCart(product)}
              disabled={outOfStock || maxReached}
            >
              {buttonLabel}
            </button>
            <Link to="/cart" className="btn btn-secondary btn-large">
              Go to Cart
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetails;
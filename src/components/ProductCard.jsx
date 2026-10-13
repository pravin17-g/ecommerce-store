import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

function ProductCard({ product }) {
  const { addToCart, getItemQuantity } = useCart();
  const inCart = getItemQuantity(product.id);
  const outOfStock = product.stock < 1;
  const maxReached = inCart >= product.stock;

  let buttonLabel = "Add to Cart";
  if (outOfStock) buttonLabel = "Out of Stock";
  else if (maxReached) buttonLabel = "Max in Cart";

  return (
    <article className="product-card">
      <Link to={`/products/${product.id}`} className="product-card-image">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.style.visibility = "hidden";
          }}
        />
      </Link>
      <div className="product-card-body">
        <span className="product-category">{product.category}</span>
        <h3 className="product-name">{product.name}</h3>
        <p className="product-price">₹{product.price.toLocaleString("en-IN")}</p>
        <div className="product-card-actions">
          <Link to={`/products/${product.id}`} className="btn btn-secondary">
            View Details
          </Link>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => addToCart(product)}
            disabled={outOfStock || maxReached}
          >
            {buttonLabel}
          </button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
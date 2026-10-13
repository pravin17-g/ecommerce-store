import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getProducts } from "../services/mockApi";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";

const LOADING_STATE = { status: "loading", products: [] };

function SellerDashboard() {
  const [state, setState] = useState(LOADING_STATE);
  const [reloadKey, setReloadKey] = useState(0);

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

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Your Products</h1>
        <Link to="/seller/products/new" className="btn btn-primary">
          Add Product
        </Link>
      </div>

      {state.status === "loading" && <Loading message="Loading products..." />}

      {state.status === "error" && (
        <ErrorMessage
          message="Could not load products. Please try again."
          onRetry={handleRetry}
        />
      )}

      {state.status === "success" && (
        <>
          <p className="result-count">{state.products.length} products</p>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {state.products.map((product) => (
                  <tr key={product.id}>
                    <td>{product.name}</td>
                    <td>{product.category}</td>
                    <td>₹{product.price.toLocaleString("en-IN")}</td>
                    <td>{product.stock}</td>
                    <td>
                      <Link
                        to={`/seller/products/${product.id}/edit`}
                        className="btn btn-secondary btn-small"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

export default SellerDashboard;
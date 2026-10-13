import { useEffect, useState } from "react";
import { getOrders } from "../services/mockApi";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";

const LOADING_STATE = { status: "loading", orders: [] };

function SellerOrders() {
  const [state, setState] = useState(LOADING_STATE);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    getOrders()
      .then((orders) => {
        if (!cancelled) setState({ status: "success", orders });
      })
      .catch(() => {
        if (!cancelled) setState({ status: "error", orders: [] });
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
      <h1 className="page-title">Orders</h1>
      <p className="muted-text">This list is read-only.</p>

      {state.status === "loading" && <Loading message="Loading orders..." />}

      {state.status === "error" && (
        <ErrorMessage
          message="Could not load orders. Please try again."
          onRetry={handleRetry}
        />
      )}

      {state.status === "success" && (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {state.orders.map((order) => (
                <tr key={order.id}>
                  <td>{order.id}</td>
                  <td>
                    {order.customerName}
                    <br />
                    <span className="muted-text">{order.customerEmail}</span>
                  </td>
                  <td>{order.date}</td>
                  <td>
                    <ul className="order-items">
                      {order.items.map((item) => (
                        <li key={item.productId}>
                          {item.name} × {item.quantity}
                        </li>
                      ))}
                    </ul>
                  </td>
                  <td>₹{order.total.toLocaleString("en-IN")}</td>
                  <td>
                    <span className="status-badge">{order.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default SellerOrders;
import { useState } from "react";
import { Routes, Route, Link, Navigate, Outlet, NavLink } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ErrorMessage from "./components/ErrorMessage";
import Home from "./pages/Home";
import Products from "./pages/Products";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import SellerLogin from "./pages/SellerLogin";
import SellerDashboard from "./pages/SellerDashboard";
import SellerProductForm from "./pages/SellerProductForm";
import SellerOrders from "./pages/SellerOrders";
import {
  getSellerSession,
  startSellerSession,
  endSellerSession,
} from "./services/mockApi";
import "./App.css";

// Protects every seller route (demo-only, client-side check).
function SellerLayout({ isLoggedIn, onLogout }) {
  if (!isLoggedIn) {
    return <Navigate to="/seller/login" replace />;
  }

  return (
    <div className="container">
      <div className="seller-bar">
        <span className="seller-bar-title">Seller Portal</span>
        <nav className="seller-bar-links">
          <NavLink to="/seller/dashboard">Products</NavLink>
          <NavLink to="/seller/orders">Orders</NavLink>
          <button type="button" className="btn btn-secondary" onClick={onLogout}>
            Logout
          </button>
        </nav>
      </div>
      <Outlet />
    </div>
  );
}

function App() {
  const [isSellerLoggedIn, setIsSellerLoggedIn] = useState(getSellerSession);

  const handleSellerLogin = () => {
    startSellerSession();
    setIsSellerLoggedIn(true);
  };

  const handleSellerLogout = () => {
    endSellerSession();
    setIsSellerLoggedIn(false);
  };

  return (
    <div className="app">
      <Navbar />
      <main className="main-content">
        <Routes>
          {/* Buyer storefront */}
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetails />} />
          <Route path="/cart" element={<Cart />} />

          {/* Seller portal */}
          <Route
            path="/seller/login"
            element={
              <SellerLogin
                isLoggedIn={isSellerLoggedIn}
                onLogin={handleSellerLogin}
              />
            }
          />
          <Route path="/seller" element={<Navigate to="/seller/dashboard" replace />} />
          <Route
            element={
              <SellerLayout
                isLoggedIn={isSellerLoggedIn}
                onLogout={handleSellerLogout}
              />
            }
          >
            <Route path="/seller/dashboard" element={<SellerDashboard />} />
            <Route
              path="/seller/products/new"
              element={<SellerProductForm key="new" />}
            />
            <Route
              path="/seller/products/:id/edit"
              element={<SellerProductForm key="edit" />}
            />
            <Route path="/seller/orders" element={<SellerOrders />} />
          </Route>

          <Route
            path="*"
            element={
              <ErrorMessage message="Page not found.">
                <Link to="/" className="btn btn-secondary">
                  Go to Home
                </Link>
              </ErrorMessage>
            }
          />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
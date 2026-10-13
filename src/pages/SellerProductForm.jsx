import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  addProduct,
  getCategories,
  getProductById,
  updateProduct,
} from "../services/mockApi";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";

const EMPTY_FORM = {
  name: "",
  category: "",
  price: "",
  description: "",
  stock: "",
};

const LOADING_STATE = { status: "loading", notFound: false };

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const MAX_DIMENSION = 800;

// Reads the chosen file in the browser and shrinks it so the result fits
// comfortably in localStorage. Returns a data URL string.
function readImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the image file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("That file is not a valid image."));
      img.onload = () => {
        const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function SellerProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY_FORM);
  const [image, setImage] = useState("");
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [loadState, setLoadState] = useState(LOADING_STATE);
  const [reloadKey, setReloadKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const cats = await getCategories();
        const product = isEdit ? await getProductById(id) : null;
        if (cancelled) return;

        setCategories(cats);
        if (isEdit) {
          if (!product) {
            setLoadState({ status: "ready", notFound: true });
            return;
          }
          setForm({
            name: product.name,
            category: product.category,
            price: String(product.price),
            description: product.description,
            stock: String(product.stock),
          });
          setImage(product.image);
        }
        setLoadState({ status: "ready", notFound: false });
      } catch {
        if (!cancelled) setLoadState({ status: "error", notFound: false });
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [id, isEdit, reloadKey]);

  const handleRetry = () => {
    setLoadState(LOADING_STATE);
    setReloadKey((key) => key + 1);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrors((prev) => ({ ...prev, image: "Please choose an image file." }));
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setErrors((prev) => ({ ...prev, image: "Image must be 5 MB or smaller." }));
      return;
    }

    try {
      const dataUrl = await readImage(file);
      setImage(dataUrl);
      setErrors((prev) => ({ ...prev, image: "" }));
    } catch (err) {
      setErrors((prev) => ({ ...prev, image: err.message }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!form.name.trim()) newErrors.name = "Product name is required.";

    if (!form.category) {
      newErrors.category = "Please select a category.";
    } else if (!categories.includes(form.category)) {
      newErrors.category = "Please select a valid category.";
    }

    if (form.price.trim() === "") {
      newErrors.price = "Price is required.";
    } else if (!Number.isFinite(Number(form.price)) || Number(form.price) <= 0) {
      newErrors.price = "Price must be a number greater than 0.";
    }

    if (!form.description.trim()) {
      newErrors.description = "Description is required.";
    }

    if (form.stock.trim() === "") {
      newErrors.stock = "Stock is required.";
    } else if (!/^\d+$/.test(form.stock.trim())) {
      newErrors.stock = "Stock must be a whole number (0 or more).";
    }

    if (!image) newErrors.image = "Please select a product image.";

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");

    const newErrors = validate();
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setSaving(true);
    try {
      const data = { ...form, image };
      if (isEdit) {
        await updateProduct(id, data);
      } else {
        await addProduct(data);
      }
      navigate("/seller/dashboard");
    } catch (err) {
      // The form keeps the seller's input, so pressing the button again retries.
      setSubmitError(
        err.message || "Could not save the product. Please try again."
      );
      setSaving(false);
    }
  };

  if (loadState.status === "loading") {
    return <Loading message="Loading form..." />;
  }

  if (loadState.status === "error") {
    return (
      <ErrorMessage
        message="Could not load the form. Please try again."
        onRetry={handleRetry}
      >
        <Link to="/seller/dashboard" className="btn btn-secondary">
          Back to Products
        </Link>
      </ErrorMessage>
    );
  }

  if (loadState.notFound) {
    return (
      <ErrorMessage message="Sorry, this product does not exist.">
        <Link to="/seller/dashboard" className="btn btn-secondary">
          Back to Products
        </Link>
      </ErrorMessage>
    );
  }

  return (
    <div>
      <h1 className="page-title">{isEdit ? "Edit Product" : "Add Product"}</h1>

      <form className="form-card" onSubmit={handleSubmit} noValidate>
        {submitError && (
          <p className="form-alert" role="alert">
            {submitError}
          </p>
        )}

        <div className="form-group">
          <label htmlFor="name">Product Name</label>
          <input
            id="name"
            name="name"
            type="text"
            value={form.name}
            onChange={handleChange}
          />
          {errors.name && <span className="form-error">{errors.name}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="category">Category</label>
          <select
            id="category"
            name="category"
            value={form.category}
            onChange={handleChange}
          >
            <option value="">Select a category</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {errors.category && (
            <span className="form-error">{errors.category}</span>
          )}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="price">Price (₹)</label>
            <input
              id="price"
              name="price"
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={handleChange}
            />
            {errors.price && <span className="form-error">{errors.price}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="stock">Stock</label>
            <input
              id="stock"
              name="stock"
              type="number"
              min="0"
              step="1"
              value={form.stock}
              onChange={handleChange}
            />
            {errors.stock && <span className="form-error">{errors.stock}</span>}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            rows="4"
            value={form.description}
            onChange={handleChange}
          />
          {errors.description && (
            <span className="form-error">{errors.description}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="image">Product Image</label>
          <input
            id="image"
            name="image"
            type="file"
            accept="image/*"
            onChange={handleFileChange}
          />
          {isEdit && (
            <span className="muted-text">
              Choose a new file only if you want to replace the current image.
            </span>
          )}
          {errors.image && <span className="form-error">{errors.image}</span>}
          {image && (
            <div className="image-preview">
              <img src={image} alt="Product preview" />
            </div>
          )}
        </div>

        {saving && <Loading message="Saving product..." compact />}

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Saving..." : isEdit ? "Save Changes" : "Add Product"}
          </button>
          <Link to="/seller/dashboard" className="btn btn-secondary">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}

export default SellerProductForm;
import { useEffect, useState } from "react";
import api from "../services/api";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    sku: "",
    description: "",
    price: "",
    quantity: "",
  });

  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Get current logged-in user
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  // Product permissions:
  // ADMIN = create, update, delete
  // SALES / WAREHOUSE = view only
  const canWrite = user.role === "ADMIN";
  const canDelete = user.role === "ADMIN";

  // ==============================
  // FETCH PRODUCTS
  // ==============================

const fetchProducts = async () => {
    try {
      setError("");

      const response = await api.get("/products");

      setProducts(response.data.data || []);
    } catch (err) {
      console.error("Failed to fetch products:", err);

      setError(
        err.response?.data?.message || "Failed to load products"
      );
    } finally {
      setLoading(false);
    }
  };

useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchProducts();
  }, []);

  // ==============================
  // HANDLE INPUT
  // ==============================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    }));
  };

  // ==============================
  // RESET FORM
  // ==============================

  const resetForm = () => {
    setForm({
      name: "",
      sku: "",
      description: "",
      price: "",
      quantity: "",
    });

    setEditingId(null);
  };

  // ==============================
  // CREATE / UPDATE PRODUCT
  // ==============================

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      setError("");

      const productData = {
        name: form.name.trim(),
        sku: form.sku.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        quantity: Number(form.quantity),
      };

      if (editingId) {
        await api.put(`/products/${editingId}`, productData);
      } else {
        await api.post("/products", productData);
      }

      resetForm();

      await fetchProducts();
    } catch (err) {
      console.error("Product operation failed:", err);

      setError(
        err.response?.data?.message ||
          "Failed to save product"
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ==============================
  // EDIT PRODUCT
  // ==============================

  const handleEdit = (product) => {
    setEditingId(product.id);

    setForm({
      name: product.name || "",
      sku: product.sku || "",
      description: product.description || "",
      price: product.price ?? "",
      quantity: product.quantity ?? "",
    });

    // Scroll to top so the edit form is visible
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ==============================
  // DELETE PRODUCT
  // ==============================

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");

      await api.delete(`/products/${id}`);

      await fetchProducts();
    } catch (err) {
      console.error("Failed to delete product:", err);

      setError(
        err.response?.data?.message ||
          "Failed to delete product"
      );
    }
  };

  // ==============================
  // FORMAT PRICE
  // ==============================

  const formatPrice = (price) => {
    const numericPrice = Number(price);

    if (Number.isNaN(numericPrice)) {
      return "₹0.00";
    }

    return `₹${numericPrice.toFixed(2)}`;
  };

return (
      <section className="page-content">

        {/* ==============================
            PAGE HEADER
        ============================== */}

        <div className="page-header">
          <h1>Products</h1>

          <p>
            Manage your products and product information.
          </p>
        </div>

        {/* ==============================
            ERROR MESSAGE
        ============================== */}

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {/* ==============================
            ADD / EDIT PRODUCT
        ============================== */}

        {canWrite && (
          <div className="content-card">

            <div className="card-header">
              <h2>
                {editingId
                  ? "Edit Product"
                  : "Add Product"}
              </h2>

              <p>
                {editingId
                  ? "Update the product information."
                  : "Create a new product record."}
              </p>
            </div>

            <form
              className="customer-form"
              onSubmit={handleSubmit}
            >

              <div className="form-grid">

                {/* Product Name */}

                <div className="form-group">
                  <label htmlFor="name">
                    Product Name
                  </label>

                  <input
                    id="name"
                    type="text"
                    name="name"
                    placeholder="Enter product name"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* SKU */}

                <div className="form-group">
                  <label htmlFor="sku">
                    SKU
                  </label>

                  <input
                    id="sku"
                    type="text"
                    name="sku"
                    placeholder="Enter SKU"
                    value={form.sku}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* Price */}

                <div className="form-group">
                  <label htmlFor="price">
                    Price
                  </label>

                  <input
                    id="price"
                    type="number"
                    name="price"
                    placeholder="Enter price"
                    value={form.price}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    required
                  />
                </div>

                {/* Quantity */}

                <div className="form-group">
                  <label htmlFor="quantity">
                    Quantity
                  </label>

                  <input
                    id="quantity"
                    type="number"
                    name="quantity"
                    placeholder="Enter quantity"
                    value={form.quantity}
                    onChange={handleChange}
                    min="0"
                    step="1"
                    required
                  />
                </div>

                {/* Description */}

                <div className="form-group full-width">
                  <label htmlFor="description">
                    Description
                  </label>

                  <textarea
                    id="description"
                    name="description"
                    placeholder="Enter product description"
                    value={form.description}
                    onChange={handleChange}
                    rows="4"
                  />
                </div>

              </div>

              {/* Form Buttons */}

              <div className="form-actions">

                <button
                  type="submit"
                  className="primary-button"
                  disabled={submitting}
                >
                  {submitting
                    ? "Saving..."
                    : editingId
                    ? "Update Product"
                    : "Add Product"}
                </button>

                {editingId && (
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={resetForm}
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                )}

              </div>

            </form>
          </div>
        )}

        {/* ==============================
            PRODUCT LIST
        ============================== */}

        <div className="content-card">

          <div className="card-header">
            <h2>Product List</h2>

            <p>
              {loading
                ? "Loading products..."
                : `${products.length} ${
                    products.length === 1
                      ? "product"
                      : "products"
                  }`}
            </p>
          </div>

          {/* Loading */}

          {loading ? (
            <div className="loading-state">
              <p>Loading products...</p>
            </div>
          ) : products.length === 0 ? (
            /* Empty */

            <div className="empty-state">
              <h3>No products found</h3>

              <p>
                Add your first product to get started.
              </p>
            </div>
          ) : (
            /* Table */

            <div className="table-container">

              <table className="data-table product-table">

                <thead>
                  <tr>
                    <th>Name</th>
                    <th>SKU</th>
                    <th>Description</th>
                    <th>Price</th>
                    <th>Quantity</th>

                    {(canWrite || canDelete) && (
                      <th>Actions</th>
                    )}
                  </tr>
                </thead>

                <tbody>

                  {products.map((product) => (
                    <tr key={product.id}>

                      <td>
                        {product.name}
                      </td>

                      <td>
                        {product.sku}
                      </td>

                      <td>
                        {product.description || "-"}
                      </td>

                      <td>
                        {formatPrice(product.price)}
                      </td>

                      <td>
                        {product.quantity}
                      </td>

                      {(canWrite || canDelete) && (
                        <td>

                          <div className="action-buttons">

                            {canWrite && (
                              <button
                                type="button"
                                className="edit-button"
                                onClick={() =>
                                  handleEdit(product)
                                }
                              >
                                Edit
                              </button>
                            )}

                            {canDelete && (
                              <button
                                type="button"
                                className="delete-button"
                                onClick={() =>
                                  handleDelete(
                                    product.id
                                  )
                                }
                              >
                                Delete
                              </button>
                            )}

                          </div>

                        </td>
                      )}

                    </tr>
                  ))}

                </tbody>

              </table>

            </div>
          )}

        </div>

</section>
  );
}

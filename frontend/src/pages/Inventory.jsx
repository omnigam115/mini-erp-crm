import { useEffect, useState } from "react";
import api from "../services/api";

export default function Inventory() {
  const [inventory, setInventory] = useState([]);
  const [products, setProducts] = useState([]);
  const [lowStockProducts, setLowStockProducts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    productId: "",
    quantity: "",
  });

  const [submitting, setSubmitting] = useState(false);

  // Get logged-in user
  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const canManageInventory =
    user.role === "ADMIN" || user.role === "WAREHOUSE";

  /* ==============================
     FETCH PRODUCTS
  ============================== */

  const fetchProducts = async () => {
    try {
      const response = await api.get("/products");

      setProducts(response.data.data || []);
    } catch (err) {
      console.error("Failed to fetch products:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load products"
      );
    }
  };

  /* ==============================
     FETCH INVENTORY
  ============================== */

  const fetchInventory = async () => {
    try {
      const response = await api.get("/inventory");

      setInventory(response.data.data || []);
    } catch (err) {
      console.error("Failed to fetch inventory:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load inventory"
      );
    }
  };

  /* ==============================
     FETCH LOW STOCK
  ============================== */

  const fetchLowStock = async () => {
    try {
      const response = await api.get(
        "/inventory/low-stock"
      );

      setLowStockProducts(response.data.data || []);
    } catch (err) {
      console.error(
        "Failed to fetch low stock products:",
        err
      );
    }
  };

  /* ==============================
     INITIAL LOAD
  ============================== */

  useEffect(() => {
    const loadInventoryData = async () => {
      setLoading(true);
      setError("");

      await Promise.all([
        fetchProducts(),
        fetchInventory(),
        fetchLowStock(),
      ]);

      setLoading(false);
    };

    loadInventoryData();
  }, []);

  /* ==============================
     HANDLE INPUT
  ============================== */

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    }));
  };

  /* ==============================
     RESET FORM
  ============================== */

  const resetForm = () => {
    setForm({
      productId: "",
      quantity: "",
    });
  };

  /* ==============================
     STOCK IN
  ============================== */

  const handleStockIn = async () => {
    if (!form.productId) {
      setError("Please select a product");
      return;
    }

    const quantity = Number(form.quantity);

    if (!Number.isInteger(quantity) || quantity <= 0) {
      setError("Quantity must be a positive integer");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      await api.post("/inventory/stock-in", {
        productId: form.productId,
        quantity,
      });

      setSuccess("Stock added successfully");

      resetForm();

      await Promise.all([
        fetchProducts(),
        fetchInventory(),
        fetchLowStock(),
      ]);
    } catch (err) {
      console.error("Stock in failed:", err);

      setError(
        err.response?.data?.message ||
          "Failed to add stock"
      );
    } finally {
      setSubmitting(false);
    }
  };

  /* ==============================
     STOCK OUT
  ============================== */

  const handleStockOut = async () => {
    if (!form.productId) {
      setError("Please select a product");
      return;
    }

    const quantity = Number(form.quantity);

    if (!Number.isInteger(quantity) || quantity <= 0) {
      setError("Quantity must be a positive integer");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      await api.post("/inventory/stock-out", {
        productId: form.productId,
        quantity,
      });

      setSuccess("Stock removed successfully");

      resetForm();

      await Promise.all([
        fetchProducts(),
        fetchInventory(),
        fetchLowStock(),
      ]);
    } catch (err) {
      console.error("Stock out failed:", err);

      setError(
        err.response?.data?.message ||
          "Failed to remove stock"
      );
    } finally {
      setSubmitting(false);
    }
  };

  /* ==============================
     LOADING
  ============================== */

  if (loading) {
    return (
      <div className="page-content">
        <div className="loading-state">
          Loading inventory...
        </div>
      </div>
    );
  }

  /* ==============================
     PAGE
  ============================== */

  return (
    <div className="page-content">

      {/* PAGE HEADER */}

      <div className="page-header">
        <h1>Inventory</h1>

        <p>
          Manage stock levels and inventory
          transactions.
        </p>
      </div>

      {/* ERROR */}

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {/* SUCCESS */}

      {success && (
        <div className="success-message">
          {success}
        </div>
      )}

      {/* ==============================
          STOCK MANAGEMENT
      ============================== */}

      {canManageInventory && (
        <div className="content-card">

          <div className="card-header">
            <h2>Stock Management</h2>

            <p>
              Add stock to a product or remove
              stock from inventory.
            </p>
          </div>

          <div className="form-grid">

            {/* PRODUCT */}

            <div className="form-group">

              <label htmlFor="productId">
                Product
              </label>

              <select
                id="productId"
                name="productId"
                value={form.productId}
                onChange={handleChange}
              >
                <option value="">
                  Select Product
                </option>

                {products.map((product) => (
                  <option
                    key={product.id}
                    value={product.id}
                  >
                    {product.name} — {product.sku}
                    {" "}
                    (Stock: {product.quantity})
                  </option>
                ))}
              </select>

            </div>

            {/* QUANTITY */}

            <div className="form-group">

              <label htmlFor="quantity">
                Quantity
              </label>

              <input
                id="quantity"
                type="number"
                name="quantity"
                min="1"
                step="1"
                placeholder="Enter quantity"
                value={form.quantity}
                onChange={handleChange}
              />

            </div>

          </div>

          {/* BUTTONS */}

          <div className="form-actions">

            <button
              type="button"
              className="primary-button"
              onClick={handleStockIn}
              disabled={submitting}
            >
              {submitting
                ? "Processing..."
                : "Stock In"}
            </button>

            <button
              type="button"
              className="delete-button"
              onClick={handleStockOut}
              disabled={submitting}
            >
              {submitting
                ? "Processing..."
                : "Stock Out"}
            </button>

            <button
              type="button"
              className="secondary-button"
              onClick={resetForm}
              disabled={submitting}
            >
              Clear
            </button>

          </div>

        </div>
      )}

      {/* ==============================
          LOW STOCK
      ============================== */}

      <div className="content-card">

        <div className="card-header">
          <h2>Low Stock Products</h2>

          <p>
            Products with less than 5 units
            available.
          </p>
        </div>

        {lowStockProducts.length === 0 ? (
          <div className="empty-state">
            <h3>No Low Stock Products</h3>

            <p>
              All products currently have
              sufficient stock.
            </p>
          </div>
        ) : (
          <div className="table-container">

            <table className="data-table">

              <thead>
                <tr>
                  <th>Name</th>
                  <th>SKU</th>
                  <th>Price</th>
                  <th>Current Stock</th>
                </tr>
              </thead>

              <tbody>

                {lowStockProducts.map(
                  (product) => (
                    <tr key={product.id}>

                      <td>
                        {product.name}
                      </td>

                      <td>
                        {product.sku}
                      </td>

                      <td>
                        ₹
                        {Number(
                          product.price
                        ).toFixed(2)}
                      </td>

                      <td>
                        <strong>
                          {product.quantity}
                        </strong>
                      </td>

                    </tr>
                  )
                )}

              </tbody>

            </table>

          </div>
        )}

      </div>

      {/* ==============================
          INVENTORY HISTORY
      ============================== */}

      <div className="content-card">

        <div className="card-header">
          <h2>Inventory History</h2>

          <p>
            Recent stock-in and stock-out
            transactions.
          </p>
        </div>

        {inventory.length === 0 ? (
          <div className="empty-state">
            <h3>No Inventory Transactions</h3>

            <p>
              No stock transactions have been
              recorded yet.
            </p>
          </div>
        ) : (
          <div className="table-container">

            <table className="data-table">

              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Stock In</th>
                  <th>Stock Out</th>
                  <th>Current Qty</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>

                {inventory.map((item) => (
                  <tr key={item.id}>

                    <td>
                      {item.product?.name || "-"}
                    </td>

                    <td>
                      {item.product?.sku || "-"}
                    </td>

                    <td>
                      {item.stockIn > 0 ? (
                        <span
                          style={{
                            color: "#047857",
                            fontWeight: "600",
                          }}
                        >
                          +{item.stockIn}
                        </span>
                      ) : (
                        "-"
                      )}
                    </td>

                    <td>
                      {item.stockOut > 0 ? (
                        <span
                          style={{
                            color: "#dc2626",
                            fontWeight: "600",
                          }}
                        >
                          -{item.stockOut}
                        </span>
                      ) : (
                        "-"
                      )}
                    </td>

                    <td>
                      <strong>
                        {item.currentQty}
                      </strong>
                    </td>

                    <td>
                      {new Date(
                        item.createdAt
                      ).toLocaleString()}
                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>
        )}

      </div>

    </div>
  );
}
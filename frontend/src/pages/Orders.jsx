import { useEffect, useState } from "react";
import api from "../services/api";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);

  const [customerId, setCustomerId] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [quantity, setQuantity] = useState("");

  const [orderItems, setOrderItems] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Get logged-in user
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const canCreate = user.role === "ADMIN" || user.role === "SALES";
  const canDelete = user.role === "ADMIN";

  // ======================================================
  // FETCH DATA
  // ======================================================

  const fetchOrders = async () => {
    try {
      const response = await api.get("/orders");
      setOrders(response.data.data || []);
    } catch (err) {
      console.error("Failed to fetch orders:", err);
      setError(
        err.response?.data?.message || "Failed to load orders"
      );
    }
  };

  const fetchCustomers = async () => {
    try {
      const response = await api.get("/customers");
      setCustomers(response.data.data || []);
    } catch (err) {
      console.error("Failed to fetch customers:", err);
      setError(
        err.response?.data?.message ||
          "Failed to load customers"
      );
    }
  };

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

  const fetchAllData = async () => {
    try {
      setLoading(true);
      setError("");

      await Promise.all([
        fetchOrders(),
        fetchCustomers(),
        fetchProducts(),
      ]);
    } finally {
      setLoading(false);
    }
  };

 
/* eslint-disable react-hooks/exhaustive-deps */
  useEffect(() => {
    fetchAllData();
  }, []);
  /* eslint-enable react-hooks/exhaustive-deps */

  // ======================================================
  // ADD PRODUCT TO ORDER
  // ======================================================

  const handleAddItem = () => {
    setError("");
    setSuccess("");

    if (!selectedProductId) {
      setError("Please select a product");
      return;
    }

    if (!quantity || Number(quantity) <= 0) {
      setError("Quantity must be greater than 0");
      return;
    }

    const product = products.find(
      (item) => item.id === selectedProductId
    );

    if (!product) {
      setError("Product not found");
      return;
    }

    const existingItem = orderItems.find(
      (item) => item.productId === selectedProductId
    );

    if (existingItem) {
      setError(
        "This product is already added to the order"
      );
      return;
    }

    if (Number(quantity) > product.quantity) {
      setError(
        `Only ${product.quantity} units of ${product.name} are available`
      );
      return;
    }

    const newItem = {
      productId: product.id,
      name: product.name,
      sku: product.sku,
      price: Number(product.price),
      quantity: Number(quantity),
      total: Number(product.price) * Number(quantity),
    };

    setOrderItems((prev) => [...prev, newItem]);

    setSelectedProductId("");
    setQuantity("");
  };

  // ======================================================
  // REMOVE ITEM
  // ======================================================

  const handleRemoveItem = (productId) => {
    setOrderItems((prev) =>
      prev.filter((item) => item.productId !== productId)
    );
  };

  // ======================================================
  // CALCULATE TOTAL
  // ======================================================

  const getOrderTotal = () => {
    return orderItems.reduce(
      (total, item) => total + item.total,
      0
    );
  };

  // ======================================================
  // CREATE ORDER
  // ======================================================

  const handleCreateOrder = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!customerId) {
      setError("Please select a customer");
      return;
    }

    if (orderItems.length === 0) {
      setError("Please add at least one product");
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        customerId,
        items: orderItems.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      };

      await api.post("/orders", payload);

      setSuccess("Order created successfully");

      // Reset form
      setCustomerId("");
      setSelectedProductId("");
      setQuantity("");
      setOrderItems([]);

      // Refresh orders and products
      await Promise.all([
        fetchOrders(),
        fetchProducts(),
      ]);
    } catch (err) {
      console.error("Failed to create order:", err);

      setError(
        err.response?.data?.message ||
          "Failed to create order"
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ======================================================
  // UPDATE ORDER STATUS
  // ======================================================

  const handleStatusChange = async (id, status) => {
    setError("");
    setSuccess("");

    try {
      await api.put(`/orders/${id}`, {
        status,
      });

      setSuccess("Order status updated successfully");

      await Promise.all([
        fetchOrders(),
        fetchProducts(),
      ]);
    } catch (err) {
      console.error(
        "Failed to update order status:",
        err
      );

      setError(
        err.response?.data?.message ||
          "Failed to update order status"
      );
    }
  };

  // ======================================================
  // DELETE ORDER
  // ======================================================

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this order?"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await api.delete(`/orders/${id}`);

      setSuccess("Order deleted successfully");

      await Promise.all([
        fetchOrders(),
        fetchProducts(),
      ]);
    } catch (err) {
      console.error("Failed to delete order:", err);

      setError(
        err.response?.data?.message ||
          "Failed to delete order"
      );
    }
  };

  // ======================================================
  // FORMAT DATE
  // ======================================================

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleString();
  };

  // ======================================================
  // STATUS CLASS
  // ======================================================

  const getStatusClass = (status) => {
    switch (status) {
      case "COMPLETED":
        return "status-completed";

      case "CANCELLED":
        return "status-cancelled";

      default:
        return "status-pending";
    }
  };

  // ======================================================
  // RENDER
  // ======================================================

return (
      <div className="page-content">

        {/* PAGE HEADER */}
        <div className="page-header">
          <h1>Orders</h1>
          <p>
            Create and manage customer orders.
          </p>
        </div>

        {/* SUCCESS MESSAGE */}
        {success && (
          <div className="success-message">
            {success}
          </div>
        )}

        {/* ERROR MESSAGE */}
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {/* ==================================================
            CREATE ORDER
        ================================================== */}

        {canCreate && (
          <div className="content-card">

            <div className="card-header">
              <h2>Create Order</h2>
              <p>
                Select a customer and add products to
                create a new order.
              </p>
            </div>

            <form
              className="customer-form"
              onSubmit={handleCreateOrder}
            >

              {/* CUSTOMER */}
              <div className="form-group">
                <label>Customer</label>

                <select
                  value={customerId}
                  onChange={(e) =>
                    setCustomerId(e.target.value)
                  }
                >
                  <option value="">
                    Select Customer
                  </option>

                  {customers.map((customer) => (
                    <option
                      key={customer.id}
                      value={customer.id}
                    >
                      {customer.name} -{" "}
                      {customer.email}
                    </option>
                  ))}
                </select>
              </div>

              {/* PRODUCT + QUANTITY */}
              <div className="order-product-row">

                <div className="form-group">
                  <label>Product</label>

                  <select
                    value={selectedProductId}
                    onChange={(e) =>
                      setSelectedProductId(
                        e.target.value
                      )
                    }
                  >
                    <option value="">
                      Select Product
                    </option>

                    {products.map((product) => (
                      <option
                        key={product.id}
                        value={product.id}
                      >
                        {product.name} - {product.sku}{" "}
                        (Stock: {product.quantity})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Quantity</label>

                  <input
                    type="number"
                    min="1"
                    placeholder="Enter quantity"
                    value={quantity}
                    onChange={(e) =>
                      setQuantity(e.target.value)
                    }
                  />
                </div>

                <button
                  type="button"
                  className="primary-button add-item-button"
                  onClick={handleAddItem}
                >
                  Add Product
                </button>

              </div>

              {/* ==================================================
                  ORDER ITEMS
              ================================================== */}

              {orderItems.length > 0 && (
                <div className="order-items-section">

                  <h3>Order Items</h3>

                  <div className="table-container">

                    <table className="data-table order-items-table">

                      <thead>
                        <tr>
                          <th>Product</th>
                          <th>SKU</th>
                          <th>Price</th>
                          <th>Quantity</th>
                          <th>Total</th>
                          <th>Action</th>
                        </tr>
                      </thead>

                      <tbody>

                        {orderItems.map((item) => (
                          <tr key={item.productId}>

                            <td>{item.name}</td>

                            <td>{item.sku}</td>

                            <td>
                              ₹
                              {item.price.toFixed(2)}
                            </td>

                            <td>{item.quantity}</td>

                            <td>
                              ₹
                              {item.total.toFixed(2)}
                            </td>

                            <td>
                              <button
                                type="button"
                                className="delete-button"
                                onClick={() =>
                                  handleRemoveItem(
                                    item.productId
                                  )
                                }
                              >
                                Remove
                              </button>
                            </td>

                          </tr>
                        ))}

                      </tbody>

                    </table>

                  </div>

                  {/* TOTAL */}

                  <div className="order-total">
                    <span>Order Total:</span>

                    <strong>
                      ₹{getOrderTotal().toFixed(2)}
                    </strong>
                  </div>

                </div>
              )}

              {/* CREATE BUTTON */}

              <div className="form-actions">

                <button
                  type="submit"
                  className="primary-button"
                  disabled={
                    submitting ||
                    !customerId ||
                    orderItems.length === 0
                  }
                >
                  {submitting
                    ? "Creating Order..."
                    : "Create Order"}
                </button>

              </div>

            </form>

          </div>
        )}

        {/* ==================================================
            ORDER LIST
        ================================================== */}

        <div className="content-card">

          <div className="card-header">
            <h2>Order List</h2>

            <p>
              {orders.length}{" "}
              {orders.length === 1
                ? "order"
                : "orders"}
            </p>
          </div>

          {loading ? (
            <div className="loading-state">
              Loading orders...
            </div>
          ) : orders.length === 0 ? (
            <div className="empty-state">
              <h3>No Orders Found</h3>
              <p>
                Create your first order to see it here.
              </p>
            </div>
          ) : (
            <div className="table-container">

              <table className="data-table orders-table">

                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Products</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>

                  {orders.map((order) => (
                    <tr key={order.id}>

                      {/* CUSTOMER */}

                      <td>
                        {order.customer?.name ||
                          "Unknown Customer"}
                      </td>

                      {/* PRODUCTS */}

                      <td>
                        <div className="order-product-list">

                          {order.items?.map(
                            (item) => (
                              <div
                                key={item.id}
                                className="order-product-item"
                              >
                                <strong>
                                  {item.product
                                    ?.name ||
                                    "Unknown Product"}
                                </strong>

                                <span>
                                  ×{" "}
                                  {item.quantity}
                                </span>
                              </div>
                            )
                          )}

                        </div>
                      </td>

                      {/* TOTAL */}

                      <td>
                        <strong>
                          ₹
                          {Number(
                            order.totalAmount
                          ).toFixed(2)}
                        </strong>
                      </td>

                      {/* STATUS */}

                      <td>
                        <select
                          className={`status-select ${getStatusClass(
                            order.status
                          )}`}
                          value={order.status}
                          onChange={(e) =>
                            handleStatusChange(
                              order.id,
                              e.target.value
                            )
                          }
                        >
                          <option value="PENDING">
                            PENDING
                          </option>

                          <option value="COMPLETED">
                            COMPLETED
                          </option>

                          <option value="CANCELLED">
                            CANCELLED
                          </option>
                        </select>
                      </td>

                      {/* DATE */}

                      <td>
                        {formatDate(
                          order.createdAt
                        )}
                      </td>

                      {/* ACTIONS */}

                      <td>

                        <div className="action-buttons">

                          <button
                            type="button"
                            className="edit-button"
                            onClick={() =>
                              alert(
                                `Order ID: ${order.id}`
                              )
                            }
                          >
                            View
                          </button>

                          {canDelete && (
                            <button
                              type="button"
                              className="delete-button"
                              onClick={() =>
                                handleDelete(
                                  order.id
                                )
                              }
                            >
                              Delete
                            </button>
                          )}

                        </div>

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

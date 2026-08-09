import { useEffect, useState } from "react";
import api from "../services/api";

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    address: "",
  });

  const [editingId, setEditingId] = useState(null);

  // ==============================
  // CURRENT USER
  // ==============================

  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const canWrite =
    user.role === "ADMIN" ||
    user.role === "SALES";

  const canDelete =
    user.role === "ADMIN";

  // ==============================
  // FETCH CUSTOMERS
  // ==============================

const fetchCustomers = async () => {
    try {
      setError("");

      const response = await api.get("/customers");

      setCustomers(response.data.data || []);
    } catch (err) {
      console.error(
        "Failed to fetch customers:",
        err
      );

      setError(
        err.response?.data?.message ||
          "Failed to load customers"
      );
    } finally {
      setLoading(false);
    }
  };

useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchCustomers();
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
      email: "",
      phone: "",
      company: "",
      address: "",
    });

    setEditingId(null);
    setError("");
    setSuccess("");
  };

  // ==============================
  // CREATE / UPDATE CUSTOMER
  // ==============================

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingId) {
        await api.put(
          `/customers/${editingId}`,
          form
        );

        setSuccess(
          "Customer updated successfully."
        );
      } else {
        await api.post(
          "/customers",
          form
        );

        setSuccess(
          "Customer added successfully."
        );
      }

      resetForm();

      await fetchCustomers();
    } catch (err) {
      console.error(
        "Customer operation failed:",
        err
      );

      setError(
        err.response?.data?.message ||
          "Failed to save customer"
      );
    } finally {
      setSaving(false);
    }
  };

  // ==============================
  // EDIT CUSTOMER
  // ==============================

  const handleEdit = (customer) => {
    setEditingId(customer.id);

    setForm({
      name: customer.name || "",
      email: customer.email || "",
      phone: customer.phone || "",
      company: customer.company || "",
      address: customer.address || "",
    });

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ==============================
  // DELETE CUSTOMER
  // ==============================

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this customer?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      await api.delete(
        `/customers/${id}`
      );

      setSuccess(
        "Customer deleted successfully."
      );

      await fetchCustomers();
    } catch (err) {
      console.error(
        "Failed to delete customer:",
        err
      );

      setError(
        err.response?.data?.message ||
          "Failed to delete customer"
      );
    }
  };

  // ==============================
  // UI
  // ==============================

  return (
    <section className="page-content">

      {/* PAGE HEADER */}

      <div className="page-header">
        <h1>Customers</h1>

        <p>
          Manage your customers and their
          information.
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

      {/* ==============================
          ADD / EDIT CUSTOMER
      ============================== */}

      {canWrite && (
        <div className="content-card">

          <div className="card-header">
            <h2>
              {editingId
                ? "Edit Customer"
                : "Add Customer"}
            </h2>

            <p>
              {editingId
                ? "Update customer information."
                : "Create a new customer record."}
            </p>
          </div>

          <form
            className="customer-form"
            onSubmit={handleSubmit}
          >

            <div className="form-grid">

              {/* NAME */}

              <div className="form-group">
                <label htmlFor="name">
                  Customer Name
                </label>

                <input
                  id="name"
                  type="text"
                  name="name"
                  placeholder="Enter customer name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* EMAIL */}

              <div className="form-group">
                <label htmlFor="email">
                  Email
                </label>

                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="Enter email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* PHONE */}

              <div className="form-group">
                <label htmlFor="phone">
                  Phone
                </label>

                <input
                  id="phone"
                  type="text"
                  name="phone"
                  placeholder="Enter phone number"
                  value={form.phone}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* COMPANY */}

              <div className="form-group">
                <label htmlFor="company">
                  Company
                </label>

                <input
                  id="company"
                  type="text"
                  name="company"
                  placeholder="Enter company"
                  value={form.company}
                  onChange={handleChange}
                />
              </div>

              {/* ADDRESS */}

              <div className="form-group full-width">
                <label htmlFor="address">
                  Address
                </label>

                <input
                  id="address"
                  type="text"
                  name="address"
                  placeholder="Enter address"
                  value={form.address}
                  onChange={handleChange}
                />
              </div>

            </div>

            {/* FORM ACTIONS */}

            <div className="form-actions">

              <button
                type="submit"
                className="primary-button"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId
                  ? "Update Customer"
                  : "Add Customer"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="secondary-button"
                  onClick={resetForm}
                  disabled={saving}
                >
                  Cancel
                </button>
              )}

            </div>

          </form>
        </div>
      )}

      {/* ==============================
          CUSTOMER LIST
      ============================== */}

      <div className="content-card">

        <div className="card-header">
          <h2>
            Customer List
          </h2>

          <p>
            {customers.length} customer
            {customers.length !== 1
              ? "s"
              : ""}
          </p>
        </div>

        {/* LOADING */}

        {loading ? (
          <div className="loading-state">
            Loading customers...
          </div>

        ) : customers.length === 0 ? (

          /* EMPTY */

          <div className="empty-state">
            <h3>
              No customers found
            </h3>

            <p>
              Add your first customer using
              the form above.
            </p>
          </div>

        ) : (

          /* TABLE */

          <div className="table-container">

            <table className="data-table">

              <thead>
                <tr>

                  <th>Name</th>

                  <th>Email</th>

                  <th>Phone</th>

                  <th>Company</th>

                  <th>Address</th>

                  {(canWrite ||
                    canDelete) && (
                    <th>Actions</th>
                  )}

                </tr>
              </thead>

              <tbody>

                {customers.map(
                  (customer) => (
                    <tr
                      key={customer.id}
                    >

                      {/* NAME */}

                      <td>
                        <strong>
                          {customer.name}
                        </strong>
                      </td>

                      {/* EMAIL */}

                      <td>
                        {customer.email}
                      </td>

                      {/* PHONE */}

                      <td>
                        {customer.phone}
                      </td>

                      {/* COMPANY */}

                      <td>
                        {customer.company ||
                          "-"}
                      </td>

                      {/* ADDRESS */}

                      <td>
                        {customer.address ||
                          "-"}
                      </td>

                      {/* ACTIONS */}

                      {(canWrite ||
                        canDelete) && (
                        <td>
                          <div className="action-buttons">

                            {canWrite && (
                              <button
                                type="button"
                                className="edit-button"
                                onClick={() =>
                                  handleEdit(
                                    customer
                                  )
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
                                    customer.id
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
                  )
                )}

              </tbody>

            </table>

          </div>
        )}

      </div>

    </section>
  );
}
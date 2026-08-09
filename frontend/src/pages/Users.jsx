import { useEffect, useState } from "react";
import api from "../services/api";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "SALES",
  });

  const [editingId, setEditingId] = useState(null);

  // ==============================
  // CURRENT USER
  // ==============================

  const currentUser = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const isAdmin = currentUser.role === "ADMIN";

  // ==============================
  // FETCH USERS
  // ==============================

const fetchUsers = async () => {
    try {
      setError("");

      const response = await api.get("/users");

      setUsers(response.data.data || []);
    } catch (err) {
      console.error("Failed to fetch users:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load users"
      );
    } finally {
      setLoading(false);
    }
  };

useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchUsers();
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
      password: "",
      role: "SALES",
    });

    setEditingId(null);
    setError("");
    setSuccess("");
  };

  // ==============================
  // CREATE / UPDATE USER
  // ==============================

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (editingId) {
        const payload = {
          name: form.name,
          email: form.email,
          role: form.role,
        };

        await api.put(`/users/${editingId}`, payload);

        setSuccess("User updated successfully.");
      } else {
        await api.post("/users", form);

        setSuccess("User created successfully.");
      }

      resetForm();

      await fetchUsers();
    } catch (err) {
      console.error("User operation failed:", err);

      setError(
        err.response?.data?.message ||
          "Failed to save user"
      );
    } finally {
      setSaving(false);
    }
  };

  // ==============================
  // EDIT USER
  // ==============================

  const handleEdit = (user) => {
    setEditingId(user.id);

    setForm({
      name: user.name || "",
      email: user.email || "",
      password: "",
      role: user.role || "SALES",
    });

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ==============================
  // DELETE USER
  // ==============================

  const handleDelete = async (id) => {
    if (id === currentUser.id) {
      setError("You cannot delete your own account.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete this user?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      await api.delete(`/users/${id}`);

      setSuccess("User deleted successfully.");

      await fetchUsers();
    } catch (err) {
      console.error("Failed to delete user:", err);

      setError(
        err.response?.data?.message ||
          "Failed to delete user"
      );
    }
  };

  // ==============================
  // ROLE LABEL
  // ==============================

  const getRoleLabel = (role) => {
    switch (role) {
      case "ADMIN":
        return "Admin";
      case "SALES":
        return "Sales";
      case "WAREHOUSE":
        return "Warehouse";
      default:
        return role || "-";
    }
  };

  // ==============================
  // UI
  // ==============================

  return (
    <section className="page-content">

      {/* PAGE HEADER */}

      <div className="page-header">
        <h1>Users</h1>

        <p>
          Manage system users and their roles.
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
          ADD / EDIT USER
      ============================== */}

      {isAdmin && (
        <div className="content-card">

          <div className="card-header">
            <h2>
              {editingId
                ? "Edit User"
                : "Add User"}
            </h2>

            <p>
              {editingId
                ? "Update user information."
                : "Create a new user account."}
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
                  Full Name
                </label>

                <input
                  id="name"
                  type="text"
                  name="name"
                  placeholder="Enter full name"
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

              {/* PASSWORD */}

              <div className="form-group">
                <label htmlFor="password">
                  Password
                </label>

                <input
                  id="password"
                  type="password"
                  name="password"
                  placeholder={
                    editingId
                      ? "Leave blank to keep current"
                      : "Enter password"
                  }
                  value={form.password}
                  onChange={handleChange}
                  required={!editingId}
                />
              </div>

              {/* ROLE */}

              <div className="form-group">
                <label htmlFor="role">
                  Role
                </label>

                <select
                  id="role"
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                >
                  <option value="ADMIN">Admin</option>
                  <option value="SALES">Sales</option>
                  <option value="WAREHOUSE">Warehouse</option>
                </select>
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
                  ? "Update User"
                  : "Add User"}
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
          USER LIST
      ============================== */}

      <div className="content-card">

        <div className="card-header">
          <h2>
            User List
          </h2>

          <p>
            {loading
              ? "Loading users..."
              : `${users.length} ${
                  users.length === 1
                    ? "user"
                    : "users"
                }`}
          </p>
        </div>

        {/* LOADING */}

        {loading ? (
          <div className="loading-state">
            Loading users...
          </div>

        ) : users.length === 0 ? (

          /* EMPTY */

          <div className="empty-state">
            <h3>
              No users found
            </h3>

            <p>
              Add your first user using the
              form above.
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
                  <th>Role</th>
                  <th>Created</th>
                  {isAdmin && (
                    <th>Actions</th>
                  )}
                </tr>
              </thead>

              <tbody>

                {users.map((user) => (
                  <tr key={user.id}>

                    {/* NAME */}

                    <td>
                      <strong>
                        {user.name}
                      </strong>

                      {user.id ===
                        currentUser.id && (
                        <span
                          style={{
                            marginLeft: "8px",
                            fontSize: "0.75rem",
                            color: "#6366f1",
                            fontWeight: "600",
                          }}
                        >
                          (You)
                        </span>
                      )}
                    </td>

                    {/* EMAIL */}

                    <td>
                      {user.email}
                    </td>

                    {/* ROLE */}

                    <td>
                      <span
                        className={`role-badge role-${(
                          user.role || ""
                        ).toLowerCase()}`}
                      >
                        {getRoleLabel(user.role)}
                      </span>
                    </td>

                    {/* CREATED */}

                    <td>
                      {user.createdAt
                        ? new Date(
                            user.createdAt
                          ).toLocaleDateString()
                        : "-"}
                    </td>

                    {/* ACTIONS */}

                    {isAdmin && (
                      <td>
                        <div className="action-buttons">

                          <button
                            type="button"
                            className="edit-button"
                            onClick={() =>
                              handleEdit(user)
                            }
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            className="delete-button"
                            onClick={() =>
                              handleDelete(user.id)
                            }
                            disabled={
                              user.id ===
                              currentUser.id
                            }
                          >
                            Delete
                          </button>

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

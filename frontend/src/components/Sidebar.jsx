import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Sidebar() {
  const { user, logout } = useAuth();

  const menuItems = [
    {
      name: "Dashboard",
      path: "/dashboard",
      roles: ["ADMIN", "SALES", "WAREHOUSE"],
    },
    {
      name: "Customers",
      path: "/customers",
      roles: ["ADMIN", "SALES"],
    },
    {
      name: "Products",
      path: "/products",
      roles: ["ADMIN", "SALES", "WAREHOUSE"],
    },
    {
      name: "Inventory",
      path: "/inventory",
      roles: ["ADMIN", "WAREHOUSE"],
    },
    {
      name: "Orders",
      path: "/orders",
      roles: ["ADMIN", "SALES", "WAREHOUSE"],
    },
    {
      name: "Users",
      path: "/users",
      roles: ["ADMIN"],
    },
  ];

  const visibleItems = menuItems.filter((item) =>
    item.roles.includes(user?.role)
  );

  return (
    <aside className="sidebar">

      <div className="sidebar-brand">
        <h2>Mini ERP</h2>
        <p>CRM</p>
      </div>

      <nav>
        {visibleItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              isActive ? "nav-item active" : "nav-item"
            }
          >
            {item.name}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-user">
        <p>{user?.name}</p>
        <span>{user?.role}</span>

        <button onClick={logout}>
          Logout
        </button>
      </div>

    </aside>
  );
}
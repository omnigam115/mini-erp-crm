import { useEffect, useState } from "react";
import StatCard from "../components/StatCard";
import api from "../services/api";

export default function Dashboard() {
  const [stats, setStats] = useState({
    customers: 0,
    products: 0,
    orders: 0,
    inventory: 0,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const [
          customersResponse,
          productsResponse,
          ordersResponse,
          inventoryResponse,
        ] = await Promise.all([
          api.get("/customers"),
          api.get("/products"),
          api.get("/orders"),
          api.get("/inventory"),
        ]);

        const customers = customersResponse.data.data;
        const products = productsResponse.data.data;
        const orders = ordersResponse.data.data;
        const inventory = inventoryResponse.data.data;

        setStats({
          customers: Array.isArray(customers) ? customers.length : 0,
          products: Array.isArray(products) ? products.length : 0,
          orders: Array.isArray(orders) ? orders.length : 0,
          inventory: Array.isArray(inventory) ? inventory.length : 0,
        });
      } catch (error) {
        console.error("Failed to load dashboard statistics:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardStats();
  }, []);

return (
    <section className="page-content">
      <div className="page-header">
        <h1>Dashboard Overview</h1>

        <p>
          View key business metrics at a glance.
        </p>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Customers"
          value={loading ? "..." : stats.customers}
        />

        <StatCard
          title="Products"
          value={loading ? "..." : stats.products}
        />

        <StatCard
          title="Orders"
          value={loading ? "..." : stats.orders}
        />

        <StatCard
          title="Inventory"
          value={loading ? "..." : stats.inventory}
        />
      </div>

      <div className="welcome-card">
        <h2>Welcome to Mini ERP CRM</h2>

        <p>
          Manage customers, products, inventory and orders
          from one place.
        </p>
      </div>
    </section>
  );
}

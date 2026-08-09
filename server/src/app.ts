import express from "express";
import cors from "cors";

import authRoutes from "./routes/auth.routes";
import customerRoutes from "./customers/customer.routes";
import productRoutes from "./products/product.routes";
import inventoryRoutes from "./inventory/inventory.routes";
import orderRoutes from "./orders/order.routes";
import userRoutes from "./users/user.routes";


const app = express();

app.use(cors());
app.use(express.json());

// Authentication
app.use("/api/auth", authRoutes);

// Customer Management
app.use("/api/customers", customerRoutes);

// Product Management
app.use("/api/products", productRoutes);

// Inventory Management
app.use("/api/inventory", inventoryRoutes);

// Order Management
app.use("/api/orders", orderRoutes);

app.use("/api/users", userRoutes);

// Health Check
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Mini ERP CRM Backend Running 🚀",
  });
});

export default app;
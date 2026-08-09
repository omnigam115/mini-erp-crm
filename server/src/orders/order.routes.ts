import { Router } from "express";

import { authenticateToken } from "../middleware/auth.middleware";
import { authorizeRoles } from "../middleware/role.middleware";

import {
  createOrderController,
  getAllOrders,
  getSingleOrder,
  updateOrderStatusController,
  deleteOrderController,
} from "./order.controller";

const router = Router();

// Create Order
// ADMIN + SALES
router.post(
  "/",
  authenticateToken,
  authorizeRoles("ADMIN", "SALES"),
  createOrderController
);

// Get All Orders
// ADMIN + SALES + ACCOUNTS
router.get(
  "/",
  authenticateToken,
  authorizeRoles("ADMIN", "SALES", "ACCOUNTS"),
  getAllOrders
);

// Get Single Order
// ADMIN + SALES + ACCOUNTS
router.get(
  "/:id",
  authenticateToken,
  authorizeRoles("ADMIN", "SALES", "ACCOUNTS"),
  getSingleOrder
);

// Update Order Status
// ADMIN + SALES + ACCOUNTS
router.put(
  "/:id",
  authenticateToken,
  authorizeRoles("ADMIN", "SALES", "ACCOUNTS"),
  updateOrderStatusController
);

// Delete Order
// ADMIN only
router.delete(
  "/:id",
  authenticateToken,
  authorizeRoles("ADMIN"),
  deleteOrderController
);

export default router;
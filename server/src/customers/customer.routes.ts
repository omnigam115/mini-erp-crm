import { Router } from "express";
import { authenticateToken } from "../middleware/auth.middleware";
import { authorizeRoles } from "../middleware/role.middleware";

import {
  createCustomerController,
  getAllCustomers,
  getSingleCustomer,
  updateCustomerController,
  deleteCustomerController,
} from "./customer.controller";

const router = Router();

// ADMIN + SALES
router.post(
  "/",
  authenticateToken,
  authorizeRoles("ADMIN", "SALES"),
  createCustomerController
);

router.get(
  "/",
  authenticateToken,
  authorizeRoles("ADMIN", "SALES"),
  getAllCustomers
);

router.get(
  "/:id",
  authenticateToken,
  authorizeRoles("ADMIN", "SALES"),
  getSingleCustomer
);

router.put(
  "/:id",
  authenticateToken,
  authorizeRoles("ADMIN", "SALES"),
  updateCustomerController
);

// ADMIN only
router.delete(
  "/:id",
  authenticateToken,
  authorizeRoles("ADMIN"),
  deleteCustomerController
);

export default router;
import { Router } from "express";
import { authenticateToken } from "../middleware/auth.middleware";
import { authorizeRoles } from "../middleware/role.middleware";

import {
  stockInController,
  stockOutController,
  getInventoryController,
  getInventoryByProductController,
  getLowStockController,
} from "./inventory.controller";

const router = Router();

// ADMIN + WAREHOUSE
router.post(
  "/stock-in",
  authenticateToken,
  authorizeRoles("ADMIN", "WAREHOUSE"),
  stockInController
);

router.post(
  "/stock-out",
  authenticateToken,
  authorizeRoles("ADMIN", "WAREHOUSE"),
  stockOutController
);

router.get(
  "/",
  authenticateToken,
  authorizeRoles("ADMIN", "WAREHOUSE"),
  getInventoryController
);

router.get(
  "/low-stock",
  authenticateToken,
  authorizeRoles("ADMIN", "WAREHOUSE"),
  getLowStockController
);

router.get(
  "/:productId",
  authenticateToken,
  authorizeRoles("ADMIN", "WAREHOUSE"),
  getInventoryByProductController
);

export default router;
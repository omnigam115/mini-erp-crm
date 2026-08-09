import { Router } from "express";
import { authenticateToken } from "../middleware/auth.middleware";
import { authorizeRoles } from "../middleware/role.middleware";

import {
  createProductController,
  getAllProducts,
  getSingleProduct,
  updateProductController,
  deleteProductController,
} from "./product.controller";

const router = Router();

// ADMIN only - Create Product
router.post(
  "/",
  authenticateToken,
  authorizeRoles("ADMIN"),
  createProductController
);

// ADMIN + SALES + WAREHOUSE - View Products
router.get(
  "/",
  authenticateToken,
  authorizeRoles("ADMIN", "SALES", "WAREHOUSE"),
  getAllProducts
);

router.get(
  "/:id",
  authenticateToken,
  authorizeRoles("ADMIN", "SALES", "WAREHOUSE"),
  getSingleProduct
);

// ADMIN only - Update Product
router.put(
  "/:id",
  authenticateToken,
  authorizeRoles("ADMIN"),
  updateProductController
);

// ADMIN only - Delete Product
router.delete(
  "/:id",
  authenticateToken,
  authorizeRoles("ADMIN"),
  deleteProductController
);

export default router;
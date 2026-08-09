import { Router } from "express";

import { authenticateToken } from "../middleware/auth.middleware";
import { authorizeRoles } from "../middleware/role.middleware";

import {
  createUserController,
  getAllUsers,
  getSingleUser,
  updateUserController,
  deleteUserController,
} from "./user.controller";

const router = Router();

// ======================================================
// ADMIN ONLY - CREATE USER
// ======================================================

router.post(
  "/",
  authenticateToken,
  authorizeRoles("ADMIN"),
  createUserController
);

// ======================================================
// ADMIN ONLY - GET ALL USERS
// ======================================================

router.get(
  "/",
  authenticateToken,
  authorizeRoles("ADMIN"),
  getAllUsers
);

// ======================================================
// ADMIN ONLY - GET SINGLE USER
// ======================================================

router.get(
  "/:id",
  authenticateToken,
  authorizeRoles("ADMIN"),
  getSingleUser
);

// ======================================================
// ADMIN ONLY - UPDATE USER
// ======================================================

router.put(
  "/:id",
  authenticateToken,
  authorizeRoles("ADMIN"),
  updateUserController
);

// ======================================================
// ADMIN ONLY - DELETE USER
// ======================================================

router.delete(
  "/:id",
  authenticateToken,
  authorizeRoles("ADMIN"),
  deleteUserController
);

export default router;
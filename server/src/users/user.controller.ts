import { Request, Response } from "express";

import {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
} from "./user.service";

// ======================================================
// CREATE USER
// ======================================================

export async function createUserController(
  req: Request,
  res: Response
) {
  try {
    const user = await createUser(req.body);

    return res.status(201).json({
      success: true,
      message: "User created successfully",
      data: user,
    });
  } catch (error) {
    console.error("CREATE USER ERROR:", error);

    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Something went wrong",
    });
  }
}

// ======================================================
// GET ALL USERS
// ======================================================

export async function getAllUsers(
  req: Request,
  res: Response
) {
  try {
    const users = await getUsers();

    return res.status(200).json({
      success: true,
      data: users,
    });
  } catch (error) {
    console.error("GET USERS ERROR:", error);

    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Something went wrong",
    });
  }
}

// ======================================================
// GET SINGLE USER
// ======================================================

export async function getSingleUser(
  req: Request,
  res: Response
) {
  try {
    const user = await getUserById(req.params.id);

    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error("GET USER ERROR:", error);

    const message =
      error instanceof Error
        ? error.message
        : "Something went wrong";

    if (message === "User not found") {
      return res.status(404).json({
        success: false,
        message,
      });
    }

    return res.status(500).json({
      success: false,
      message,
    });
  }
}

// ======================================================
// UPDATE USER
// ======================================================

export async function updateUserController(
  req: Request,
  res: Response
) {
  try {
    const user = await updateUser(
      req.params.id,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: user,
    });
  } catch (error) {
    console.error("UPDATE USER ERROR:", error);

    const message =
      error instanceof Error
        ? error.message
        : "Something went wrong";

    if (
      message === "User not found" ||
      message ===
        "Another user already uses this email"
    ) {
      return res.status(
        message === "User not found" ? 404 : 409
      ).json({
        success: false,
        message,
      });
    }

    return res.status(500).json({
      success: false,
      message,
    });
  }
}

// ======================================================
// DELETE USER
// ======================================================

export async function deleteUserController(
  req: Request,
  res: Response
) {
  try {
    await deleteUser(req.params.id);

    return res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    console.error("DELETE USER ERROR:", error);

    const message =
      error instanceof Error
        ? error.message
        : "Something went wrong";

    if (message === "User not found") {
      return res.status(404).json({
        success: false,
        message,
      });
    }

    return res.status(500).json({
      success: false,
      message,
    });
  }
}
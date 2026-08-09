import { Request, Response } from "express";

import {
  createCustomer,
  getCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
} from "./customer.service";

export async function createCustomerController(
  req: Request,
  res: Response
) {
  try {
    const customer = await createCustomer(req.body);

    return res.status(201).json({
      success: true,
      message: "Customer created successfully",
      data: customer,
    });
  } catch (error) {
    console.error("CREATE CUSTOMER ERROR:", error);

    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Something went wrong",
    });
  }
}

export async function getAllCustomers(
  req: Request,
  res: Response
) {
  try {
    const customers = await getCustomers();

    return res.status(200).json({
      success: true,
      data: customers,
    });
  } catch (error) {
    console.error("GET CUSTOMERS ERROR:", error);

    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Something went wrong",
    });
  }
}

export async function getSingleCustomer(
  req: Request,
  res: Response
) {
  try {
    const customer = await getCustomerById(req.params.id);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: customer,
    });
  } catch (error) {
    console.error("GET CUSTOMER ERROR:", error);

    return res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Something went wrong",
    });
  }
}

export async function updateCustomerController(
  req: Request,
  res: Response
) {
  try {
    const customer = await updateCustomer(
      req.params.id,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Customer updated successfully",
      data: customer,
    });
  } catch (error) {
    console.error("UPDATE CUSTOMER ERROR:", error);

    const message =
      error instanceof Error
        ? error.message
        : "Something went wrong";

    if (message === "Customer not found") {
      return res.status(404).json({
        success: false,
        message,
      });
    }

    if (
      message ===
      "Another customer already uses this email"
    ) {
      return res.status(409).json({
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

export async function deleteCustomerController(
  req: Request,
  res: Response
) {
  try {
    await deleteCustomer(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Customer deleted successfully",
    });
  } catch (error) {
    console.error("DELETE CUSTOMER ERROR:", error);

    const message =
      error instanceof Error
        ? error.message
        : "Something went wrong";

    if (message === "Customer not found") {
      return res.status(404).json({
        success: false,
        message,
      });
    }

    if (
      message ===
      "Customer cannot be deleted because they have existing orders"
    ) {
      return res.status(409).json({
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
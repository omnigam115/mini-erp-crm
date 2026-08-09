import { Request, Response } from "express";

import {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  deleteOrder,
} from "./order.service";


// ======================================================
// CREATE ORDER
// ======================================================

export async function createOrderController(
  req: Request,
  res: Response
) {
  try {

    const order = await createOrder(req.body);

    return res.status(201).json({
      success: true,
      message: "Order created successfully",
      data: order,
    });

  } catch (error) {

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
// GET ALL ORDERS
// ======================================================

export async function getAllOrders(
  req: Request,
  res: Response
) {
  try {

    const orders = await getOrders();

    return res.json({
      success: true,
      data: orders,
    });

  } catch (error) {

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
}



// ======================================================
// GET SINGLE ORDER
// ======================================================

export async function getSingleOrder(
  req: Request,
  res: Response
) {
  try {

    const order = await getOrderById(
      req.params.id
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.json({
      success: true,
      data: order,
    });

  } catch (error) {

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
}



// ======================================================
// UPDATE ORDER STATUS
// ======================================================

export async function updateOrderStatusController(
  req: Request,
  res: Response
) {
  try {

    const { status } = req.body;

    if (
      status !== "PENDING" &&
      status !== "COMPLETED" &&
      status !== "CANCELLED"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status",
      });
    }


    const order = await updateOrderStatus(
      req.params.id,
      status
    );


    return res.json({
      success: true,
      message: "Order status updated successfully",
      data: order,
    });

  } catch (error) {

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
// DELETE ORDER
// ======================================================

export async function deleteOrderController(
  req: Request,
  res: Response
) {
  try {

    await deleteOrder(req.params.id);

    return res.json({
      success: true,
      message: "Order deleted successfully",
    });

  } catch (error) {

    return res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Something went wrong",
    });
  }
}
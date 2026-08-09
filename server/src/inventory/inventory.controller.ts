import { Request, Response } from "express";
import {
  stockIn,
  stockOut,
  getInventory,
  getInventoryByProduct,
  getLowStockProducts,
} from "./inventory.service";

export async function stockInController(req: Request, res: Response) {
  try {
    const { productId, quantity } = req.body;

    const inventory = await stockIn(productId, quantity);

    return res.status(201).json({
      success: true,
      message: "Stock added successfully",
      data: inventory,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : "Something went wrong",
    });
  }
}

export async function stockOutController(req: Request, res: Response) {
  try {
    const { productId, quantity } = req.body;

    const inventory = await stockOut(productId, quantity);

    return res.status(201).json({
      success: true,
      message: "Stock removed successfully",
      data: inventory,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : "Something went wrong",
    });
  }
}

export async function getInventoryController(req: Request, res: Response) {
  try {
    const inventory = await getInventory();

    return res.json({
      success: true,
      data: inventory,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
}

export async function getInventoryByProductController(
  req: Request,
  res: Response
) {
  try {
    const inventory = await getInventoryByProduct(req.params.productId);

    return res.json({
      success: true,
      data: inventory,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
}

export async function getLowStockController(
  req: Request,
  res: Response
) {
  try {
    const products = await getLowStockProducts();

    return res.json({
      success: true,
      data: products,
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
}
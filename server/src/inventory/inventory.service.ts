import prisma from "../config/prisma";

/* ==============================
   STOCK IN
================================ */

export async function stockIn(
  productId: string,
  quantity: number
) {
  if (!productId) {
    throw new Error("Product ID is required");
  }

  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new Error("Quantity must be a positive integer");
  }

  const product = await prisma.product.findUnique({
    where: {
      id: productId,
    },
  });

  if (!product) {
    throw new Error("Product not found");
  }

  const newQuantity = product.quantity + quantity;

  const result = await prisma.$transaction(async (tx) => {
    const inventory = await tx.inventory.create({
      data: {
        productId,
        stockIn: quantity,
        stockOut: 0,
        currentQty: newQuantity,
      },
      include: {
        product: true,
      },
    });

    await tx.product.update({
      where: {
        id: productId,
      },
      data: {
        quantity: newQuantity,
      },
    });

    return inventory;
  });

  return result;
}

/* ==============================
   STOCK OUT
================================ */

export async function stockOut(
  productId: string,
  quantity: number
) {
  if (!productId) {
    throw new Error("Product ID is required");
  }

  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new Error("Quantity must be a positive integer");
  }

  const product = await prisma.product.findUnique({
    where: {
      id: productId,
    },
  });

  if (!product) {
    throw new Error("Product not found");
  }

  if (product.quantity < quantity) {
    throw new Error(
      `Insufficient stock. Available quantity: ${product.quantity}`
    );
  }

  const newQuantity = product.quantity - quantity;

  const result = await prisma.$transaction(async (tx) => {
    const inventory = await tx.inventory.create({
      data: {
        productId,
        stockIn: 0,
        stockOut: quantity,
        currentQty: newQuantity,
      },
      include: {
        product: true,
      },
    });

    await tx.product.update({
      where: {
        id: productId,
      },
      data: {
        quantity: newQuantity,
      },
    });

    return inventory;
  });

  return result;
}

/* ==============================
   GET INVENTORY
================================ */

export async function getInventory() {
  return prisma.inventory.findMany({
    include: {
      product: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

/* ==============================
   GET INVENTORY BY PRODUCT
================================ */

export async function getInventoryByProduct(
  productId: string
) {
  return prisma.inventory.findMany({
    where: {
      productId,
    },
    include: {
      product: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

/* ==============================
   LOW STOCK
================================ */

export async function getLowStockProducts() {
  return prisma.product.findMany({
    where: {
      quantity: {
        lt: 5,
      },
    },
    orderBy: {
      quantity: "asc",
    },
  });
}
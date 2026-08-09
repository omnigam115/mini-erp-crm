import prisma from "../config/prisma";

export async function createProduct(data: any) {
  return await prisma.product.create({
    data,
  });
}

export async function getProducts() {
  return await prisma.product.findMany({
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getProductById(id: string) {
  return await prisma.product.findUnique({
    where: {
      id,
    },
  });
}

export async function updateProduct(
  id: string,
  data: any
) {
  const existingProduct =
    await prisma.product.findUnique({
      where: {
        id,
      },
    });

  if (!existingProduct) {
    throw new Error("Product not found");
  }

  // Check if SKU is being changed to an existing SKU
  if (data.sku && data.sku !== existingProduct.sku) {
    const skuExists =
      await prisma.product.findUnique({
        where: {
          sku: data.sku,
        },
      });

    if (skuExists) {
      throw new Error(
        "A product with this SKU already exists"
      );
    }
  }

  return await prisma.product.update({
    where: {
      id,
    },
    data: {
      name: data.name,
      sku: data.sku,
      description: data.description || null,
      price: Number(data.price),
      quantity: Number(data.quantity),
    },
  });
}

export async function deleteProduct(id: string) {
  const product =
    await prisma.product.findUnique({
      where: {
        id,
      },
      include: {
        inventories: true,
        orderItems: true,
      },
    });

  if (!product) {
    throw new Error("Product not found");
  }

  // Product is being used in inventory
  if (product.inventories.length > 0) {
    throw new Error(
      "Product cannot be deleted because it has inventory records"
    );
  }

  // Product is being used in orders
  if (product.orderItems.length > 0) {
    throw new Error(
      "Product cannot be deleted because it is used in existing orders"
    );
  }

  return await prisma.product.delete({
    where: {
      id,
    },
  });
}
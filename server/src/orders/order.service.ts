import prisma from "../config/prisma";


// ======================================================
// CREATE ORDER
// ======================================================

export async function createOrder(data: any) {
  if (!data.customerId) {
    throw new Error("Customer ID is required");
  }

  if (!Array.isArray(data.items) || data.items.length === 0) {
    throw new Error("Order must contain at least one item");
  }

  return await prisma.$transaction(async (tx) => {

    // --------------------------------------------------
    // 1. Check customer
    // --------------------------------------------------

    const customer = await tx.customer.findUnique({
      where: {
        id: data.customerId,
      },
    });

    if (!customer) {
      throw new Error("Customer not found");
    }


    // --------------------------------------------------
    // 2. Prepare order items
    // --------------------------------------------------

    const orderItems: {
      productId: string;
      quantity: number;
      price: number;
    }[] = [];

    let totalAmount = 0;


    // --------------------------------------------------
    // 3. Check every product and inventory
    // --------------------------------------------------

    for (const item of data.items) {

      if (!item.productId || !item.quantity) {
        throw new Error("Product ID and quantity are required");
      }

      if (item.quantity <= 0) {
        throw new Error("Quantity must be greater than 0");
      }


      // Find product
      const product = await tx.product.findUnique({
        where: {
          id: item.productId,
        },
      });

      if (!product) {
        throw new Error(
          `Product not found: ${item.productId}`
        );
      }


      // Find inventory
      const inventory = await tx.inventory.findFirst({
        where: {
          productId: item.productId,
        },
         orderBy: {
            createdAt: "desc",
        },
      });

      if (!inventory) {
        throw new Error(
          `Inventory not found for product: ${product.name}`
        );
      }


      // Check stock
      if (inventory.currentQty < item.quantity) {
        throw new Error(
          `Insufficient stock for product: ${product.name}`
        );
      }


      // Calculate item total
      const itemTotal = product.price * item.quantity;

      totalAmount += itemTotal;


      orderItems.push({
        productId: product.id,
        quantity: item.quantity,
        price: product.price,
      });


      // ------------------------------------------------
      // Deduct inventory
      // ------------------------------------------------

      const updatedInventory = await tx.inventory.updateMany({
        where: {
          id: inventory.id,
          currentQty: {
            gte: item.quantity,
          },
        },

        data: {
          currentQty: {
            decrement: item.quantity,
          },

          stockOut: {
            increment: item.quantity,
          },
        },
      });


      if (updatedInventory.count === 0) {
        throw new Error(
          `Insufficient stock for product: ${product.name}`
        );
      }


      // ------------------------------------------------
      // Update product quantity
      // ------------------------------------------------

      const updatedProduct = await tx.product.updateMany({
        where: {
          id: product.id,
          quantity: {
            gte: item.quantity,
          },
        },

        data: {
          quantity: {
            decrement: item.quantity,
          },
        },
      });


      if (updatedProduct.count === 0) {
        throw new Error(
          `Insufficient product quantity for: ${product.name}`
        );
      }
    }


    // --------------------------------------------------
    // 4. Create Order
    // --------------------------------------------------

    const order = await tx.order.create({
      data: {
        customerId: data.customerId,
        totalAmount,
        status: "PENDING",
      },
    });


    // --------------------------------------------------
    // 5. Create Order Items
    // --------------------------------------------------

    await tx.orderItem.createMany({
      data: orderItems.map((item) => ({
        orderId: order.id,
        productId: item.productId,
        quantity: item.quantity,
        price: item.price,
      })),
    });


    // --------------------------------------------------
    // 6. Return complete order
    // --------------------------------------------------

    return await tx.order.findUnique({
      where: {
        id: order.id,
      },

      include: {
        customer: true,

        items: {
          include: {
            product: true,
          },
        },
      },
    });
  });
}



// ======================================================
// GET ALL ORDERS
// ======================================================

export async function getOrders() {

  return await prisma.order.findMany({
    include: {
      customer: true,

      items: {
        include: {
          product: true,
        },
      },
    },

    orderBy: {
      createdAt: "desc",
    },
  });
}



// ======================================================
// GET SINGLE ORDER
// ======================================================

export async function getOrderById(id: string) {

  return await prisma.order.findUnique({
    where: {
      id,
    },

    include: {
      customer: true,

      items: {
        include: {
          product: true,
        },
      },
    },
  });
}



// ======================================================
// UPDATE ORDER STATUS
// ======================================================

export async function updateOrderStatus(
  id: string,
  status: "PENDING" | "COMPLETED" | "CANCELLED"
) {

  return await prisma.$transaction(async (tx) => {

    const order = await tx.order.findUnique({
      where: {
        id,
      },

      include: {
        items: true,
      },
    });


    if (!order) {
      throw new Error("Order not found");
    }


    // No change
    if (order.status === status) {
      return order;
    }


    // Don't allow cancelled order to become active again
    if (
      order.status === "CANCELLED"
    ) {
      throw new Error(
        "Cancelled order cannot be updated"
      );
    }


    // --------------------------------------------------
    // CANCEL ORDER
    // --------------------------------------------------

    if (status === "CANCELLED") {

      // Restore inventory
      for (const item of order.items) {

        const inventory = await tx.inventory.findFirst({
          where: {
            productId: item.productId,
          },
        });


        if (inventory) {

          await tx.inventory.update({
            where: {
              id: inventory.id,
            },

            data: {
              currentQty: {
                increment: item.quantity,
              },

              stockOut: {
                decrement: item.quantity,
              },
            },
          });
        }


        // Restore product quantity
        await tx.product.update({
          where: {
            id: item.productId,
          },

          data: {
            quantity: {
              increment: item.quantity,
            },
          },
        });
      }
    }


    // --------------------------------------------------
    // Update order status
    // --------------------------------------------------

    return await tx.order.update({
      where: {
        id,
      },

      data: {
        status,
      },

      include: {
        customer: true,

        items: {
          include: {
            product: true,
          },
        },
      },
    });
  });
}



// ======================================================
// DELETE ORDER
// ======================================================

export async function deleteOrder(id: string) {

  return await prisma.$transaction(async (tx) => {

    const order = await tx.order.findUnique({
      where: {
        id,
      },

      include: {
        items: true,
      },
    });


    if (!order) {
      throw new Error("Order not found");
    }


    // --------------------------------------------------
    // If order is active, restore stock
    // --------------------------------------------------

    if (order.status !== "CANCELLED") {

      for (const item of order.items) {

        const inventory = await tx.inventory.findFirst({
          where: {
            productId: item.productId,
          },
        });


        if (inventory) {

          await tx.inventory.update({
            where: {
              id: inventory.id,
            },

            data: {
              currentQty: {
                increment: item.quantity,
              },

              stockOut: {
                decrement: item.quantity,
              },
            },
          });
        }


        await tx.product.update({
          where: {
            id: item.productId,
          },

          data: {
            quantity: {
              increment: item.quantity,
            },
          },
        });
      }
    }


    // --------------------------------------------------
    // Delete order items first
    // --------------------------------------------------

    await tx.orderItem.deleteMany({
      where: {
        orderId: id,
      },
    });


    // --------------------------------------------------
    // Delete order
    // --------------------------------------------------

    return await tx.order.delete({
      where: {
        id,
      },
    });
  });
}
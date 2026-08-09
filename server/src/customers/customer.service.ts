import prisma from "../config/prisma";

interface CreateCustomerData {
  name: string;
  email: string;
  phone: string;
  company: string;
  address: string;
}

interface UpdateCustomerData {
  name: string;
  email: string;
  phone: string;
  company: string;
  address: string;
}

export async function createCustomer(data: CreateCustomerData) {
  const existingCustomer = await prisma.customer.findUnique({
    where: {
      email: data.email,
    },
  });

  if (existingCustomer) {
    throw new Error("Customer already exists");
  }

  const customer = await prisma.customer.create({
    data,
  });

  return customer;
}

export async function getCustomers() {
  return await prisma.customer.findMany({
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getCustomerById(id: string) {
  return await prisma.customer.findUnique({
    where: {
      id,
    },
  });
}

export async function updateCustomer(
  id: string,
  data: UpdateCustomerData
) {
  // Check customer exists
  const existingCustomer = await prisma.customer.findUnique({
    where: {
      id,
    },
  });

  if (!existingCustomer) {
    throw new Error("Customer not found");
  }

  // If email is changed, make sure another customer
  // is not already using that email
  if (data.email !== existingCustomer.email) {
    const emailExists = await prisma.customer.findUnique({
      where: {
        email: data.email,
      },
    });

    if (emailExists) {
      throw new Error("Another customer already uses this email");
    }
  }

  const updatedCustomer = await prisma.customer.update({
    where: {
      id,
    },
    data: {
      name: data.name,
      email: data.email,
      phone: data.phone,
      company: data.company,
      address: data.address,
    },
  });

  return updatedCustomer;
}

export async function deleteCustomer(id: string) {
  // Check if customer exists
  const customer = await prisma.customer.findUnique({
    where: {
      id,
    },
  });

  if (!customer) {
    throw new Error("Customer not found");
  }

  // Check whether customer has existing orders
  const orderCount = await prisma.order.count({
    where: {
      customerId: id,
    },
  });

  if (orderCount > 0) {
    throw new Error(
      "Customer cannot be deleted because they have existing orders"
    );
  }

  // Safe to delete
  await prisma.customer.delete({
    where: {
      id,
    },
  });

  return true;
}
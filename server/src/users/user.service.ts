import prisma from "../config/prisma";
import { hashPassword } from "../utils/password";
import { Role } from "@prisma/client";

interface CreateUserData {
  name: string;
  email: string;
  password: string;
  role: Role;
}

interface UpdateUserData {
  name: string;
  email: string;
  role: Role;
}

// ======================================================
// CREATE USER
// ======================================================

export async function createUser(data: CreateUserData) {
  const { name, email, password, role } = data;

  // Check duplicate email
  const existingUser = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (existingUser) {
    throw new Error("User already exists");
  }

  // Hash password
  const hashedPassword = await hashPassword(password);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
      role,
    },
  });

  // Never return password
  const { password: _, ...userWithoutPassword } = user;

  return userWithoutPassword;
}

// ======================================================
// GET ALL USERS
// ======================================================

export async function getUsers() {
  const users = await prisma.user.findMany({
    orderBy: {
      createdAt: "desc",
    },
  });

  // Remove passwords
  return users.map(({ password: _, ...user }) => user);
}

// ======================================================
// GET USER BY ID
// ======================================================

export async function getUserById(id: string) {
  const user = await prisma.user.findUnique({
    where: {
      id,
    },
  });

  if (!user) {
    throw new Error("User not found");
  }

  const { password: _, ...userWithoutPassword } = user;

  return userWithoutPassword;
}

// ======================================================
// UPDATE USER
// ======================================================

export async function updateUser(
  id: string,
  data: UpdateUserData
) {
  // Check user exists
  const existingUser = await prisma.user.findUnique({
    where: {
      id,
    },
  });

  if (!existingUser) {
    throw new Error("User not found");
  }

  // Check if another user already uses this email
  if (data.email !== existingUser.email) {
    const emailExists = await prisma.user.findUnique({
      where: {
        email: data.email,
      },
    });

    if (emailExists) {
      throw new Error(
        "Another user already uses this email"
      );
    }
  }

  const updatedUser = await prisma.user.update({
    where: {
      id,
    },
    data: {
      name: data.name,
      email: data.email,
      role: data.role,
    },
  });

  // Never return password
  const { password: _, ...userWithoutPassword } =
    updatedUser;

  return userWithoutPassword;
}

// ======================================================
// DELETE USER
// ======================================================

export async function deleteUser(id: string) {
  const existingUser = await prisma.user.findUnique({
    where: {
      id,
    },
  });

  if (!existingUser) {
    throw new Error("User not found");
  }

  await prisma.user.delete({
    where: {
      id,
    },
  });

  return true;
}
import prisma from "../config/prisma";
import { hashPassword, comparePassword } from "../utils/password";
import { generateToken } from "../utils/jwt";
import { Role } from "@prisma/client";

interface RegisterUserData {
  name: string;
  email: string;
  password: string;
  role: Role;
}

export async function registerUser(data: RegisterUserData) {
  const { name, email, password, role } = data;

  // Check if email already exists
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

  // Save user
  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
      role,
    },
  });

const { password: _, ...userWithoutPassword } = user;

return userWithoutPassword;

}



/////////////////////////////////////////////////////


interface LoginUserData {
  email: string;
  password: string;
}

export async function loginUser(data: LoginUserData) {
  const { email, password } = data;

  // Find user by email
  const user = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (!user) {
    throw new Error("Invalid email or password");
  }

  // Compare password
  const isPasswordValid = await comparePassword(
    password,
    user.password
  );

  if (!isPasswordValid) {
    throw new Error("Invalid email or password");
  }

  // Generate JWT
  const token = generateToken(user.id, user.role);

  // Remove password before returning
  const { password: _, ...userWithoutPassword } = user;

  return {
    token,
    user: userWithoutPassword,
  };
}



export async function getProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
  });

  if (!user) {
    throw new Error("User not found");
  }

  const { password: _, ...userWithoutPassword } = user;

  return userWithoutPassword;
}
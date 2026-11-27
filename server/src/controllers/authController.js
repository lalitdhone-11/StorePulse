import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../config/db.js";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

const SALT_ROUNDS = 10;

const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, address: u.address, role: u.role });

const signToken = (user) =>
  jwt.sign({ id: user.id, role: user.role }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });

export async function signup(req, res) {
  const { name, email, address, password } = req.body;

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) throw new ApiError(409, "An account with this email already exists");

  const user = await prisma.user.create({
    data: {
      name,
      email,
      address,
      password: await bcrypt.hash(password, SALT_ROUNDS),
      role: "USER",
    },
  });

  res.status(201).json({ token: signToken(user), user: publicUser(user) });
}

export async function login(req, res) {
  const { email, password } = req.body;

  const user = await prisma.user.findUnique({ where: { email } });
  const valid = user && (await bcrypt.compare(password, user.password));

  if (!valid) throw new ApiError(401, "Invalid email or password");

  res.json({ token: signToken(user), user: publicUser(user) });
}

export async function me(req, res) {
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!user) throw new ApiError(401, "Account no longer exists");
  res.json({ user: publicUser(user) });
}

export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body;

  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!user) throw new ApiError(401, "Account no longer exists");

  const matches = await bcrypt.compare(currentPassword, user.password);
  if (!matches) throw new ApiError(400, "Current password is incorrect");
  if (currentPassword === newPassword) {
    throw new ApiError(400, "New password must be different from the current one");
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { password: await bcrypt.hash(newPassword, SALT_ROUNDS) },
  });

  res.json({ message: "Password updated" });
}

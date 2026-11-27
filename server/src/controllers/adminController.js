import bcrypt from "bcrypt";
import prisma from "../config/db.js";
import { ApiError } from "../utils/ApiError.js";
import { containsFilter, getSort, sortInMemory } from "../utils/query.js";
import { getRatingSummaries } from "../services/ratingService.js";

const ROLES = ["ADMIN", "USER", "OWNER"];

export async function getDashboard(req, res) {

  const [totalUsers, totalStores, totalRatings] = await Promise.all([
    prisma.user.count(),
    prisma.store.count(),
    prisma.rating.count(),
  ]);
  res.json({ totalUsers, totalStores, totalRatings });
}

export async function createUser(req, res) {
  const { name, email, address, password, role } = req.body;

  const user = await prisma.user.create({
    data: {
      name,
      email,
      address,
      role,
      password: await bcrypt.hash(password, 10),
    },
    select: { id: true, name: true, email: true, address: true, role: true },
  });

  res.status(201).json({ user });
}

export async function listUsers(req, res) {
  const { name, email, address, role } = req.query;
  const { sortBy, order } = getSort(req.query, ["name", "email", "address", "role"], "name");

  const users = await prisma.user.findMany({
    where: {
      name: containsFilter(name),
      email: containsFilter(email),
      address: containsFilter(address),
      role: ROLES.includes(role) ? role : undefined,
    },
    orderBy: { [sortBy]: order },
    select: {
      id: true,
      name: true,
      email: true,
      address: true,
      role: true,
      store: { select: { id: true } },
    },
  });

  const storeIds = users.filter((u) => u.store).map((u) => u.store.id);
  const summaries = await getRatingSummaries(storeIds);

  res.json({
    users: users.map(({ store, ...u }) => ({
      ...u,

      rating: store ? (summaries.get(store.id)?.average ?? null) : null,
    })),
  });
}

export async function getUser(req, res) {
  const id = Number(req.params.id);

  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      address: true,
      role: true,
      createdAt: true,
      store: { select: { id: true, name: true } },
    },
  });
  if (!user) throw new ApiError(404, "User not found");

  let rating = null;
  let ratingCount = 0;
  if (user.store) {
    const summaries = await getRatingSummaries([user.store.id]);
    rating = summaries.get(user.store.id)?.average ?? null;
    ratingCount = summaries.get(user.store.id)?.count ?? 0;
  }

  res.json({ user: { ...user, rating, ratingCount } });
}

export async function listAvailableOwners(req, res) {
  const owners = await prisma.user.findMany({
    where: { role: "OWNER", store: { is: null } },
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true },
  });
  res.json({ owners });
}

export async function createStore(req, res) {
  const { name, email, address } = req.body;
  const ownerId = Number(req.body.ownerId);

  const owner = await prisma.user.findUnique({
    where: { id: ownerId },
    include: { store: { select: { id: true } } },
  });
  if (!owner || owner.role !== "OWNER") {
    throw new ApiError(400, "Choose a user with the Store Owner role");
  }
  if (owner.store) {
    throw new ApiError(409, "This owner already has a store");
  }

  const store = await prisma.store.create({
    data: { name, email, address, ownerId },
    select: { id: true, name: true, email: true, address: true },
  });

  res.status(201).json({ store });
}

export async function listStores(req, res) {
  const { name, email, address } = req.query;
  const { sortBy, order } = getSort(req.query, ["name", "email", "address", "rating"], "name");
  const sortInDb = sortBy !== "rating";

  const stores = await prisma.store.findMany({
    where: {
      name: containsFilter(name),
      email: containsFilter(email),
      address: containsFilter(address),
    },
    orderBy: sortInDb ? { [sortBy]: order } : { name: "asc" },
    select: {
      id: true,
      name: true,
      email: true,
      address: true,
      owner: { select: { id: true, name: true } },
    },
  });

  const summaries = await getRatingSummaries(stores.map((s) => s.id));
  let rows = stores.map((s) => ({
    ...s,
    rating: summaries.get(s.id)?.average ?? null,
    ratingCount: summaries.get(s.id)?.count ?? 0,
  }));

  if (!sortInDb) rows = sortInMemory(rows, "rating", order);

  res.json({ stores: rows });
}

import "dotenv/config";
import bcrypt from "bcrypt";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const ADMIN_PASSWORD = "Admin@123";
const OWNER_PASSWORD = "Owner@123";
const USER_PASSWORD = "User@1234";

const owners = [
  { name: "Anita Deshmukh Store Owner", email: "anita.owner@example.com", address: "Koregaon Park, Pune" },
  { name: "Vikram Joshi Store Owner One", email: "vikram.owner@example.com", address: "Baner Road, Pune" },
  { name: "Meera Kulkarni Store Owner", email: "meera.owner@example.com", address: "Kothrud, Pune" },
];

const stores = [
  { name: "Pune Fresh Mart Grocery Store", email: "freshmart@example.com", address: "12 MG Road, Camp, Pune", owner: 0 },
  { name: "Baner Book Bazaar and Stationery", email: "bookbazaar@example.com", address: "45 Baner Road, Pune", owner: 1 },
  { name: "Kothrud Coffee and Bakery House", email: "coffeehouse@example.com", address: "7 Karve Road, Kothrud, Pune", owner: 2 },
];

const users = [
  { name: "Rohit Patil Normal User Demo", email: "rohit@example.com", address: "Shivajinagar, Pune" },
  { name: "Sneha Kale Normal User Demo", email: "sneha@example.com", address: "Hadapsar, Pune" },
  { name: "Aarav Mehta Normal User Demo", email: "aarav@example.com", address: "Viman Nagar, Pune" },
  { name: "Priya Nair Normal User Demo", email: "priya@example.com", address: "Wakad, Pune" },
];

const ratingMatrix = [
  [5, 4, null],
  [4, null, 3],
  [3, 5, 4],
  [null, 4, 5],
];

async function main() {
  const hash = (plain) => bcrypt.hash(plain, 10);

  await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      name: "System Administrator Account",
      email: "admin@example.com",
      address: "StorePulse Head Office, Pune",
      role: "ADMIN",
      password: await hash(ADMIN_PASSWORD),
    },
  });

  const ownerRecords = [];
  for (const o of owners) {
    ownerRecords.push(
      await prisma.user.upsert({
        where: { email: o.email },
        update: {},
        create: { ...o, role: "OWNER", password: await hash(OWNER_PASSWORD) },
      })
    );
  }

  const storeRecords = [];
  for (const s of stores) {
    const { owner, ...data } = s;
    storeRecords.push(
      await prisma.store.upsert({
        where: { email: data.email },
        update: {},
        create: { ...data, ownerId: ownerRecords[owner].id },
      })
    );
  }

  const userRecords = [];
  for (const u of users) {
    userRecords.push(
      await prisma.user.upsert({
        where: { email: u.email },
        update: {},
        create: { ...u, role: "USER", password: await hash(USER_PASSWORD) },
      })
    );
  }

  for (let ui = 0; ui < userRecords.length; ui++) {
    for (let si = 0; si < storeRecords.length; si++) {
      const value = ratingMatrix[ui][si];
      if (value == null) continue;
      const userId = userRecords[ui].id;
      const storeId = storeRecords[si].id;
      await prisma.rating.upsert({
        where: { userId_storeId: { userId, storeId } },
        update: {},
        create: { userId, storeId, value },
      });
    }
  }

  console.log("Seed complete.");
  console.log(`  Admin : admin@example.com / ${ADMIN_PASSWORD}`);
  console.log(`  Owner : anita.owner@example.com / ${OWNER_PASSWORD}`);
  console.log(`  User  : rohit@example.com / ${USER_PASSWORD}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());

// Seeds demo data on first load.
import bcrypt from "bcryptjs";
import { storage, uid, accountNumber } from "./storage";

const SEED_FLAG = "seeded.v1";

export function seedIfNeeded() {
  if (storage.get(SEED_FLAG)) return;

  const hash = (pw) => bcrypt.hashSync(pw, 8);

  const adminId = uid();
  const aliceId = uid();
  const bobId = uid();

  const users = [
    {
      id: adminId,
      name: "System Admin",
      email: "admin@bank.local",
      passwordHash: hash("admin123"),
      role: "admin",
      status: "active",
      createdAt: new Date().toISOString(),
    },
    {
      id: aliceId,
      name: "Alice Walker",
      email: "alice@demo.com",
      passwordHash: hash("alice123"),
      role: "customer",
      status: "active",
      createdAt: new Date().toISOString(),
    },
    {
      id: bobId,
      name: "Bob Chen",
      email: "bob@demo.com",
      passwordHash: hash("bob123"),
      role: "customer",
      status: "active",
      createdAt: new Date().toISOString(),
    },
  ];

  const aliceAcc = {
    id: uid(),
    userId: aliceId,
    accountNumber: accountNumber(),
    accountType: "savings",
    balance: 5400,
    status: "active",
    createdAt: new Date().toISOString(),
  };
  const bobAcc = {
    id: uid(),
    userId: bobId,
    accountNumber: accountNumber(),
    accountType: "current",
    balance: 1820,
    status: "active",
    createdAt: new Date().toISOString(),
  };

  // Build a few sample transactions across recent days.
  const txs = [];
  const now = Date.now();
  const day = 86_400_000;
  const push = (acc, type, amount, daysAgo, balanceAfter) =>
    txs.push({
      id: uid(),
      accountId: acc.id,
      type,
      amount,
      balanceAfter,
      createdAt: new Date(now - daysAgo * day).toISOString(),
    });

  push(aliceAcc, "deposit", 2000, 28, 2000);
  push(aliceAcc, "deposit", 1500, 20, 3500);
  push(aliceAcc, "withdraw", 300, 12, 3200);
  push(aliceAcc, "deposit", 2500, 6, 5700);
  push(aliceAcc, "withdraw", 300, 2, 5400);

  push(bobAcc, "deposit", 1200, 25, 1200);
  push(bobAcc, "deposit", 900, 14, 2100);
  push(bobAcc, "withdraw", 280, 4, 1820);

  storage.set("users", users);
  storage.set("accounts", [aliceAcc, bobAcc]);
  storage.set("transactions", txs);
  storage.set("transfers", []);
  storage.set(SEED_FLAG, true);
}

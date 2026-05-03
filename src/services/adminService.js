import { storage } from "./storage";
import { listUsers } from "./authService";
import { deleteAccountsForUser } from "./accountsService";
import { deleteTransactionsForUser } from "./transactionsService";

export function setUserStatus(userId, status) {
  const users = listUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) throw new Error("User not found.");
  if (users[idx].role === "admin")
    throw new Error("Admins cannot be blocked or deleted.");
  users[idx] = { ...users[idx], status };
  storage.set("users", users);
}

export function deleteUser(userId) {
  const users = listUsers();
  const u = users.find((x) => x.id === userId);
  if (!u) throw new Error("User not found.");
  if (u.role === "admin") throw new Error("Admins cannot be deleted.");
  deleteTransactionsForUser(userId);
  deleteAccountsForUser(userId);
  storage.set(
    "users",
    users.filter((x) => x.id !== userId)
  );
}

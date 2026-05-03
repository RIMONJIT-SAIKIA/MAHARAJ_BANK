import { storage, uid, accountNumber } from "./storage";

export function listAccounts() {
  return storage.get("accounts", []);
}
function saveAccounts(accounts) {
  storage.set("accounts", accounts);
}

export function getUserAccounts(userId) {
  return listAccounts().filter((a) => a.userId === userId);
}

export function getAccountById(id) {
  return listAccounts().find((a) => a.id === id) || null;
}

export function getAccountByNumber(number) {
  return (
    listAccounts().find(
      (a) => a.accountNumber.toLowerCase() === String(number).toLowerCase()
    ) || null
  );
}

export function openAccount({ userId, accountType }) {
  if (!["savings", "current"].includes(accountType))
    throw new Error("Invalid account type.");
  const acc = {
    id: uid(),
    userId,
    accountNumber: accountNumber(),
    accountType,
    balance: 0,
    status: "active",
    createdAt: new Date().toISOString(),
  };
  const all = listAccounts();
  all.push(acc);
  saveAccounts(all);
  return acc;
}

export function updateAccount(id, patch) {
  const all = listAccounts();
  const idx = all.findIndex((a) => a.id === id);
  if (idx === -1) throw new Error("Account not found.");
  all[idx] = { ...all[idx], ...patch };
  saveAccounts(all);
  return all[idx];
}

export function deleteAccountsForUser(userId) {
  saveAccounts(listAccounts().filter((a) => a.userId !== userId));
}

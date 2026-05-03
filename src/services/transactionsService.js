import { storage, uid } from "./storage";
import { getAccountById, updateAccount } from "./accountsService";

export function listTransactions() {
  return storage.get("transactions", []);
}
function saveTransactions(txs) {
  storage.set("transactions", txs);
}

export function getAccountTransactions(accountId) {
  return listTransactions()
    .filter((t) => t.accountId === accountId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function recordTx(accountId, type, amount, balanceAfter, meta = {}) {
  const txs = listTransactions();
  const tx = {
    id: uid(),
    accountId,
    type,
    amount: Number(amount),
    balanceAfter,
    createdAt: new Date().toISOString(),
    ...meta,
  };
  txs.push(tx);
  saveTransactions(txs);
  return tx;
}

export function deposit({ accountId, amount }) {
  const amt = Number(amount);
  if (!(amt > 0)) throw new Error("Amount must be greater than zero.");
  const acc = getAccountById(accountId);
  if (!acc) throw new Error("Account not found.");
  if (acc.status === "blocked") throw new Error("Account is blocked.");
  const updated = updateAccount(accountId, { balance: acc.balance + amt });
  return recordTx(accountId, "deposit", amt, updated.balance);
}

export function withdraw({ accountId, amount }) {
  const amt = Number(amount);
  if (!(amt > 0)) throw new Error("Amount must be greater than zero.");
  const acc = getAccountById(accountId);
  if (!acc) throw new Error("Account not found.");
  if (acc.status === "blocked") throw new Error("Account is blocked.");
  if (acc.balance < amt) throw new Error("Insufficient balance.");
  const updated = updateAccount(accountId, { balance: acc.balance - amt });
  return recordTx(accountId, "withdraw", amt, updated.balance);
}

export function deleteTransactionsForUser(userId) {
  // Caller must remove the user's accounts first or pass account ids.
  const accountIds = storage
    .get("accounts", [])
    .filter((a) => a.userId === userId)
    .map((a) => a.id);
  saveTransactions(
    listTransactions().filter((t) => !accountIds.includes(t.accountId))
  );
}

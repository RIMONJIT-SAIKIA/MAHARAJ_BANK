// Atomic-ish transfer simulation.
// We snapshot state and only commit if every step passes; otherwise rollback.
import { storage, uid } from "./storage";
import {
  getAccountById,
  getAccountByNumber,
  listAccounts,
} from "./accountsService";

export function transfer({ fromAccountId, toAccountNumber, amount }) {
  const amt = Number(amount);
  if (!(amt > 0)) throw new Error("Amount must be greater than zero.");

  const accountsSnapshot = JSON.parse(JSON.stringify(listAccounts()));
  const txsSnapshot = JSON.parse(
    JSON.stringify(storage.get("transactions", []))
  );
  const transfersSnapshot = JSON.parse(
    JSON.stringify(storage.get("transfers", []))
  );

  try {
    const from = getAccountById(fromAccountId);
    if (!from) throw new Error("Source account not found.");
    if (from.status === "blocked") throw new Error("Source account is blocked.");

    const to = getAccountByNumber(toAccountNumber);
    if (!to) throw new Error("Recipient account does not exist.");
    if (to.status === "blocked")
      throw new Error("Recipient account is blocked.");
    if (to.id === from.id)
      throw new Error("You cannot transfer to the same account.");
    if (from.balance < amt) throw new Error("Insufficient balance.");

    // Commit
    const accounts = listAccounts().map((a) => {
      if (a.id === from.id) return { ...a, balance: a.balance - amt };
      if (a.id === to.id) return { ...a, balance: a.balance + amt };
      return a;
    });
    storage.set("accounts", accounts);

    const newFromBal = from.balance - amt;
    const newToBal = to.balance + amt;
    const txs = storage.get("transactions", []);
    const transferId = uid();
    txs.push({
      id: uid(),
      accountId: from.id,
      type: "withdraw",
      amount: amt,
      balanceAfter: newFromBal,
      transferId,
      counterpartyAccount: to.accountNumber,
      createdAt: new Date().toISOString(),
    });
    txs.push({
      id: uid(),
      accountId: to.id,
      type: "deposit",
      amount: amt,
      balanceAfter: newToBal,
      transferId,
      counterpartyAccount: from.accountNumber,
      createdAt: new Date().toISOString(),
    });
    storage.set("transactions", txs);

    const transfers = storage.get("transfers", []);
    transfers.push({
      id: transferId,
      fromAccount: from.id,
      toAccount: to.id,
      amount: amt,
      createdAt: new Date().toISOString(),
    });
    storage.set("transfers", transfers);

    return { transferId, fromBalance: newFromBal, toBalance: newToBal };
  } catch (err) {
    // Rollback
    storage.set("accounts", accountsSnapshot);
    storage.set("transactions", txsSnapshot);
    storage.set("transfers", transfersSnapshot);
    throw err;
  }
}

export function listTransfers() {
  return storage.get("transfers", []);
}

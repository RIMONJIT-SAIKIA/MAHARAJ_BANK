import { storage, uid }
from "./storage";

import {
  getAccountById,
  updateAccount,
} from "./accountsService";

// -----------------------------
// LIST ALL TRANSACTIONS
// -----------------------------

export async function
listTransactions() {

  return await storage.get(
    "transactions"
  );
}

// -----------------------------
// GET ACCOUNT TRANSACTIONS
// -----------------------------

export async function
getAccountTransactions(
  accountId
) {

  const txs =
    await listTransactions();

  return txs
    .filter(
      (t) =>
        t.accountId ===
        accountId
    )
    .sort(
      (a, b) =>
        new Date(
          b.createdAt
        ) -
        new Date(
          a.createdAt
        )
    );
}

// -----------------------------
// RECORD TRANSACTION
// -----------------------------

async function recordTx(
  accountId,
  type,
  amount,
  balanceAfter,
  meta = {}
) {
  const tx = {
    id: uid(),
    accountId,
    type,
    amount:
      Number(amount),
    balanceAfter,
    createdAt:
      new Date()
        .toISOString(),
    ...meta,
  };

  await storage.set(
    "transactions",
    tx
  );

  return tx;
}

// -----------------------------
// DEPOSIT
// -----------------------------

export async function
deposit({
  accountId,
  amount,
}) {

  const amt =
    Number(amount);

  if (!(amt > 0)) {
    throw new Error(
      "Amount must be greater than zero."
    );
  }

  const acc =
    await getAccountById(
      accountId
    );

  if (!acc) {
    throw new Error(
      "Account not found."
    );
  }

  if (
    acc.status ===
    "blocked"
  ) {
    throw new Error(
      "Account is blocked."
    );
  }

  const updated =
    await updateAccount(
      accountId,
      {
        balance:
          Number(
            acc.balance
          ) + amt,
      }
    );

  return await recordTx(
    accountId,
    "deposit",
    amt,
    Number(
      acc.balance
    ) + amt
  );
}

// -----------------------------
// WITHDRAW
// -----------------------------

export async function
withdraw({
  accountId,
  amount,
}) {

  const amt =
    Number(amount);

  if (!(amt > 0)) {
    throw new Error(
      "Amount must be greater than zero."
    );
  }

  const acc =
    await getAccountById(
      accountId
    );

  if (!acc) {
    throw new Error(
      "Account not found."
    );
  }

  if (
    acc.status ===
    "blocked"
  ) {
    throw new Error(
      "Account is blocked."
    );
  }

  if (
    Number(acc.balance)
    < amt
  ) {
    throw new Error(
      "Insufficient balance."
    );
  }

  const updated =
    await updateAccount(
      accountId,
      {
        balance:
          Number(
            acc.balance
          ) - amt,
      }
    );

  return await recordTx(
    accountId,
    "withdraw",
    amt,
    Number(
      acc.balance
    ) - amt
  );
}

// -----------------------------
// DELETE USER TRANSACTIONS
// -----------------------------

export async function
deleteTransactionsForUser(
  userId
) {

  const accounts =
    await storage.get(
      "accounts"
    );

  const accountIds =
    accounts
      .filter(
        (a) =>
          a.userId ===
          userId
      )
      .map(
        (a) => a.id
      );

  const txs =
    await storage.get(
      "transactions"
    );

  for (const tx of txs) {

    if (
      accountIds.includes(
        tx.accountId
      )
    ) {

      await storage.remove(
        "transactions",
        "id",
        tx.id
      );
    }
  }
}
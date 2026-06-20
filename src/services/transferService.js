import {
  storage,
  uid,
} from "./storage";

import {
  getAccountById,
  getAccountByNumber,
  updateAccount,
} from "./accountsService";

// -----------------------------
// TRANSFER MONEY
// -----------------------------

export async function transfer({
  fromAccountId,
  toAccountNumber,
  amount,
}) {
  const amt =
    Number(amount);
  if (!(amt > 0)) {
    throw new Error(
      "Amount must be greater than zero."
    );
  }

  // -----------------------------
  // GET SOURCE ACCOUNT
  // -----------------------------

  const from =
    await getAccountById(
      fromAccountId
    );

  if (!from) {

    throw new Error(
      "Source account not found."
    );
  }

  if (
    from.status ===
    "blocked"
  ) {

    throw new Error(
      "Source account is blocked."
    );
  }

  // -----------------------------
  // GET RECEIVER ACCOUNT
  // -----------------------------

  const to =
    await getAccountByNumber(
      toAccountNumber
    );

  if (!to) {

    throw new Error(
      "Recipient account does not exist."
    );
  }

  if (
    to.status ===
    "blocked"
  ) {

    throw new Error(
      "Recipient account is blocked."
    );
  }

  if (
    to.id === from.id
  ) {

    throw new Error(
      "You cannot transfer to the same account."
    );
  }

  if (
    Number(from.balance)
    < amt
  ) {

    throw new Error(
      "Insufficient balance."
    );
  }

  // -----------------------------
  // UPDATE BALANCES
  // -----------------------------

  const newFromBal =
    Number(from.balance)
    - amt;

  const newToBal =
    Number(to.balance)
    + amt;

  await updateAccount(
    from.id,
    {
      balance:
        newFromBal,
    }
  );

  await updateAccount(
    to.id,
    {
      balance:
        newToBal,
    }
  );

  // -----------------------------
  // CREATE TRANSFER ID
  // -----------------------------

  const transferId =
    uid();

  // -----------------------------
  // RECORD TRANSACTIONS
  // -----------------------------

  await storage.set(
    "transactions",
    {
      id: uid(),
      accountId:
        from.id,
      type:
        "withdraw",
      amount: amt,
      balanceAfter:
        newFromBal,
      transferId,
      counterpartyAccount:
        to.accountNumber,
      createdAt:
        new Date()
          .toISOString(),
    }
  );

  await storage.set(
    "transactions",
    {
      id: uid(),
      accountId:
        to.id,
      type:
        "deposit",
      amount: amt,
      balanceAfter:
        newToBal,
      transferId,
      counterpartyAccount:
        from.accountNumber,
      createdAt:
        new Date()
          .toISOString(),
    }
  );

  // -----------------------------
  // SAVE TRANSFER
  // -----------------------------

  await storage.set(
    "transfers",
    {
      id:
        transferId,
      fromAccount:
        from.id,
      toAccount:
        to.id,
      amount:
        amt,
      createdAt:
        new Date()
          .toISOString(),
    }
  );

  return {

    transferId,

    fromBalance:
      newFromBal,

    toBalance:
      newToBal,

  };
}

// -----------------------------
// LIST TRANSFERS
// -----------------------------

export async function
listTransfers() {

  return await storage.get(
    "transfers"
  );
}
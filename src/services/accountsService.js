import { supabase } from "../supabaseClient";
import { uid, accountNumber } from "./storage";

// -----------------------------
// GET ALL ACCOUNTS
// -----------------------------

export async function listAccounts() {
  const { data, error } = await supabase
    .from("accounts")
    .select("*");

  if (error) {
    console.error(error);
    return [];
  }

  return data;
}

// -----------------------------
// GET USER ACCOUNTS
// -----------------------------

export async function getUserAccounts(userId) {
  const { data, error } = await supabase
    .from("accounts")
    .select("*")
    .eq("userId", userId);

  if (error) {
    console.error(error);
    return [];
  }

  return data;
}

// -----------------------------
// GET ACCOUNT BY ID
// -----------------------------

export async function getAccountById(id) {
  const { data, error } = await supabase
    .from("accounts")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    console.error(error);
    return null;
  }

  return data;
}

// -----------------------------
// GET ACCOUNT BY NUMBER
// -----------------------------

export async function getAccountByNumber(number) {
  const { data, error } = await supabase
    .from("accounts")
    .select("*")
    .eq(
      "accountNumber",
      String(number)
    )
    .single();

  if (error) {
    console.error(error);
    return null;
  }

  return data;
}

// -----------------------------
// OPEN ACCOUNT
// -----------------------------

export async function openAccount({
  userId,
  accountType,
}) {

  if (
    !["savings", "current"]
      .includes(accountType)
  ) {
    throw new Error(
      "Invalid account type."
    );
  }

  const acc = {
    id: uid(),
    userId,
    accountNumber:
      accountNumber(),
    accountType,
    balance: 0,
    status: "active",
    createdAt:
      new Date().toISOString(),
  };

  const { data, error } =
    await supabase
      .from("accounts")
      .insert([acc]);

  if (error) {
    console.error(error);
    throw error;
  }

  return acc;
}

// -----------------------------
// UPDATE ACCOUNT
// -----------------------------

export async function updateAccount(
  id,
  patch
) {

  const { data, error } =
    await supabase
      .from("accounts")
      .update(patch)
      .eq("id", id);

  if (error) {
    console.error(error);
    throw error;
  }

  return data;
}

// -----------------------------
// DELETE USER ACCOUNTS
// -----------------------------

export async function deleteAccountsForUser(
  userId
) {

  const { error } =
    await supabase
      .from("accounts")
      .delete()
      .eq("userId", userId);

  if (error) {
    console.error(error);
    throw error;
  }
}
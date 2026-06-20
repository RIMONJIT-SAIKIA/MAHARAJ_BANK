import { supabase } from "../supabaseClient";
import { deleteAccountsForUser }
from "./accountsService";

import { deleteTransactionsForUser }
from "./transactionsService";

// -----------------------------
// BLOCK / ACTIVATE USER
// -----------------------------

export async function setUserStatus(
  userId,
  status
) {

  // Get user first
  const { data: user, error } =
    await supabase
      .from("users")
      .select("*")
      .eq("id", userId)
      .single();

  if (error || !user) {
    throw new Error("User not found.");
  }
  if (user.role === "admin") {
    throw new Error(
      "Admins cannot be blocked or deleted."
    );
  }

  // Update status
  const { error: updateError } =
    await supabase
      .from("users")
      .update({ status })
      .eq("id", userId);

  if (updateError) {
    console.error(updateError);
    throw updateError;
  }
}

// -----------------------------
// DELETE USER
// -----------------------------

export async function deleteUser(
  userId
) {

  // Get user
  const { data: user, error } =
    await supabase
      .from("users")
      .select("*")
      .eq("id", userId)
      .single();
  if (error || !user) {
    throw new Error("User not found.");
  }
  if (user.role === "admin") {
    throw new Error(
      "Admins cannot be deleted."
    );
  }

  // Delete related data
  await deleteTransactionsForUser(
    userId
  );

  await deleteAccountsForUser(
    userId
  );

  // Delete user
  const { error: deleteError } =
    await supabase
      .from("users")
      .delete()
      .eq("id", userId);

  if (deleteError) {
    console.error(deleteError);
    throw deleteError;
  }
}
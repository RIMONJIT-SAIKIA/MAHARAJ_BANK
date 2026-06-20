import { supabase }
from "../supabaseClient";

import {
  uid,
  accountNumber,
} from "./storage";

// -----------------------------
// SEED DEMO DATA
// -----------------------------

export async function seedIfNeeded() {

  // Check if users exist
  const { data: existingUsers }
    = await supabase
      .from("users")
      .select("*");

  if (
    existingUsers &&
    existingUsers.length > 0
  ) {
    return;
  }

  // -----------------------------
  // DEMO USERS
  // -----------------------------

  const users = [
    {
      name: "System Admin",
      email: "admin@bank.local",
      password: "admin123",
      role: "admin",
    },
    {
      name: "MS DHONI",
      email: "thala07@gmail.com",
      password: "Thala07",
      role: "customer",
    },
    {
      name: "Virat Kohli",
      email: "vk18@gmail.com",
      password: "VK18",
      role: "customer",
    },
    {
      name: "SRK",
      email: "badshah@gmail.com",
      password: "badshah",
      role: "customer",
    },
  ];

  // -----------------------------
  // CREATE AUTH USERS
  // -----------------------------

  for (const u of users) {

    const {
      data: authData,
      error: authError,
    } =
      await supabase.auth
        .signUp({
          email: u.email,
          password: u.password,
        });

    if (authError) {
      console.error(authError);
      continue;
    }

    const user =
      authData.user;

    // Save extra data
    await supabase
      .from("users")
      .insert([
        {
          id: user.id,
          name: u.name,
          email: u.email,
          role: u.role,
          status: "active",
          createdAt:
            new Date()
              .toISOString(),
        },
      ]);

    // Create account
    await supabase
      .from("accounts")
      .insert([
        {
          id: uid(),
          userId: user.id,
          accountNumber:
            accountNumber(),
          accountType:
            "savings",
          balance:
            Math.floor(
              Math.random()
                * 1000000
            ),
          status: "active",
          createdAt:
            new Date()
              .toISOString(),
        },
      ]);
  }

  console.log(
    "Demo data seeded successfully"
  );
}
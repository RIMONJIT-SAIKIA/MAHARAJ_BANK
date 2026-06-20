import { supabase } from "../supabaseClient";

// -----------------------------
// LIST USERS
// -----------------------------

export async function listUsers() {

  const { data, error } =
    await supabase
      .from("users")
      .select("*");

  if (error) {
    console.error(error);
    return [];
  }

  return data;
}

// -----------------------------
// REGISTER USER
// -----------------------------

export async function register({

  name,
  email,
  password,

}) {

  // Create auth account
  const {data, error,
  } =
    await supabase.auth.signUp({
        email,
        password,
      });

  if (error) {
    throw new Error(
      error.message
    );
  }

  const user =
    data.user;

  // Save extra user info
  const {
    error: dbError,
  } = await supabase
    .from("users")
    .insert([
      {
        id: user.id,
        name:
          name.trim(),

        email:
          email
            .trim()
            .toLowerCase(),

        role:
          "customer",

        status:
          "active",

        createdAt:
          new Date()
            .toISOString(),
      },
    ]);

  if (dbError) {

    console.error(
      dbError
    );

    throw dbError;
  }

  return user;
}

// -----------------------------
// LOGIN USER
// -----------------------------

export async function login({
  email,
  password,
}) {
  const {
    data,
    error,
  } =
    await supabase.auth
      .signInWithPassword({
        email,
        password,
      });

  if (error) {

    throw new Error(
      error.message
    );
  }

  // Check user status
  const {
    data: userData,
    error: userError,
  } = await supabase
    .from("users")
    .select("*")
    .eq(
      "id",
      data.user.id
    )
    .single();

  if (userError) {

    console.error(
      userError
    );

    throw userError;
  }

  if (
    userData.status ===
    "blocked"
  ) {

    throw new Error(
      "This account has been blocked."
    );
  }

  return userData;
}

// -----------------------------
// LOGOUT USER
// -----------------------------

export async function logout() {

  const { error } =
    await supabase.auth
      .signOut();

  if (error) {

    console.error(
      error
    );

    throw error;
  }
}

// -----------------------------
// CURRENT USER
// -----------------------------

export async function currentUser() {

  const {
    data: { user },
    error,
  } =
    await supabase.auth
      .getUser();

  if (error) {

    console.error(
      error
    );

    return null;
  }

  if (!user) {
    return null;
  }

  // Get full user data
  const {
    data: userData,
    error: userError,
  } = await supabase
    .from("users")
    .select("*")
    .eq("id", user.id)
    .single();

  if (userError) {

    console.error(
      userError
    );

    return null;
  }

  return userData;
}
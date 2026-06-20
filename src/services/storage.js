import { supabase } from "../supabaseClient";

// -----------------------------
// GENERIC STORAGE WRAPPER
// -----------------------------

export const storage = {

  // GET DATA
  get: async (table) => {

    const { data, error } =
      await supabase
        .from(table)
        .select("*");

    if (error) {
      console.error(
        "GET ERROR:",
        error.message
      );
      return [];
    }

    return data || [];
  },

  // INSERT DATA
  set: async (
    table,
    values
  ) => {

    const payload =
      Array.isArray(values)
        ? values
        : [values];

    const { data, error } =
      await supabase
        .from(table)
        .insert(payload);

    if (error) {
      console.error(
        "INSERT ERROR:",
        error.message
      );
      return null;
    }

    return data;
  },

  // UPDATE DATA
  update: async (
    table,
    id,
    patch
  ) => {

    const { data, error } =
      await supabase
        .from(table)
        .update(patch)
        .eq("id", id);

    if (error) {
      console.error(
        "UPDATE ERROR:",
        error.message
      );
      return null;
    }

    return data;
  },

  // DELETE DATA
  remove: async (
    table,
    column,
    value
  ) => {

    const { error } =
      await supabase
        .from(table)
        .delete()
        .eq(column, value);

    if (error) {
      console.error(
        "DELETE ERROR:",
        error.message
      );
    }
  },
};

// -----------------------------
// HELPERS
// -----------------------------

export const uid = () =>
  Date.now().toString(36) +
  Math.random()
    .toString(36)
    .slice(2, 8);

// -----------------------------
// ACCOUNT NUMBER GENERATOR
// -----------------------------

export const accountNumber =
  () =>
    "NB" +
    Math.floor(
      1000000000 +
      Math.random() *
      9000000000
    );
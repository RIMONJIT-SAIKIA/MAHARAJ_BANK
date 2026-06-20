import {

  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,

} from "react";

import * as auth
from "@/services/authService";

import {
  seedIfNeeded,
} from "@/services/seed";

const AuthContext =
  createContext(null);

// --------------------------------------------------
// AUTH PROVIDER
// --------------------------------------------------

export function AuthProvider({
  children,
}) {

  const [user, setUser] =
    useState(null);

  const [ready, setReady] =
    useState(false);

  // -----------------------------
  // INITIAL LOAD
  // -----------------------------

  useEffect(() => {

    const init =
      async () => {

        try {

          // Seed demo data
          await seedIfNeeded();

          // Get current user
          const current =
            await auth.currentUser();

          setUser(current);

        } catch (err) {

          console.error(err);

        } finally {

          setReady(true);
        }
      };

    init();

  }, []);

  // -----------------------------
  // REFRESH USER
  // -----------------------------

  const refresh =
    useCallback(
      async () => {

        const current =
          await auth.currentUser();

        setUser(current);
      },
      []
    );

  // -----------------------------
  // LOGIN
  // -----------------------------

  const login =
    useCallback(
      async (data) => {

        const u =
          await auth.login(
            data
          );

        setUser(u);

        return u;
      },
      []
    );

  // -----------------------------
  // REGISTER
  // -----------------------------

  const register =
    useCallback(
      async (data) => {

        const u =
          await auth.register(
            data
          );

        setUser(u);

        return u;
      },
      []
    );

  // -----------------------------
  // LOGOUT
  // -----------------------------

  const logout =
    useCallback(
      async () => {

        await auth.logout();

        setUser(null);
      },
      []
    );

  // -----------------------------
  // PROVIDER
  // -----------------------------

  return (

    <AuthContext.Provider

      value={{

        user,

        ready,

        login,

        register,

        logout,

        refresh,

      }}

    >

      {children}

    </AuthContext.Provider>
  );
}

// --------------------------------------------------
// USE AUTH HOOK
// --------------------------------------------------

export const useAuth = () => {

  const ctx =
    useContext(
      AuthContext
    );

  if (!ctx) {

    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return ctx;
};
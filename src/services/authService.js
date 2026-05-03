// Mock auth: bcrypt-hashed passwords stored in localStorage.
// NOTE: This is for educational/demo purposes only — there is no real backend.
import bcrypt from "bcryptjs";
import { storage, uid } from "./storage";

const SESSION_KEY = "session";

export function listUsers() {
  return storage.get("users", []);
}
function saveUsers(users) {
  storage.set("users", users);
}

export function register({ name, email, password }) {
  const users = listUsers();
  if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    throw new Error("An account with that email already exists.");
  }
  const user = {
    id: uid(),
    name: name.trim(),
    email: email.trim().toLowerCase(),
    passwordHash: bcrypt.hashSync(password, 8),
    role: "customer",
    status: "active",
    createdAt: new Date().toISOString(),
  };
  users.push(user);
  saveUsers(users);
  setSession(user.id);
  return user;
}

export function login({ email, password }) {
  const users = listUsers();
  const user = users.find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase()
  );
  if (!user) throw new Error("Invalid email or password.");
  if (user.status === "blocked")
    throw new Error("This account has been blocked. Contact an administrator.");
  if (!bcrypt.compareSync(password, user.passwordHash))
    throw new Error("Invalid email or password.");
  setSession(user.id);
  return user;
}

export function logout() {
  storage.remove(SESSION_KEY);
}

export function setSession(userId) {
  storage.set(SESSION_KEY, { userId, at: Date.now() });
}

export function currentUser() {
  const session = storage.get(SESSION_KEY);
  if (!session) return null;
  const user = listUsers().find((u) => u.id === session.userId);
  return user || null;
}

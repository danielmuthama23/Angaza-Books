import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { nanoid } from "nanoid";
import { db } from "../config/db.js";

function sign(user) {
  return jwt.sign(
    { sub: user.id, name: user.name, email: user.email, role: user.role },
    process.env.JWT_SECRET || "dev-secret",
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

function publicUser(u) {
  return { id: u.id, name: u.name, email: u.email, role: u.role };
}

export async function signup(req, res) {
  const { name, email, password, role } = req.body;
  if (!email || !password) return res.status(400).json({ error: "Email and password are required" });
  if (!["customer", "team"].includes(role)) return res.status(400).json({ error: "role must be 'customer' or 'team'" });

  await db.read();
  if (db.data.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    return res.status(409).json({ error: "An account with that email already exists" });
  }

  const user = {
    id: "u_" + nanoid(10),
    name: name || (role === "team" ? "Shop team" : "Reader"),
    email,
    passwordHash: bcrypt.hashSync(password, 8),
    role,
    createdAt: new Date().toISOString(),
  };
  db.data.users.push(user);
  await db.write();

  res.status(201).json({ token: sign(user), user: publicUser(user) });
}

export async function login(req, res) {
  const { email, password } = req.body;
  await db.read();
  const user = db.data.users.find((u) => u.email.toLowerCase() === (email || "").toLowerCase());
  if (!user || !bcrypt.compareSync(password || "", user.passwordHash)) {
    return res.status(401).json({ error: "Invalid email or password" });
  }
  res.json({ token: sign(user), user: publicUser(user) });
}

/** "Continue with Google/Apple" — demo-mode social auth that provisions a session without a real OAuth round trip. */
export async function socialLogin(req, res) {
  const { provider, role } = req.body;
  await db.read();
  const email = `${provider || "guest"}.demo@angaza.shop`;
  let user = db.data.users.find((u) => u.email === email);
  if (!user) {
    user = { id: "u_" + nanoid(10), name: "Reader", email, passwordHash: bcrypt.hashSync(nanoid(16), 8), role: role || "customer", createdAt: new Date().toISOString() };
    db.data.users.push(user);
    await db.write();
  }
  res.json({ token: sign(user), user: publicUser(user) });
}

export async function me(req, res) {
  res.json({ user: req.user });
}

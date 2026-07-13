import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { createApp } from "../src/app.js";
import { initDb } from "../src/config/db.js";

test("signup then login returns a working JWT", async () => {
  await initDb();
  const app = createApp();
  const email = `test.${Date.now()}@angaza.shop`;

  const signup = await request(app)
    .post("/api/auth/signup")
    .send({ name: "Test Reader", email, password: "s3cret!", role: "customer" });
  assert.equal(signup.status, 201);
  assert.ok(signup.body.token);

  const login = await request(app)
    .post("/api/auth/login")
    .send({ email, password: "s3cret!" });
  assert.equal(login.status, 200);
  assert.equal(login.body.user.email, email);

  const me = await request(app)
    .get("/api/auth/me")
    .set("Authorization", `Bearer ${login.body.token}`);
  assert.equal(me.status, 200);
  assert.equal(me.body.user.role, "customer");
});

test("checkout requires authentication", async () => {
  const app = createApp();
  const res = await request(app).post("/api/orders/checkout").send({ items: [] });
  assert.equal(res.status, 401);
});

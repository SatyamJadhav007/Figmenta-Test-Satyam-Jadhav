import { describe, it, expect, beforeAll, afterEach, afterAll } from "vitest";
import request from "supertest";
import { connect, clearDB, disconnect } from "./db.js";
import { createApp } from "./app.js";

// Must set JWT_SECRET_KEY before importing the app
process.env.JWT_SECRET_KEY = "test-secret-key-for-unit-tests";

const app = createApp();

describe("POST /api/auth/signup", () => {
  beforeAll(async () => {
    await connect();
  });

  afterEach(async () => {
    await clearDB();
  });

  afterAll(async () => {
    await disconnect();
  });

  it("should create a new user and return 201 with user data", async () => {
    const res = await request(app).post("/api/auth/signup").send({
      fullName: "Test User",
      email: "test@example.com",
      password: "password123",
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.user).toBeDefined();
    expect(res.body.user.email).toBe("test@example.com");
    expect(res.body.user.fullName).toBe("Test User");
    // Password should NOT be in the response
    expect(res.body.user.password).toBeUndefined();
  });

  it("should set a jwt cookie on successful signup", async () => {
    const res = await request(app).post("/api/auth/signup").send({
      fullName: "Cookie User",
      email: "cookie@example.com",
      password: "password123",
    });

    expect(res.status).toBe(201);
    const cookies = res.headers["set-cookie"];
    expect(cookies).toBeDefined();
    const jwtCookie = cookies.find((c) => c.startsWith("jwt="));
    expect(jwtCookie).toBeDefined();
  });

  it("should return 400 if email already exists", async () => {
    await request(app).post("/api/auth/signup").send({
      fullName: "First User",
      email: "duplicate@example.com",
      password: "password123",
    });

    const res = await request(app).post("/api/auth/signup").send({
      fullName: "Second User",
      email: "duplicate@example.com",
      password: "password456",
    });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/email already exists/i);
  });

  it("should return 400 if required fields are missing", async () => {
    const res = await request(app).post("/api/auth/signup").send({
      email: "missing@example.com",
    });

    expect(res.status).toBe(400);
    expect(res.body.message).toBeDefined();
  });

  it("should return 400 if password is too short", async () => {
    const res = await request(app).post("/api/auth/signup").send({
      fullName: "Short Pass",
      email: "short@example.com",
      password: "12345",
    });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/at least 6 characters/i);
  });

  it("should seed 5 bookmarks for the new user", async () => {
    const res = await request(app).post("/api/auth/signup").send({
      fullName: "Seed User",
      email: "seed@example.com",
      password: "password123",
    });

    expect(res.status).toBe(201);

    // Fetch bookmarks with the cookie from signup
    const cookies = res.headers["set-cookie"];
    const bookmarkRes = await request(app)
      .get("/api/bookmarks")
      .set("Cookie", cookies);

    expect(bookmarkRes.status).toBe(200);
    expect(bookmarkRes.body.data).toHaveLength(5);
  });
});

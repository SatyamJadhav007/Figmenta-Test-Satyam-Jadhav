import { describe, it, expect, beforeAll, beforeEach, afterAll } from "vitest";
import request from "supertest";
import { connect, clearDB, disconnect } from "./db.js";
import { createApp } from "./app.js";

process.env.JWT_SECRET_KEY = "test-secret-key-for-unit-tests";

const app = createApp();

/** Helper: signup + get a valid cookie for authenticated requests */
async function signupAndGetCookie(overrides = {}) {
  const res = await request(app)
    .post("/api/auth/signup")
    .send({
      fullName: "Bookmark User",
      email: overrides.email || "bookmarkuser@example.com",
      password: "password123",
    });
  return res.headers["set-cookie"];
}

describe("GET /api/bookmarks", () => {
  let cookie;

  beforeAll(async () => {
    await connect();
  });

  beforeEach(async () => {
    await clearDB();
    cookie = await signupAndGetCookie();
  });

  afterAll(async () => {
    await disconnect();
  });

  it("should return 200 with paginated bookmark list", async () => {
    const res = await request(app)
      .get("/api/bookmarks")
      .set("Cookie", cookie);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    // 5 seed bookmarks from signup
    expect(res.body.data.length).toBe(5);
    expect(res.body.totalCount).toBe(5);
    expect(res.body.page).toBe(1);
    expect(res.body.hasMore).toBe(false);
  });

  it("should respect the limit parameter", async () => {
    const res = await request(app)
      .get("/api/bookmarks?limit=2&page=1")
      .set("Cookie", cookie);

    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(2);
    expect(res.body.totalCount).toBe(5);
    expect(res.body.hasMore).toBe(true);
    expect(res.body.totalPages).toBe(3);
  });

  it("should return the second page correctly", async () => {
    const res = await request(app)
      .get("/api/bookmarks?limit=3&page=2")
      .set("Cookie", cookie);

    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(2); // 5 total, page 2 with limit 3 = 2 remaining
    expect(res.body.page).toBe(2);
    expect(res.body.hasMore).toBe(false);
  });

  it("should filter bookmarks by tag", async () => {
    const res = await request(app)
      .get("/api/bookmarks?tag=react")
      .set("Cookie", cookie);

    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    // Every returned bookmark should have the "react" tag
    res.body.data.forEach((b) => {
      expect(b.tags).toContain("react");
    });
  });

  it("should return 401 without authentication", async () => {
    const res = await request(app).get("/api/bookmarks");

    expect(res.status).toBe(401);
    expect(res.body.message).toMatch(/unauthorized/i);
  });

  it("should not return other users' bookmarks", async () => {
    // Create a second user
    const cookie2 = await signupAndGetCookie({ email: "other@example.com" });

    // Create a bookmark as user 2
    await request(app)
      .post("/api/bookmarks")
      .set("Cookie", cookie2)
      .send({
        url: "https://private-site.com",
        title: "Private Bookmark",
      });

    // User 1 should NOT see user 2's bookmark
    const res = await request(app)
      .get("/api/bookmarks")
      .set("Cookie", cookie);

    expect(res.status).toBe(200);
    const urls = res.body.data.map((b) => b.url);
    expect(urls).not.toContain("https://private-site.com");
  });
});

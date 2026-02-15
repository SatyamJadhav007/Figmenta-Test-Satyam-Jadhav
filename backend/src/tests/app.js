import express from "express";
import cookieParser from "cookie-parser";

import authRoutes from "../routes/auth.route.js";
import bookmarkRoutes from "../routes/bookmark.route.js";

/**
 * Creates an Express app instance for testing (no http.createServer, no listen).
 */
export function createApp() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());

  app.use("/api/auth", authRoutes);
  app.use("/api/bookmarks", bookmarkRoutes);

  return app;
}

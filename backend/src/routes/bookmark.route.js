import express from "express";
import {
  getBookmarks,
  createBookmark,
  updateBookmark,
  deleteBookmark,
} from "../controllers/bookmark.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", protectRoute, getBookmarks);
router.post("/", protectRoute, createBookmark);
router.put("/:id", protectRoute, updateBookmark);
router.delete("/:id", protectRoute, deleteBookmark);

export default router;

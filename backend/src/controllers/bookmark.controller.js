import { z } from "zod/v4";
import Bookmark from "../models/bookmark.model.js";

// --- Zod Schemas ---

const createBookmarkSchema = z.object({
  url: z.url("Must be a valid URL"),
  title: z.string().min(1, "Title is required").max(200, "Title must be at most 200 characters"),
  description: z.string().max(500, "Description must be at most 500 characters").optional(),
  tags: z
    .array(z.string().transform((t) => t.toLowerCase()))
    .max(5, "A bookmark can have at most 5 tags")
    .optional(),
});

const updateBookmarkSchema = createBookmarkSchema.partial();

// --- Controllers ---

export const getBookmarks = async (req, res) => {
  try {
    const { tag, page = 1, limit = 10 } = req.query;
    const filter = { userId: req.user._id };
    if (tag) filter.tags = tag.toLowerCase();

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [bookmarks, totalCount] = await Promise.all([
      Bookmark.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      Bookmark.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalCount / limitNum);

    res.status(200).json({
      success: true,
      data: bookmarks,
      page: pageNum,
      totalPages,
      totalCount,
      hasMore: pageNum < totalPages,
    });
  } catch (error) {
    console.error("Error in getBookmarks:", error.message);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const createBookmark = async (req, res) => {
  try {
    const result = createBookmarkSchema.safeParse(req.body);
    if (!result.success) {
      const errors = result.error.issues.map((i) => i.message).join(", ");
      return res.status(400).json({ success: false, message: errors });
    }

    // Check for duplicate URL for this user
    const existingBookmark = await Bookmark.findOne({
      userId: req.user._id,
      url: result.data.url,
    });
    if (existingBookmark) {
      return res.status(400).json({ success: false, message: "You already have a bookmark with this URL" });
    }

    const bookmark = await Bookmark.create({
      ...result.data,
      userId: req.user._id,
    });
    res.status(201).json({ success: true, data: bookmark });
  } catch (error) {
    console.error("Error in createBookmark:", error.message);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const updateBookmark = async (req, res) => {
  try {
    const { id } = req.params;

    const result = updateBookmarkSchema.safeParse(req.body);
    if (!result.success) {
      const errors = result.error.issues.map((i) => i.message).join(", ");
      return res.status(400).json({ success: false, message: errors });
    }

    // Reject empty update body
    if (Object.keys(result.data).length === 0) {
      return res.status(400).json({ success: false, message: "No fields to update" });
    }

    // Only update if the bookmark belongs to the authenticated user
    const bookmark = await Bookmark.findOneAndUpdate(
      { _id: id, userId: req.user._id },
      result.data,
      { new: true, runValidators: true }
    );

    if (!bookmark) {
      return res.status(404).json({ success: false, message: "Bookmark not found" });
    }

    res.status(200).json({ success: true, data: bookmark });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({ success: false, message: "Bookmark not found" });
    }
    console.error("Error in updateBookmark:", error.message);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const deleteBookmark = async (req, res) => {
  try {
    const { id } = req.params;

    // Only delete if the bookmark belongs to the authenticated user
    const bookmark = await Bookmark.findOneAndDelete({ _id: id, userId: req.user._id });

    if (!bookmark) {
      return res.status(404).json({ success: false, message: "Bookmark not found" });
    }

    res.status(200).json({ success: true, message: "Bookmark deleted successfully" });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(404).json({ success: false, message: "Bookmark not found" });
    }
    console.error("Error in deleteBookmark:", error.message);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

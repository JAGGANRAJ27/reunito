
import express from "express";

import {
  createItem,
  getItems,
  getItemById,
  getMyItems,
  updateItem,
  deleteItem,
} from "../controllers/itemController.js";

import { protect } from "../middleware/authMiddleware.js";
import { findMatches } from "../controllers/matchController.js";

const router = express.Router();

// Public routes
router.get("/", getItems);
router.get("/:id", getItemById);

// Protected routes
router.post("/", protect, createItem);
router.get("/my-reports", protect, getMyItems);
router.get("/:id/matches", protect, findMatches);
router.put("/:id", protect, updateItem);
router.delete("/:id", protect, deleteItem);

export default router;

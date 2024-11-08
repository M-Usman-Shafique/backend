// src/routes/category.js
import { Router } from "express";
import {
  getCategories,
  getCategoryById,
  searchByCategory,
} from "../controllers/category.js";

const router = Router();

router.get("/", getCategories);
router.get("/search", searchByCategory); // http://localhost:3000/api/category/search?categoryId=<categoryId>
router.get("/:id", getCategoryById);

export default router;

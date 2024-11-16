// src/routes/category.js
import { Router } from "express";
import {
  adminCategories,
  adminCategorySearch,
  getCategoryById,
  publicCategories,
  publicCategorySearch,
} from "../controllers/category.js";

const router = Router();

router.get("/", adminCategories);
router.get("/public", publicCategories);
router.get("/admin-search", adminCategorySearch); // http://localhost:8000/api/category/search?categoryId=<categoryId>
router.get("/public-search", publicCategorySearch);
router.get("/:id", getCategoryById);

export default router;

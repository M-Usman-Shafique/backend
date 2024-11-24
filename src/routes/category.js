// src/routes/category.js
import { Router } from "express";
import {
  adminCategories,
  adminCategoryFilter,
  // getCategoryById,
  publicCategories,
  publicCategoryFilter,
} from "../controllers/category.js";
import { isAdmin, isNotAdmin } from "../middlewares/auth.js";

const router = Router();

router.get("/", isAdmin, adminCategories);
router.get("/public", isNotAdmin, publicCategories);
router.get("/admin-search", isAdmin, adminCategoryFilter); // http://localhost:8000/api/category/search?categoryId=<categoryId>
router.get("/public-search", isNotAdmin, publicCategoryFilter);
// router.get("/:id", getCategoryById);

export default router;

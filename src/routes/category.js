// src/routes/category.js
import { Router } from "express";
import {
  adminCategories,
  adminCategorySearch,
  // getCategoryById,
  publicCategories,
  publicCategorySearch,
} from "../controllers/category.js";
import { isAdmin, isNotAdmin } from "../middlewares/auth.js";

const router = Router();

router.get("/", isAdmin, adminCategories);
  router.get("/public", isNotAdmin, publicCategories);
  router.get("/admin-search", isAdmin, adminCategorySearch); // http://localhost:8000/api/category/search?categoryId=<categoryId>
router.get("/public-search", isNotAdmin, publicCategorySearch);
// router.get("/:id", getCategoryById);

export default router;

// src/routes/products.js
import { Router } from "express";
import {
  getAllProducts,
  getVisibleProducts,
} from "../controllers/products/retrieve.js";
// import { searchByTitle } from "../controllers/products/search.js";
import { getProductById } from "../controllers/products/retrieve.js";
import { addProduct } from "../controllers/products/add.js";
import { updateProduct } from "../controllers/products/update.js";
import { deleteProduct } from "../controllers/products/delete.js";
import { deleteProducts } from "../controllers/products/delete.js";
import { upload } from "../utils/multer.js";
import { isAdmin, isAuthentic, isNotAdmin } from "../middlewares/auth.js";
import { handlePrompt } from "../controllers/products/prompt.js";

const router = Router();

router.get("/all", isAdmin, getAllProducts);
router.get("/visible", isNotAdmin, getVisibleProducts);
router.post("/", upload.array("files"), isAdmin, addProduct);
router.post("/prompt", isAuthentic, handlePrompt);
// router.get("/search", searchByTitle); // http://localhost:3000/api/products/search?title=<product-title>
router.get("/:id", getProductById);
router.put("/:id", upload.array("files"), isAdmin, updateProduct);
router.delete("/:id", isAdmin, deleteProduct);
router.delete("/", isAdmin, deleteProducts);

export default router;

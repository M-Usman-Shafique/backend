// src/routes/products.js
import { Router } from "express";
import {
  addProduct,
  getProducts,
  getProductById,
  deleteProduct,
  deleteProducts,
  searchByTitle,
  updateProduct,
} from "../controllers/products.js";
import { upload } from "../configs/multer.js";

const router = Router();

router.get("/", getProducts);
router.get("/search", searchByTitle); // http://localhost:3000/api/products/search?title=<product-title>
router.get("/:id", getProductById);
router.post("/", upload.array("files"), addProduct);
router.put("/:id", upload.array("files"), updateProduct);
router.delete("/:id", deleteProduct);
router.delete("/", deleteProducts);

export default router;

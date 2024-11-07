// src/routes/products.js
import { Router } from "express";
import {
  addProduct,
  getProducts,
  getProductById,
  deleteProduct,
  deleteProducts,
} from "../controllers/products.js";
import { upload } from "../configs/multer.js";

const router = Router();

router.get("/", getProducts);
router.get("/:id", getProductById);
router.post("/", upload.array("files"), addProduct);
router.delete("/:id", deleteProduct);
router.delete("/", deleteProducts);

export default router;

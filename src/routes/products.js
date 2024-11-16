// src/routes/products.js
import { Router } from "express";
import {
  getProducts,
  getVisibleProducts,
} from "../controllers/products/retrieve.js";
import { searchByTitle } from "../controllers/products/search.js";
import { getProductById } from "../controllers/products/retrieve.js";
import { addProduct } from "../controllers/products/add.js";
import { updateProduct } from "../controllers/products/update.js";
import { deleteProduct } from "../controllers/products/delete.js";
import { deleteProducts } from "../controllers/products/delete.js";
import { checkout } from "../controllers/products/checkout.js";
import { upload } from "../utils/multer.js";
import { isAdmin } from "../middlewares/auth.js";

const router = Router();

router.get("/", getProducts);
router.get("/visibleProducts", getVisibleProducts);
router.get("/search", searchByTitle); // http://localhost:3000/api/products/search?title=<product-title>
router.get("/:id", getProductById);
router.post("/", upload.array("files"), isAdmin, addProduct);
router.put("/:id", upload.array("files"), isAdmin, updateProduct);
router.post("/checkout", checkout);
router.delete("/:id", isAdmin, deleteProduct);
router.delete("/", isAdmin, deleteProducts);

export default router;

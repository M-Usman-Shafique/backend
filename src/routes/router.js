// src/routes/router.js (wrapper for all routes)
import { Router } from "express";
import productsRouter from "./products.js";
import categoryRouter from "./category.js";

const router = Router();

router.use("/products", productsRouter);
router.use("/category", categoryRouter);

export default router;

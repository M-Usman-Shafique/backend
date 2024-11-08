// src/routes/router.js (wrapper for all routes)
import { Router } from "express";
import authRouter from "./auth.js";
import productsRouter from "./products.js";
import categoryRouter from "./category.js";

const router = Router();

router.use("/auth", authRouter);
router.use("/products", productsRouter);
router.use("/category", categoryRouter);

export default router;

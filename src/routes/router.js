// src/routes/router.js (wrapper for all routes)
import { Router } from "express";
import productsRouter from "../routes/products.js";

const router = Router();

router.use("/api/products", productsRouter);

export default router;

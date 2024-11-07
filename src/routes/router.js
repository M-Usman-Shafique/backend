// src/routes/router.js (wrapper for all routes)
import { Router } from "express";
import productsRouter from "./products.js";

const router = Router();

router.use("/products", productsRouter);

export default router;

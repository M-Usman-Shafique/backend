// src/routes/router.js (wrapper for all routes)
import { Router } from "express";
import authRouter from "./auth.js";
import productsRouter from "./products.js";
import categoryRouter from "./category.js";
import orderRouter from "./orders.js";
// import webhookRouter from "./webhook.js";

const router = Router();

router.use("/auth", authRouter);
router.use("/products", productsRouter);
router.use("/category", categoryRouter);
router.use("/orders", orderRouter);
// router.use("/webhook", webhookRouter);

export default router;

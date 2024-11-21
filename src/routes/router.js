// src/routes/router.js (wrapper for all routes)
import { Router } from "express";
import authRouter from "./auth.js";
import usersRouter from "./users.js";
import productsRouter from "./products.js";
import categoryRouter from "./category.js";
import orderRouter from "./orders.js";

const router = Router();

router.use("/auth", authRouter);
router.use("/users", usersRouter);
router.use("/products", productsRouter);
router.use("/category", categoryRouter);
router.use("/orders", orderRouter);

export default router;

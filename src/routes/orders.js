import express from "express";
import { Router } from "express";
import { checkout } from "../controllers/stripe/checkout.js";
import { success } from "../controllers/stripe/success.js";
import { isCustomer } from "../middlewares/auth.js";
import { webhook } from "../controllers/stripe/webhook.js";
import { getAllOrders } from "../controllers/orders.js";

const router = Router();

router.post("/checkout", isCustomer, checkout);
router.post("/webhook", express.raw({ type: "application/json" }), webhook);
router.get("/success", isCustomer, success);
router.get("/:userId", getAllOrders);

export default router;

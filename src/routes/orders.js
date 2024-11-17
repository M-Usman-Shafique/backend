import { Router } from "express";
import { checkout } from "../controllers/stripe/checkout.js";
import { success } from "../controllers/stripe/success.js";

const router = Router();

router.post("/checkout", checkout);
router.get("/success", success);

export default router;

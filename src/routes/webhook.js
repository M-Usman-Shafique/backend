// src/routes/webhooks.js
import express from "express";
import { Router } from "express";
import { webhook } from "../controllers/stripe/webhook.js";

const router = Router();

router.post("/stripe", express.raw({ type: "application/json" }), webhook);

export default router;

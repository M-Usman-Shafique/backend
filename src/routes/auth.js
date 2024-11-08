// src/routes/products.js
import { Router } from "express";
import { body } from "express-validator";
import { register, login, logout } from "../controllers/auth.js";

const router = Router();

router.post(
  "/",
  [
    body("username")
      .isLength({ min: 3 })
      .trim()
      .withMessage("Username must be at least 3 characters long"),
    body("email").isEmail().withMessage("Please provide a valid email"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters long"),
  ],
  register
);
router.post(
  "/login",
  [
    body("email").isEmail().withMessage("Please provide a valid email"),
    body("password").exists().withMessage("Password is required"),
  ],
  login
);
router.post("/logout", logout);

export default router;

// src/routes/auth.js
import { Router } from "express";
import {
  register,
  login,
  logout,
  validateJWT,
} from "../controllers/users/auth.js";
import { isPublic } from "../middlewares/auth.js";

const router = Router();

router.post("/register", isPublic, register);

router.post("/login", isPublic, login);

router.get("/validate", validateJWT);

router.post("/logout", logout);

export default router;

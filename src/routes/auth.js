// src/routes/auth.js
import { Router } from "express";
import { register, login, logout } from "../controllers/auth.js";
import { isAuthentic } from "../middlewares/auth.js";

const router = Router();

router.post("/register", register);

router.post("/login", login);

router.post("/logout", logout);

router.get("/profile", isAuthentic, (req, res) => {
  const user = req.user;

  res.json({
    message: "User profile data",
    user: {
      email: user.email,
      role: user.role,
      userId: user.userId,
    },
  });
});

export default router;

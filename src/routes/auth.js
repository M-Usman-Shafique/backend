// src/routes/auth.js
import { Router } from "express";
import { register, login, logout, validateJWT } from "../controllers/auth.js";
import { isAuthentic, isPublic } from "../middlewares/auth.js";
import { updateUser } from "../controllers/users/update.js";
import { upload } from "../utils/multer.js";

const router = Router();

router.post("/register", isPublic, register);

router.post("/login", isPublic, login);

router.get("/validate", validateJWT);

router.post("/logout", logout);

router.put("/update", upload.single("avatar"), updateUser);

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

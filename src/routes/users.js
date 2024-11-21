import { Router } from "express";
import {
  deleteAvatar,
  updateAvatar,
  updateEmail,
  updateUsername,
} from "../controllers/users/update.js";
import { upload } from "../utils/multer.js";

const router = Router();

router.patch("/username", updateUsername);
router.patch("/email", updateEmail);
router.patch("/avatar", upload.single("avatar"), updateAvatar);
router.delete("/avatar", deleteAvatar);

export default router;

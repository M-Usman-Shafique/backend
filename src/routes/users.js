import { Router } from "express";
import {
  deleteAvatar,
  updateAvatar,
  updateEmail,
  updateUsername,
} from "../controllers/users/update.js";
import { upload } from "../utils/multer.js";
import {
  addToFavorites,
  deleteAllFavorites,
  deleteFavorite,
  getFavorites,
} from "../controllers/users/favorites.js";
import { isCustomer } from "../middlewares/auth.js";

const router = Router();

router.get("/favorites", isCustomer, getFavorites);
router.post("/favorites", isCustomer, addToFavorites);
router.delete("/favorites", isCustomer, deleteAllFavorites);
router.delete("/favorites/:id", isCustomer, deleteFavorite);
router.patch("/username", updateUsername);
router.patch("/email", updateEmail);
router.patch("/avatar", upload.single("avatar"), updateAvatar);
router.delete("/avatar", deleteAvatar);

export default router;

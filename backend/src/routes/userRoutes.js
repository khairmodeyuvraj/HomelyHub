import express from "express";
import {
  signup,
  login,
  logout,
  protect,
  getMe,
  updateMe,
  updateMyPassword,
  forgotPassword,
  resetPassword,
} from "../Controllers/authController.js";

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.get("/logout", logout);
router.post("/logout", logout);
router.post("/forgotPassword", forgotPassword);
router.patch("/resetPassword/:token", resetPassword);

router.get("/me", protect, getMe);
router.patch("/updateMe", protect, updateMe);
router.patch("/updateMyPassword", protect, updateMyPassword);

export { router };

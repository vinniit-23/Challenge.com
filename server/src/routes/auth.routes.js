import Router from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import {
  changePasswordValidation,
  forgetPasswordvalidation,
  resetPasswordvalidation,
  userLoginValidation,
  userRegistrationValidation,
} from "../validators/auth.validator.js";
import {
  forgetPassword,
  loginUser,
  logoutUser,
  refreshAccessToken,
  registerUser,
  resetPassword,
  changePassword,
} from "../controllers/auth.controller.js";
import validate from "../middlewares/validation.middleware.js";

const router = Router();

// All Auth routes are working fine

// unsecured routes
router
  .route("/register")
  .post(userRegistrationValidation(), validate, registerUser);
router.route("/login").post(userLoginValidation(), validate, loginUser);
router
  .route("/forget-password")
  .post(forgetPasswordvalidation(), validate, forgetPassword);
router
  .route("/reset-password/:resetToken")
  .post(resetPasswordvalidation(), validate, resetPassword);

// secured routes
router.route("/logout").post(verifyJWT, logoutUser);
router.route("/refresh-tokens").post(verifyJWT, refreshAccessToken);
router
  .route("/change-password")
  .post(verifyJWT, changePasswordValidation(), validate, changePassword);

export default router;

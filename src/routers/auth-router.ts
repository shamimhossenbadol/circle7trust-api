import { Router } from "express";
import authController from "../controllers/auth-controller";
import validateSchema from "../middlewares/validate-schema";
import authSchema from "../validations/auth-validation";
import upload from "../config/multer-config";
import { processSingleImage } from "../config/sharp-config";

const authRouter = Router();
authRouter.post(
  "/sign-in",
  validateSchema(authSchema.signIn),
  authController.signIn,
);
authRouter.post(
  "/sign-up",
  upload.single("profileImage"),
  processSingleImage(300, 300),
  validateSchema(authSchema.signUp),
  authController.signUp,
);
authRouter.post(
  "/forget-password",
  validateSchema(authSchema.forgetPassword),
  authController.forgetPassword,
);
authRouter.post(
  "/reset-password",
  validateSchema(authSchema.resetPassword),
  authController.resetPassword,
);
authRouter.post(
  "/refresh-token",
  validateSchema(authSchema.refreshToken),
  authController.refreshToken,
);
authRouter.post(
  "/clear-session",
  validateSchema(authSchema.clearSession),
  authController.clearSession,
);
export default authRouter;

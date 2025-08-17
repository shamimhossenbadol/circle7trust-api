import { Router } from "express";
import authController from "../controllers/auth-controller";
import validateSchema from "../middlewares/validate-schema";
import authSchema from "../validations/auth-validation";
import upload from "../config/multer-config";

const authRouter = Router();
authRouter.post(
  "/sign-in",
  validateSchema(authSchema.signIn),
  authController.signIn,
);
authRouter.post(
  "/sign-up",
  upload.single("profilePicture"),
  validateSchema(authSchema.signUp),
  authController.signUp,
);
export default authRouter;

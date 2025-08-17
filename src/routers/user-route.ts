import { Router } from "express";
import getInfo from "../controllers/users-controller";

const userRouter = Router();
userRouter.get("/getInfo", getInfo);

export default userRouter;

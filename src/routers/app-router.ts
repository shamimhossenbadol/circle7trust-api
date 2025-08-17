import { Router } from "express";
import authRouter from "./auth-router";
import userRouter from "./user-route";

const router = [
  { path: "/auth", router: authRouter },
  { path: "/users", router: userRouter },
];
const appRouter = Router();
router.forEach(({ path, router }) => {
  appRouter.use(path, router);
});
export default appRouter;

import express from "express";
import appRouter from "./routers/app-router";
import ApiError from "./utils/api-error";
import httpStatus from "http-status";
import globalErrorHandler from "./middlewares/error-handler";
import morgan from "morgan";
import helmet from "helmet";
import cors from "cors";
import corsConfig from "./config/cors-config";

const app = express();
app.use(helmet());
app.use(express.json());
app.use(morgan("dev"));
app.use(cors(corsConfig));
const PORT = process.env.PORT || 5000;
app.get("/", (_req, res) => res.send("Welcome to Circle7Trust API!"));
app.get("/health", (_req, res) => res.send("API is healthy!"));
app.use("/api/circle7trust/", appRouter);
app.use((req) => {
  throw new ApiError(
    httpStatus.NOT_FOUND,
    `${req.method} ${req.originalUrl} not found`,
  );
});
app.use(globalErrorHandler);
app.listen(PORT, () => {
  console.log("Server is running at http://localhost:" + PORT);
});

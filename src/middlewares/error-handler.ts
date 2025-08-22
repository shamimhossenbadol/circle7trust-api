import { ErrorRequestHandler } from "express";
import httpStatus from "http-status";
import ApiError from "../utils/api-error";
import { ZodError } from "zod";
import handleZodError from "../utils/zod-errors";
import multer from "multer";
import { Prisma } from "@prisma/client";

const globalErrorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  let statusCode = err.statusCode || httpStatus.INTERNAL_SERVER_ERROR;
  let errorMessage = err.message || "Internal Server Error";

  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    errorMessage = err.message;
  } else if (err instanceof ZodError) {
    statusCode = httpStatus.BAD_REQUEST;
    errorMessage = handleZodError(err);
  } else if (err instanceof multer.MulterError) {
    statusCode = httpStatus.BAD_REQUEST;
    if (err.code === "LIMIT_FILE_SIZE") {
      errorMessage = "File size exceeds the limit of 1MB";
    } else if (err.code === "LIMIT_FILE_COUNT") {
      errorMessage = "Too many files uploaded";
    } else if (err.code === "MISSING_FIELD_NAME") {
      errorMessage = "Missing field name in the request";
    } else {
      errorMessage = "Multer error occurred";
    }
  } else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      statusCode = httpStatus.CONFLICT;
      errorMessage = "An account already exists with this " + err.meta?.target;
    }
  }

  res.status(statusCode).json({
    success: false,
    message: errorMessage,
  });

  next();
};
export default globalErrorHandler;

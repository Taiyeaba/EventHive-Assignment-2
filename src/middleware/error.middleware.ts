import { ErrorRequestHandler } from "express";
import AppError from "../utils/AppError";

export const globalErrorHandler: ErrorRequestHandler = (
  error,
  req,
  res,
  next,
) => {
  const statusCode =
    error instanceof AppError ? error.statusCode : 500;

  const message =
    error instanceof Error ? error.message : "Something went wrong";

  res.status(statusCode).json({
    success: false,
    message,
  });
};
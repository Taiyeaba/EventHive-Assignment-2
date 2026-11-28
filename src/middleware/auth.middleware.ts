import { RequestHandler } from "express";
import { jwtHelpers } from "../utils/jwtHelpers";
import AppError from "../utils/AppError";
import { UserRole } from "../modules/auth/auth.interface";

// AUTHENTICATION
const verifyToken: RequestHandler = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      throw new AppError(401, "Access Denied! Token not found");
    }

    // Accept Bearer token or raw token
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : authHeader.trim();

    if (!token) {
      throw new AppError(401, "Token not found");
    }

    const decoded = jwtHelpers.verifyToken(token);

    if (
      typeof decoded === "string" ||
      typeof decoded.id !== "number" ||
      (decoded.role !== "attendee" && decoded.role !== "organizer")
    ) {
      throw new AppError(401, "Invalid token");
    }

    req.user = {
      id: decoded.id,
      role: decoded.role as UserRole,
    };

    next();
  } catch (error) {
    if (error instanceof AppError) {
      next(error);
    } else {
      next(new AppError(401, "Invalid or expired token"));
    }
  }
};

// AUTHORIZATION
const authorizedRoles = (...roles: UserRole[]): RequestHandler => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError(401, "Authentication required"));
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new AppError(403, "Forbidden! You don't have access"),
      );
    }

    next();
  };
};

export const authMiddleware = {
  verifyToken,
  authorizedRoles,
};
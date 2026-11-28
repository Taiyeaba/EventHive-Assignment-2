import jwt from "jsonwebtoken";
import config from "../config";

interface TokenPayload {
  id: number;
  role: "attendee" | "organizer";
}

const generateToken = (payload: TokenPayload): string => {
  if (!config.jwt_secret) {
    throw new Error("JWT_SECRET is not configured");
  }

  return jwt.sign(payload, config.jwt_secret, {
    expiresIn: "1d",
  });
};

const verifyToken = (token: string) => {
  if (!config.jwt_secret) {
    throw new Error("JWT_SECRET is not configured");
  }

  return jwt.verify(token, config.jwt_secret);
};

export const jwtHelpers = {
  generateToken,
  verifyToken,
};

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

  if (!config.jwt_expires_in) {
    throw new Error("JWT_EXPIRES_IN is not configured");
  }

  return jwt.sign(payload, config.jwt_secret, {
  expiresIn: config.jwt_expires_in as `${number}${"d" | "h" | "m" | "s"}`,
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

import { pool } from "../../config/db";
import { passwordHelpers } from "../../utils/passwordHelpers";
import { jwtHelpers } from "../../utils/jwtHelpers";
import AppError from "../../utils/AppError";

import {
  ISignupPayload,
  ILoginPayload,
  IUser,
  IPublicUser,
} from "./auth.interface";

// SIGNUP
const signup = async (
  payload: ISignupPayload,
): Promise<IPublicUser> => {
  const { name, email, password, role } = payload;

  if (!name || !email || !password) {
    throw new AppError(400, "Name, email and password are required");
  }

  if (
    role !== undefined &&
    role !== "attendee" &&
    role !== "organizer"
  ) {
    throw new AppError(400, "Invalid user role");
  }

  const existingUser = await pool.query(
    "SELECT id FROM users WHERE email = $1",
    [email],
  );

  if (existingUser.rows.length > 0) {
    throw new AppError(409, "Email already exists");
  }

  const hashedPassword = await passwordHelpers.hashPassword(password);

  const userRole = role ?? "attendee";

  try {


  const result = await pool.query<IPublicUser>(
  `INSERT INTO users (name, email, password, role)
   VALUES ($1, $2, $3, $4)
   RETURNING id, name, email, role, created_at, updated_at`,
  [name, email, hashedPassword, userRole],
);
const newUser = result.rows[0];

if (!newUser) {
  throw new AppError(500, "User registration failed");
}

return newUser;



  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      throw new AppError(409, "Email already exists");
    }

    throw error;
  }
};

// LOGIN
const login = async (payload: ILoginPayload) => {
  const { email, password } = payload;

  if (!email || !password) {
    throw new AppError(400, "Email and password are required");
  }

  const result = await pool.query<IUser>(
    "SELECT * FROM users WHERE email = $1",
    [email],
  );

  const user = result.rows[0];

  if (!user) {
    throw new AppError(401, "Invalid Email or Password");
  }

  const isPasswordMatched = await passwordHelpers.compareHash(
    password,
    user.password,
  );

  if (!isPasswordMatched) {
    throw new AppError(401, "Invalid Email or Password");
  }

  // Generate JWT after successful login
  const token = jwtHelpers.generateToken({
    id: user.id,
    role: user.role,
  });

  // Remove password before returning user
  const { password: _password, ...safeUser } = user;

  return {
    user: safeUser,
    token,
  };
};

export const authService = {
  signup,
  login,
};
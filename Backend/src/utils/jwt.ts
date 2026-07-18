import jwt from "jsonwebtoken";
import env from "../config/env";
import { EmployeeRole } from "../models/Employee.model";

export interface JWTPayload {
  id: string;
  role: EmployeeRole;
  email?: string;
  employeeId?: string;
}

export const generateToken = (payload: JWTPayload): string => {
  try {
    const token = jwt.sign(payload, env.JWT_SECRET, {
      expiresIn: env.JWT_EXPIRES_IN,
    } as jwt.SignOptions);

    return token;
  } catch (error) {
    throw new Error("Failed to generate token");
  }
};

export const verifyToken = (token: string): JWTPayload => {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as JWTPayload;
    return decoded;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new Error("Token expired");
    } else if (error instanceof jwt.JsonWebTokenError) {
      throw new Error("Invalid token");
    } else {
      throw new Error("Token verification failed");
    }
  }
};

export const getCookieOptions = () => {
  const isProduction = env.NODE_ENV === "production";

  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: "strict" as const,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  };
};

export const JWT_COOKIE_NAME = "jwt_token";

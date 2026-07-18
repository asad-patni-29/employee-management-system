import { Request, Response, NextFunction } from "express";
import { verifyToken, JWT_COOKIE_NAME } from "../utils/jwt";
import ApiError from "../utils/ApiError";
import { EmployeeRole } from "../models/Employee.model";

export const protect = async (
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    let token = req.cookies[JWT_COOKIE_NAME];

    if (!token && req.headers.authorization) {
      const parts = req.headers.authorization.split(" ");
      if (parts.length === 2 && parts[0].toLowerCase() === "bearer") {
        token = parts[1];
      }
    }

    if (!token) {
      throw ApiError.unauthorized("Not authorized, no token provided");
    }

    const decoded = verifyToken(token);

    req.user = {
      id: decoded.id,
      role: decoded.role,
      email: decoded.email,
      employeeId: decoded.employeeId,
    };

    next();
  } catch (error) {
    if (error instanceof ApiError) {
      next(error);
    } else if (error instanceof Error) {
      next(ApiError.unauthorized(error.message));
    } else {
      next(ApiError.unauthorized("Not authorized, token verification failed"));
    }
  }
};

export const authorize = (...roles: EmployeeRole[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(
        ApiError.unauthorized("Not authorized, user not authenticated"),
      );
    }

    if (!roles.includes(req.user.role)) {
      return next(
        ApiError.forbidden(
          `User role '${req.user.role}' is not authorized to access this resource`,
        ),
      );
    }

    next();
  };
};

export const optionalAuth = async (
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const token = req.cookies[JWT_COOKIE_NAME];

    if (token) {
      const decoded = verifyToken(token);
      req.user = {
        id: decoded.id,
        role: decoded.role,
        email: decoded.email,
        employeeId: decoded.employeeId,
      };
    }

    next();
  } catch (error) {
    next();
  }
};

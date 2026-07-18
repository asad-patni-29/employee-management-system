import { Request, Response, NextFunction } from "express";
import Employee, { EmployeeStatus } from "../models/Employee.model";
import ApiError from "../utils/ApiError";
import ApiResponse from "../utils/ApiResponse";
import { generateToken, getCookieOptions, JWT_COOKIE_NAME } from "../utils/jwt";

/**
 * Login Controller
 * POST /api/auth/login
 *
 */
export const login = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw ApiError.badRequest("Please provide email and password");
    }

    const employee = await Employee.findOne({ email: email.toLowerCase() })
      .select("+password +isDeleted")
      .lean(false);

    if (!employee) {
      throw ApiError.unauthorized("Invalid email or password");
    }

    if (employee.isDeleted) {
      throw ApiError.forbidden(
        "Account has been deactivated. Please contact HR.",
      );
    }

    if (employee.status === EmployeeStatus.INACTIVE) {
      throw ApiError.forbidden("Account is inactive. Please contact HR.");
    }

    const isPasswordValid = await employee.comparePassword(password);

    if (!isPasswordValid) {
      throw ApiError.unauthorized("Invalid email or password");
    }

    const token = generateToken({
      id: employee._id.toString(),
      role: employee.role,
      email: employee.email,
      employeeId: employee.employeeId,
    });

    res.cookie(JWT_COOKIE_NAME, token, getCookieOptions());

    const safeUser = {
      id: employee._id,
      employeeId: employee.employeeId,
      name: employee.name,
      email: employee.email,
      phone: employee.phone,
      department: employee.department,
      designation: employee.designation,
      salary: employee.salary,
      joiningDate: employee.joiningDate,
      status: employee.status,
      role: employee.role,
      reportingManager: employee.reportingManager,
      profileImage: employee.profileImage,
      createdAt: employee.createdAt,
      updatedAt: employee.updatedAt,
    };

    ApiResponse.success(
      res,
      {
        user: safeUser,
        token,
      },
      "Login successful",
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Logout Controller
 * POST /api/auth/logout
 */
export const logout = async (
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    res.clearCookie(JWT_COOKIE_NAME, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
    });

    ApiResponse.success(res, null, "Logout successful");
  } catch (error) {
    next(error);
  }
};

/**
 * Get Current User (Me) Controller
 * GET /api/auth/me
 */
export const me = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw ApiError.unauthorized("Not authenticated");
    }

    const employee = await Employee.findById(req.user.id)
      .select("-password")
      .populate("reportingManager", "name email employeeId designation");

    if (!employee) {
      throw ApiError.notFound("User not found");
    }

    if (employee.isDeleted) {
      throw ApiError.forbidden("Account has been deactivated");
    }

    if (employee.status === EmployeeStatus.INACTIVE) {
      throw ApiError.forbidden("Account is inactive");
    }

    ApiResponse.success(res, employee, "User profile retrieved successfully");
  } catch (error) {
    next(error);
  }
};

/**
 * Update Password Controller
 * PUT /api/auth/password
 */
export const updatePassword = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw ApiError.unauthorized("Not authenticated");
    }

    const { currentPassword, newPassword, confirmNewPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmNewPassword) {
      throw ApiError.badRequest(
        "Please provide current password, new password, and confirmation",
      );
    }

    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string" ||
      typeof confirmNewPassword !== "string"
    ) {
      throw ApiError.badRequest("Password fields must be strings");
    }

    if (newPassword.length < 6) {
      throw ApiError.badRequest("New password must be at least 6 characters");
    }

    if (newPassword !== confirmNewPassword) {
      throw ApiError.badRequest("New password and confirmation do not match");
    }

    if (currentPassword === newPassword) {
      throw ApiError.badRequest(
        "New password must be different from the current password",
      );
    }

    const employee = await Employee.findById(req.user.id).select("+password");

    if (!employee) {
      throw ApiError.notFound("User not found");
    }

    const isPasswordValid = await employee.comparePassword(currentPassword);

    if (!isPasswordValid) {
      throw ApiError.badRequest("Current password is incorrect");
    }

    employee.password = newPassword;
    await employee.save();

    ApiResponse.success(res, null, "Password updated successfully");
  } catch (error) {
    next(error);
  }
};

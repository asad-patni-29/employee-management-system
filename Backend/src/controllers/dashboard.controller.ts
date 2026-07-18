import { Request, Response, NextFunction } from "express";
import Employee, {
  EmployeeRole,
  EmployeeStatus,
} from "../models/Employee.model";
import ApiError from "../utils/ApiError";
import ApiResponse from "../utils/ApiResponse";

/**
 * Get Dashboard Statistics
 * GET /api/dashboard/stats
 */
export const getDashboardStats = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw ApiError.unauthorized("Not authenticated");
    }

    if (req.user.role === EmployeeRole.EMPLOYEE) {
      throw ApiError.forbidden(
        "Access denied. Only Super Admin and HR Manager can view dashboard statistics.",
      );
    }

    const [totalEmployees, statusCounts, departmentCounts] = await Promise.all([
      Employee.countDocuments({ isDeleted: false }),

      Employee.aggregate([
        { $match: { isDeleted: false } },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),

      Employee.aggregate([
        { $match: { isDeleted: false } },
        {
          $group: {
            _id: "$department",
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
      ]),
    ]);

    const activeCount =
      statusCounts.find((item) => item._id === EmployeeStatus.ACTIVE)?.count ||
      0;

    const inactiveCount =
      statusCounts.find((item) => item._id === EmployeeStatus.INACTIVE)
        ?.count || 0;

    const departmentDistribution = departmentCounts.map((item) => ({
      department: item._id || "Unassigned",
      count: item.count,
    }));

    const stats = {
      totalEmployees,
      activeEmployees: activeCount,
      inactiveEmployees: inactiveCount,
      departmentCount: departmentCounts.length,
      departmentDistribution,
    };

    ApiResponse.success(
      res,
      stats,
      "Dashboard statistics retrieved successfully",
    );
  } catch (error) {
    next(error);
  }
};

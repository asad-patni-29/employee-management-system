import { Request, Response, NextFunction } from "express";
import Employee, {
  EmployeeRole,
  EmployeeStatus,
} from "../models/Employee.model";
import ApiError from "../utils/ApiError";
import ApiResponse from "../utils/ApiResponse";
import {
  validateCreateEmployee,
  validateUpdateEmployee,
  formatValidationErrors,
} from "../validators/employee.validator";
import {
  uploadToCloudinary,
  deleteFromCloudinary,
} from "../utils/uploadToCloudinary";

/**
 * Create Employee
 * POST /api/employees
 */
export const createEmployee = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw ApiError.unauthorized("Not authenticated");
    }

    const processedBody = { ...req.body };

    if (processedBody.salary) {
      processedBody.salary = Number(processedBody.salary);
    }

    if (processedBody.joiningDate) {
      processedBody.joiningDate = new Date(processedBody.joiningDate);
    }

    const validation = validateCreateEmployee(processedBody);
    if (!validation.isValid) {
      throw ApiError.badRequest(formatValidationErrors(validation.errors));
    }

    const { role } = processedBody;

    if (
      req.user.role === EmployeeRole.HR_MANAGER &&
      role === EmployeeRole.SUPER_ADMIN
    ) {
      throw ApiError.forbidden("HR Manager cannot create Super Admin accounts");
    }

    const existingEmployee = await Employee.findOne({
      email: processedBody.email.toLowerCase(),
    });
    if (existingEmployee) {
      throw ApiError.conflict("Email already registered");
    }

    let profileImage;
    if (req.file) {
      const uploadResult = await uploadToCloudinary(req.file.buffer);
      profileImage = {
        url: uploadResult.url,
        publicId: uploadResult.publicId,
      };
    }

    const employeeData: any = {
      ...processedBody,
      ...(profileImage && { profileImage }),
    };

    if (processedBody.firstName && processedBody.lastName) {
      employeeData.name = `${processedBody.firstName.trim()} ${processedBody.lastName.trim()}`;
      delete employeeData.firstName;
      delete employeeData.lastName;
    }

    const employee = await Employee.create(employeeData);

    const employeeObj = employee.toJSON();

    ApiResponse.created(res, employeeObj, "Employee created successfully");
  } catch (error) {
    next(error);
  }
};

/**
 * Get All Employees
 * GET /api/employees
 */
export const getEmployees = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw ApiError.unauthorized("Not authenticated");
    }

    let query: any = { isDeleted: false };

    if (req.user.role === EmployeeRole.EMPLOYEE) {
      query._id = req.user.id;

      const employee = await Employee.findOne(query)
        .populate("reportingManager", "name email employeeId designation")
        .select("-password");

      if (!employee) {
        throw ApiError.notFound("Employee not found");
      }

      ApiResponse.success(
        res,
        {
          data: [employee],
          pagination: {
            totalRecords: 1,
            totalPages: 1,
            currentPage: 1,
            limit: 10,
          },
        },
        "Employee retrieved successfully",
      );
      return;
    }

    const { department, status, role, search } = req.query;

    if (department && typeof department === "string") {
      query.department = department;
    }

    if (status && typeof status === "string") {
      query.status = status;
    }

    if (role && typeof role === "string") {
      query.role = role;
    }

    if (search && typeof search === "string" && search.trim()) {
      query.$or = [
        { name: { $regex: search.trim(), $options: "i" } },
        { email: { $regex: search.trim(), $options: "i" } },
      ];
    }

    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.max(
      1,
      Math.min(100, parseInt(req.query.limit as string) || 10),
    ); // Max 100 per page
    const skip = (page - 1) * limit;

    const sortBy = (req.query.sortBy as string) || "joiningDate";
    const order =
      (req.query.sortOrder as string) || (req.query.order as string) || "desc";

    let sortObject: any = {};

    if (sortBy === "name") {
      sortObject.name = order === "asc" ? 1 : -1;
    } else if (sortBy === "joiningDate" || sortBy === "dateOfJoining") {
      sortObject.joiningDate = order === "asc" ? 1 : -1;
    } else {
      sortObject.joiningDate = -1;
    }

    const [employees, totalRecords] = await Promise.all([
      Employee.find(query)
        .populate("reportingManager", "name email employeeId designation")
        .select("-password")
        .sort(sortObject)
        .skip(skip)
        .limit(limit)
        .lean(),
      Employee.countDocuments(query),
    ]);

    const totalPages = Math.ceil(totalRecords / limit);

    ApiResponse.success(
      res,
      {
        data: employees,
        pagination: {
          totalRecords,
          totalPages,
          currentPage: page,
          limit,
        },
      },
      "Employees retrieved successfully",
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Get Employee by ID
 * GET /api/employees/:id
 */
export const getEmployeeById = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw ApiError.unauthorized("Not authenticated");
    }

    const { id } = req.params;

    if (req.user.role === EmployeeRole.EMPLOYEE && req.user.id !== id) {
      throw ApiError.forbidden("You can only view your own profile");
    }

    const employee = await Employee.findOne({
      _id: id,
      isDeleted: false,
    })
      .populate(
        "reportingManager",
        "name email employeeId designation department",
      )
      .select("-password");

    if (!employee) {
      throw ApiError.notFound("Employee not found");
    }

    ApiResponse.success(res, employee, "Employee retrieved successfully");
  } catch (error) {
    next(error);
  }
};

/**
 * Update Employee
 * PUT /api/employees/:id

 */
export const updateEmployee = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw ApiError.unauthorized("Not authenticated");
    }

    const { id } = req.params;

    const processedBody = { ...req.body };

    if (processedBody.salary) {
      processedBody.salary = Number(processedBody.salary);
    }

    if (processedBody.joiningDate) {
      processedBody.joiningDate = new Date(processedBody.joiningDate);
    }

    const validation = validateUpdateEmployee(processedBody);
    if (!validation.isValid) {
      throw ApiError.badRequest(formatValidationErrors(validation.errors));
    }

    const employee = await Employee.findOne({
      _id: id,
      isDeleted: false,
    });

    if (!employee) {
      throw ApiError.notFound("Employee not found");
    }

    let newProfileImage: { url: string; publicId: string } | undefined;
    const updateProfileImage = async () => {
      if (!req.file || newProfileImage) {
        return;
      }

      const uploadResult = await uploadToCloudinary(req.file.buffer);
      newProfileImage = {
        url: uploadResult.url,
        publicId: uploadResult.publicId,
      };

      if (employee.profileImage?.publicId) {
        try {
          await deleteFromCloudinary(employee.profileImage.publicId);
        } catch (error) {
          console.error("Failed to delete old profile image:", error);
        }
      }
    };

    if (req.user.role === EmployeeRole.EMPLOYEE) {
      if (req.user.id !== id) {
        throw ApiError.forbidden("You can only update your own profile");
      }

      const allowedFields = ["name", "phone", "firstName", "lastName"];
      const attemptedFields = Object.keys(processedBody).filter(
        (field) => field !== "profileImage",
      );
      const unauthorizedFields = attemptedFields.filter(
        (field) => !allowedFields.includes(field),
      );

      if (unauthorizedFields.length > 0) {
        throw ApiError.forbidden(
          `You are not authorized to update: ${unauthorizedFields.join(", ")}`,
        );
      }

      allowedFields.forEach((field) => {
        if (processedBody[field] !== undefined) {
          if (field === "firstName" || field === "lastName") {
            const firstName =
              processedBody.firstName || employee.name.split(" ")[0] || "";
            const lastName =
              processedBody.lastName ||
              employee.name.split(" ").slice(1).join(" ") ||
              "";
            employee.name = `${firstName.trim()} ${lastName.trim()}`.trim();
          } else {
            (employee as any)[field] = processedBody[field];
          }
        }
      });

      await updateProfileImage();
      if (newProfileImage) {
        employee.profileImage = newProfileImage;
      }
    } else if (req.user.role === EmployeeRole.HR_MANAGER) {
      if (employee.role === EmployeeRole.SUPER_ADMIN) {
        throw ApiError.forbidden(
          "HR Manager cannot modify Super Admin accounts",
        );
      }

      if (
        processedBody.role !== undefined &&
        processedBody.role !== employee.role
      ) {
        throw ApiError.forbidden("HR Manager cannot change employee roles");
      }

      if (processedBody.role === EmployeeRole.SUPER_ADMIN) {
        throw ApiError.forbidden("HR Manager cannot assign Super Admin role");
      }

      if (processedBody.firstName || processedBody.lastName) {
        const firstName =
          processedBody.firstName || employee.name.split(" ")[0] || "";
        const lastName =
          processedBody.lastName ||
          employee.name.split(" ").slice(1).join(" ") ||
          "";
        employee.name = `${firstName.trim()} ${lastName.trim()}`.trim();
      }

      Object.keys(processedBody).forEach((key) => {
        if (
          key !== "role" &&
          key !== "isDeleted" &&
          key !== "profileImage" &&
          key !== "firstName" &&
          key !== "lastName"
        ) {
          (employee as any)[key] = processedBody[key];
        }
      });

      await updateProfileImage();
      if (newProfileImage) {
        employee.profileImage = newProfileImage;
      }
    } else if (req.user.role === EmployeeRole.SUPER_ADMIN) {
      if (processedBody.firstName || processedBody.lastName) {
        const firstName =
          processedBody.firstName || employee.name.split(" ")[0] || "";
        const lastName =
          processedBody.lastName ||
          employee.name.split(" ").slice(1).join(" ") ||
          "";
        employee.name = `${firstName.trim()} ${lastName.trim()}`.trim();
      }

      Object.keys(processedBody).forEach((key) => {
        if (
          key !== "isDeleted" &&
          key !== "profileImage" &&
          key !== "firstName" &&
          key !== "lastName"
        ) {
          (employee as any)[key] = processedBody[key];
        }
      });

      await updateProfileImage();
      if (newProfileImage) {
        employee.profileImage = newProfileImage;
      }
    }

    if (processedBody.email && processedBody.email !== employee.email) {
      const existingEmployee = await Employee.findOne({
        email: processedBody.email.toLowerCase(),
        _id: { $ne: id },
      });

      if (existingEmployee) {
        throw ApiError.conflict("Email already registered");
      }
    }

    await employee.save();

    const updatedEmployee = await Employee.findById(id)
      .populate("reportingManager", "name email employeeId designation")
      .select("-password");

    ApiResponse.success(res, updatedEmployee, "Employee updated successfully");
  } catch (error) {
    next(error);
  }
};

/**
 * Delete Employee (Soft Delete)
 * DELETE /api/employees/:id
 */
export const deleteEmployee = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw ApiError.unauthorized("Not authenticated");
    }

    const { id } = req.params;

    const employee = await Employee.findOne({
      _id: id,
      isDeleted: false,
    });

    if (!employee) {
      throw ApiError.notFound("Employee not found");
    }

    if (req.user.id === id) {
      throw ApiError.badRequest("You cannot delete your own account");
    }

    employee.isDeleted = true;
    employee.status = EmployeeStatus.INACTIVE;
    await employee.save();

    ApiResponse.success(res, null, "Employee deleted successfully");
  } catch (error) {
    next(error);
  }
};

/**
 * Get Employee Statistics
 * GET /api/employees/stats
 */
export const getEmployeeStats = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw ApiError.unauthorized("Not authenticated");
    }

    const totalEmployees = await Employee.countDocuments({ isDeleted: false });
    const activeEmployees = await Employee.countDocuments({
      isDeleted: false,
      status: EmployeeStatus.ACTIVE,
    });
    const inactiveEmployees = await Employee.countDocuments({
      isDeleted: false,
      status: EmployeeStatus.INACTIVE,
    });

    const superAdmins = await Employee.countDocuments({
      isDeleted: false,
      role: EmployeeRole.SUPER_ADMIN,
    });
    const hrManagers = await Employee.countDocuments({
      isDeleted: false,
      role: EmployeeRole.HR_MANAGER,
    });
    const employees = await Employee.countDocuments({
      isDeleted: false,
      role: EmployeeRole.EMPLOYEE,
    });

    const departmentCounts = await Employee.aggregate([
      { $match: { isDeleted: false } },
      { $group: { _id: "$department", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    ApiResponse.success(
      res,
      {
        total: totalEmployees,
        active: activeEmployees,
        inactive: inactiveEmployees,
        byRole: {
          superAdmin: superAdmins,
          hrManager: hrManagers,
          employee: employees,
        },
        byDepartment: departmentCounts.map((dept) => ({
          department: dept._id,
          count: dept.count,
        })),
      },
      "Statistics retrieved successfully",
    );
  } catch (error) {
    next(error);
  }
};

const checkCircularReporting = async (
  employeeId: string,
  proposedManagerId: string,
): Promise<boolean> => {
  if (employeeId === proposedManagerId) {
    return true;
  }

  let currentManagerId = proposedManagerId;
  const visited = new Set<string>([employeeId]);
  const maxDepth = 50;
  let depth = 0;

  while (currentManagerId && depth < maxDepth) {
    if (visited.has(currentManagerId)) {
      return true;
    }

    visited.add(currentManagerId);

    const manager =
      await Employee.findById(currentManagerId).select("reportingManager");

    if (!manager || !manager.reportingManager) {
      break;
    }

    currentManagerId = manager.reportingManager.toString();
    depth++;
  }

  return false;
};

/**
 * Assign/Change Reporting Manager
 * PATCH /api/employees/:id/manager
 */
export const assignManager = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw ApiError.unauthorized("Not authenticated");
    }

    const { id } = req.params;
    const { reportingManager } = req.body;

    if (reportingManager === undefined) {
      throw ApiError.badRequest(
        "reportingManager is required (use null to remove manager)",
      );
    }

    const employee = await Employee.findOne({
      _id: id,
      isDeleted: false,
    });

    if (!employee) {
      throw ApiError.notFound("Employee not found");
    }

    if (
      req.user.role === EmployeeRole.HR_MANAGER &&
      employee.role === EmployeeRole.SUPER_ADMIN
    ) {
      throw ApiError.forbidden("HR Manager cannot modify Super Admin accounts");
    }

    if (reportingManager) {
      const manager = await Employee.findOne({
        _id: reportingManager,
        isDeleted: false,
      });

      if (!manager) {
        throw ApiError.notFound("Proposed manager not found");
      }

      const employeeId = id.toString();
      const managerId = reportingManager.toString();
      const isCircular = await checkCircularReporting(employeeId, managerId);

      if (isCircular) {
        throw ApiError.badRequest(
          "Circular reporting relationship not allowed",
        );
      }
    }

    employee.reportingManager = reportingManager;
    await employee.save();

    const updatedEmployee = await Employee.findById(id)
      .populate(
        "reportingManager",
        "name email employeeId designation department",
      )
      .select("-password");

    ApiResponse.success(
      res,
      updatedEmployee,
      reportingManager
        ? "Reporting manager assigned successfully"
        : "Reporting manager removed successfully",
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Get Direct Reports (Reportees)
 * GET /api/employees/:id/reportees
 */
export const getReportees = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw ApiError.unauthorized("Not authenticated");
    }

    const { id } = req.params;

    if (req.user.role === EmployeeRole.EMPLOYEE && req.user.id !== id) {
      throw ApiError.forbidden("You can only view your own reportees");
    }

    const employee = await Employee.findOne({
      _id: id,
      isDeleted: false,
    });

    if (!employee) {
      throw ApiError.notFound("Employee not found");
    }

    const reportees = await Employee.find({
      reportingManager: id,
      isDeleted: false,
    })
      .select("name employeeId designation department status email phone role")
      .sort({ name: 1 });

    ApiResponse.success(
      res,
      {
        manager: {
          id: employee._id,
          name: employee.name,
          employeeId: employee.employeeId,
          designation: employee.designation,
        },
        reportees,
        count: reportees.length,
      },
      "Direct reports retrieved successfully",
    );
  } catch (error) {
    next(error);
  }
};

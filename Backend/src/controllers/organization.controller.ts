import { Request, Response, NextFunction } from "express";
import Employee from "../models/Employee.model";
import { designationOptions } from "../constants/designations";
import ApiError from "../utils/ApiError";
import ApiResponse from "../utils/ApiResponse";

/**
 * Organization Tree Node Interface
 */
interface OrgTreeNode {
  _id: string;
  name: string;
  employeeId: string;
  designation: string;
  department: string;
  email: string;
  status: string;
  role: string;
  profileImage?: string;
  children: OrgTreeNode[];
}

/**
 * Get designation options
 * GET /api/organization/designations
 */
export const getDesignationOptions = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw ApiError.unauthorized("Not authenticated");
    }

    ApiResponse.success(
      res,
      { designations: designationOptions },
      "Designation options retrieved successfully",
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Build Organization Tree
 * Efficient implementation: fetch all employees once, build map, link in memory
 */
const buildOrganizationTree = (employees: any[]): OrgTreeNode[] => {
  const employeeMap = new Map<string, OrgTreeNode>();
  const roots: OrgTreeNode[] = [];

  employees.forEach((emp) => {
    const node: OrgTreeNode = {
      _id: emp._id.toString(),
      name: emp.name,
      employeeId: emp.employeeId,
      designation: emp.designation,
      department: emp.department,
      email: emp.email,
      status: emp.status,
      role: emp.role,
      profileImage: emp.profileImage?.url || "",
      children: [],
    };
    employeeMap.set(emp._id.toString(), node);
  });

  employees.forEach((emp) => {
    const node = employeeMap.get(emp._id.toString());

    if (!node) return;

    if (emp.reportingManager) {
      const managerId = emp.reportingManager.toString();
      const parentNode = employeeMap.get(managerId);

      if (parentNode) {
        parentNode.children.push(node);
      } else {
        roots.push(node);
      }
    } else {
      roots.push(node);
    }
  });

  const sortChildren = (node: OrgTreeNode): void => {
    if (node.children.length > 0) {
      node.children.sort((a, b) => a.name.localeCompare(b.name));
      node.children.forEach(sortChildren);
    }
  };

  roots.forEach(sortChildren);
  roots.sort((a, b) => a.name.localeCompare(b.name));

  return roots;
};

/**
 * Get Organization Tree
 * GET /api/organization/tree
 */
export const getOrganizationTree = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw ApiError.unauthorized("Not authenticated");
    }

    const employees = await Employee.find({
      isDeleted: false,
    })
      .select(
        "name employeeId designation department email status role reportingManager profileImage",
      )
      .lean();

    const tree = buildOrganizationTree(employees);

    const stats = {
      totalEmployees: employees.length,
      rootNodes: tree.length,
      departments: [...new Set(employees.map((e) => e.department))].length,
    };

    ApiResponse.success(
      res,
      {
        tree,
        stats,
      },
      "Organization tree retrieved successfully",
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Get Organization Tree for specific department
 * GET /api/organization/tree/:department
 */
export const getDepartmentTree = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw ApiError.unauthorized("Not authenticated");
    }

    const { department } = req.params;

    const employees = await Employee.find({
      isDeleted: false,
      department: department,
    })
      .select(
        "name employeeId designation department email status role reportingManager profileImage",
      )
      .lean();

    if (employees.length === 0) {
      throw ApiError.notFound(
        `No employees found in department: ${department}`,
      );
    }

    const tree = buildOrganizationTree(employees);

    ApiResponse.success(
      res,
      {
        department,
        tree,
        employeeCount: employees.length,
      },
      "Department tree retrieved successfully",
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Get Reporting Chain (Path to CEO/Root)
 * GET /api/organization/chain/:id
 */
export const getReportingChain = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw ApiError.unauthorized("Not authenticated");
    }

    const { id } = req.params;

    if (req.user.role === "employee" && req.user.id !== id) {
      throw ApiError.forbidden("You can only view your own reporting chain");
    }

    const employee = await Employee.findOne({
      _id: id,
      isDeleted: false,
    });

    if (!employee) {
      throw ApiError.notFound("Employee not found");
    }

    const chain: any[] = [
      {
        _id: employee._id,
        name: employee.name,
        employeeId: employee.employeeId,
        designation: employee.designation,
        department: employee.department,
        email: employee.email,
        role: employee.role,
      },
    ];

    let currentManagerId = employee.reportingManager;
    const visited = new Set<string>([id.toString()]);
    const maxDepth = 50;

    while (currentManagerId && chain.length < maxDepth) {
      const managerId = currentManagerId.toString();

      if (visited.has(managerId)) {
        break;
      }
      visited.add(managerId);

      const manager = await Employee.findOne({
        _id: managerId,
        isDeleted: false,
      }).select(
        "name employeeId designation department email role reportingManager",
      );

      if (!manager) {
        break;
      }

      chain.push({
        _id: manager._id,
        name: manager.name,
        employeeId: manager.employeeId,
        designation: manager.designation,
        department: manager.department,
        email: manager.email,
        role: manager.role,
      });

      currentManagerId = manager.reportingManager;
    }

    ApiResponse.success(
      res,
      {
        employee: chain[0],
        chain,
        levels: chain.length - 1,
      },
      "Reporting chain retrieved successfully",
    );
  } catch (error) {
    next(error);
  }
};

import { Router } from "express";
import {
  createEmployee,
  getEmployees,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
  getEmployeeStats,
  assignManager,
  getReportees,
} from "../controllers/employee.controller";
import { EMPLOYEE_ROUTES } from "../constants/employeeRoutes";
import { protect, authorize } from "../middleware/auth.middleware";
import { upload } from "../middleware/upload.middleware";
import { EmployeeRole } from "../models/Employee.model";

const router = Router();

router.get(
  EMPLOYEE_ROUTES.STATS,
  protect,
  authorize(EmployeeRole.SUPER_ADMIN, EmployeeRole.HR_MANAGER),
  getEmployeeStats,
);

router.post(
  EMPLOYEE_ROUTES.ROOT,
  protect,
  authorize(EmployeeRole.SUPER_ADMIN, EmployeeRole.HR_MANAGER),
  upload.single("profileImage"),
  createEmployee,
);

router.get(EMPLOYEE_ROUTES.ROOT, protect, getEmployees);

router.patch(
  EMPLOYEE_ROUTES.MANAGER,
  protect,
  authorize(EmployeeRole.SUPER_ADMIN, EmployeeRole.HR_MANAGER),
  assignManager,
);

router.get(EMPLOYEE_ROUTES.REPORTEES, protect, getReportees);

router.get(EMPLOYEE_ROUTES.BY_ID, protect, getEmployeeById);

router.put(EMPLOYEE_ROUTES.BY_ID, protect, upload.single("profileImage"), updateEmployee);

router.delete(
  EMPLOYEE_ROUTES.BY_ID,
  protect,
  authorize(EmployeeRole.SUPER_ADMIN),
  deleteEmployee,
);

export default router;

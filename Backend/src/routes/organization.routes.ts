import { Router } from "express";
import {
  getDesignationOptions,
  getOrganizationTree,
  getDepartmentTree,
  getReportingChain,
} from "../controllers/organization.controller";
import { ORGANIZATION_ROUTES } from "../constants/organizationRoutes";
import { protect, authorize } from "../middleware/auth.middleware";
import { EmployeeRole } from "../models/Employee.model";

const router = Router();

router.get(ORGANIZATION_ROUTES.DESIGNATIONS, protect, getDesignationOptions);

router.get(
  ORGANIZATION_ROUTES.TREE,
  protect,
  authorize(EmployeeRole.SUPER_ADMIN, EmployeeRole.HR_MANAGER),
  getOrganizationTree,
);

router.get(
  ORGANIZATION_ROUTES.DEPARTMENT_TREE,
  protect,
  authorize(EmployeeRole.SUPER_ADMIN, EmployeeRole.HR_MANAGER),
  getDepartmentTree,
);

router.get(ORGANIZATION_ROUTES.REPORTING_CHAIN, protect, getReportingChain);

export default router;

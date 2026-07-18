import { Router } from "express";
import { getDashboardStats } from "../controllers/dashboard.controller";
import { protect, authorize } from "../middleware/auth.middleware";
import { EmployeeRole } from "../models/Employee.model";

const router = Router();

router.get(
  "/stats",
  protect,
  authorize(EmployeeRole.SUPER_ADMIN, EmployeeRole.HR_MANAGER),
  getDashboardStats,
);

export default router;

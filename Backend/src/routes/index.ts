import { Router } from "express";
import healthRoutes from "./healthRoutes";
import authRoutes from "./auth.routes";
import employeeRoutes from "./employee.routes";
import organizationRoutes from "./organization.routes";
import dashboardRoutes from "./dashboard.routes";

const router = Router();

// Health check route
router.use("/health", healthRoutes);

// Authentication routes
router.use("/auth", authRoutes);

// Employee routes
router.use("/employees", employeeRoutes);

// Organization routes
router.use("/organization", organizationRoutes);

// Dashboard routes
router.use("/dashboard", dashboardRoutes);

export default router;

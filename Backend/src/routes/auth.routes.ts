import { Router } from "express";
import {
  login,
  logout,
  me,
  updatePassword,
} from "../controllers/auth.controller";
import { AUTH_ROUTES } from "../constants/authRoutes";
import { protect } from "../middleware/auth.middleware";

const router = Router();

router.post(AUTH_ROUTES.LOGIN, login);

router.post(AUTH_ROUTES.LOGOUT, logout);

router.get(AUTH_ROUTES.ME, protect, me);

router.put(AUTH_ROUTES.PASSWORD, protect, updatePassword);

export default router;

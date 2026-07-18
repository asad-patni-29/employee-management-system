import { lazy, Suspense, useEffect, useRef } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Loader from "./components/common/Loader";
import ProtectedRoute from "./components/routes/ProtectedRoute";
import RoleRoute from "./routes/RoleRoute";
import DashboardLayout from "./layouts/DashboardLayout";
import { fetchMeThunk } from "./features/auth/auth-async-thunk";
import type { AppDispatch, RootState } from "./app/store";

const Login = lazy(() => import("./pages/auth/Login/Login"));
const SignUp = lazy(() => import("./pages/auth/SignUp/SignUp"));
const ForgotPassword = lazy(
  () => import("./pages/auth/ForgotPassword/ForgotPassword"),
);
const ResetPassword = lazy(
  () => import("./pages/auth/ResetPassword/ResetPassword"),
);
const ChangePassword = lazy(() => import("./pages/auth/ChangePassword"));
const Dashboard = lazy(() => import("./pages/dashboard/Dashboard"));
const Unauthorized = lazy(() => import("./pages/Unauthorized"));
const NotFound = lazy(() => import("./pages/NotFound"));

const EmployeeList = lazy(() => import("./pages/employees/EmployeeList"));
const EmployeeDetail = lazy(
  () => import("./pages/employees/components/EmployeeDetail"),
);
const EmployeeForm = lazy(
  () => import("./pages/employees/components/EmployeeForm"),
);

const OrganizationTree = lazy(
  () => import("./pages/organizationTree/OrganizationTree"),
);

function App() {
  const dispatch = useDispatch<AppDispatch>();
  const { isAuthenticated, loading, user } = useSelector(
    (state: RootState) => state.auth,
  );
  const hasFetchedMe = useRef(false);
  const currentUserId = user?.id || user?._id;
  const homePath =
    user?.role === "employee" && currentUserId
      ? `/employees/${currentUserId}`
      : "/dashboard";

  useEffect(() => {
    if (isAuthenticated && !hasFetchedMe.current) {
      hasFetchedMe.current = true;
      dispatch(fetchMeThunk());
    }
  }, [dispatch, isAuthenticated]);

  if (loading && isAuthenticated) {
    return <Loader />;
  }

  return (
    <BrowserRouter>
      <Suspense fallback={<Loader />}>
        <Routes>
          {/* Default redirect */}
          <Route
            path="/"
            element={
              isAuthenticated ? (
                <Navigate to={homePath} replace />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />

          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* Protected routes - All authenticated users */}
          <Route
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route
              path="/dashboard"
              element={
                <RoleRoute allowedRoles={["super_admin", "hr_manager"]}>
                  <Dashboard />
                </RoleRoute>
              }
            />
            <Route path="/employees" element={<EmployeeList />} />
            <Route path="/employees/:id" element={<EmployeeDetail />} />
            <Route path="/change-password" element={<ChangePassword />} />
            <Route
              path="/organization/tree"
              element={
                <RoleRoute allowedRoles={["super_admin", "hr_manager"]}>
                  <OrganizationTree />
                </RoleRoute>
              }
            />
          </Route>

          {/* Employee creation - Only super_admin and hr_manager */}
          <Route
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route
              path="/employees/new"
              element={
                <RoleRoute allowedRoles={["super_admin", "hr_manager"]}>
                  <EmployeeForm />
                </RoleRoute>
              }
            />
            {/* Employee edit - All users can access (permissions handled in component) */}
            <Route path="/employees/:id/edit" element={<EmployeeForm />} />
          </Route>

          {/* Unauthorized page */}
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* 404 - Not Found (catch-all) */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;

import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  FiUsers,
  FiUserCheck,
  FiUserX,
  FiBriefcase,
  FiInfo,
} from "react-icons/fi";
import type { RootState, AppDispatch } from "@/app/store";
import type { Role } from "@/types";
import { fetchDashboardStatsThunk } from "@/features/dashboard/dashboard-async-thunk";
import { errorToast } from "@/shared/services/toast-service";
import { isEmployee as checkIsEmployee } from "@/constants/roles";
import { formatDepartmentName } from "@/utils";
import { StatCard } from "@/components/common";
import DepartmentBreakdownSkeleton from "./components/DepartmentBreakdownSkeleton";

const Dashboard = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const { stats, loading, error } = useSelector(
    (state: RootState) => state.dashboard,
  );

  const userIsEmployee = checkIsEmployee(user?.role as Role);

  useEffect(() => {
    if (userIsEmployee) {
      return;
    }

    dispatch(fetchDashboardStatsThunk());
  }, [dispatch, userIsEmployee]);

  useEffect(() => {
    if (error) {
      errorToast(error);
    }
  }, [error]);

  const statCards = [
    {
      title: "Total Employees",
      value: stats?.totalEmployees ?? 0,
      icon: FiUsers,
      bgColor: "bg-blue-50",
      textColor: "text-blue-600",
    },
    {
      title: "Active Employees",
      value: stats?.activeEmployees ?? 0,
      icon: FiUserCheck,
      bgColor: "bg-green-50",
      textColor: "text-green-600",
    },
    {
      title: "Inactive Employees",
      value: stats?.inactiveEmployees ?? 0,
      icon: FiUserX,
      bgColor: "bg-red-50",
      textColor: "text-red-600",
    },
    {
      title: "Departments",
      value: stats?.departmentCount ?? 0,
      icon: FiBriefcase,
      bgColor: "bg-purple-50",
      textColor: "text-purple-600",
    },
  ];

  const departmentDistribution = stats?.departmentDistribution ?? [];
  const maxDepartmentCount = Math.max(
    ...(Array.isArray(departmentDistribution)
      ? departmentDistribution.map((d) => d?.count ?? 0)
      : [1]),
    1,
  );

  const hasDepartments =
    Array.isArray(departmentDistribution) && departmentDistribution.length > 0;

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl shadow-lg p-8 text-white">
        <h1 className="text-3xl font-bold mb-2">
          Welcome back, {user?.name}! 👋
        </h1>
        <p className="text-blue-100">
          {userIsEmployee
            ? "View your organization's structure and employee directory."
            : "Here's what's happening with your employees today."}
        </p>
      </div>

      {userIsEmployee ? (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
          <div className="flex items-start space-x-3">
            <FiInfo className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-lg font-semibold text-blue-900 mb-1">
                Employee Dashboard
              </h3>
              <p className="text-blue-800">
                Dashboard statistics are only available for administrators and
                HR managers. You can view employee directory and organization
                structure from the navigation menu.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {statCards?.map((stat, index) => (
              <StatCard
                key={index}
                title={stat?.title}
                value={stat?.value}
                icon={stat?.icon}
                bgColor={stat?.bgColor}
                textColor={stat?.textColor}
                loading={loading}
              />
            ))}
          </div>

          {!loading && hasDepartments && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Department Breakdown
              </h2>
              <div className="space-y-4">
                {departmentDistribution?.map((dept, index) => {
                  const percentage = (dept?.count / maxDepartmentCount) * 100;
                  return (
                    <div key={index} className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium text-gray-700">
                          {formatDepartmentName(dept?.department, "Unassigned")}
                        </span>
                        <span className="text-gray-500">
                          {dept?.count}{" "}
                          {dept.count === 1 ? "employee" : "employees"}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-500 ease-out"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {loading && <DepartmentBreakdownSkeleton />}

          {!loading && !hasDepartments && stats && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Department Breakdown
              </h2>
              <div className="text-center py-8">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                  <FiBriefcase className="w-8 h-8 text-gray-400" />
                </div>
                <p className="text-gray-500">No department data available</p>
                <p className="text-sm text-gray-400 mt-1">
                  Departments will appear here once employees are assigned
                </p>
              </div>
            </div>
          )}
        </>
      )}

      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {!userIsEmployee && (
            <a
              href="/employees/new"
              className="flex items-center space-x-3 p-4 border-2 border-gray-200 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all duration-200 group"
            >
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition">
                <FiUsers className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="font-semibold text-gray-900">Add Employee</p>
                <p className="text-xs text-gray-500">Create new employee</p>
              </div>
            </a>
          )}
          <a
            href="/employees"
            className="flex items-center space-x-3 p-4 border-2 border-gray-200 rounded-xl hover:border-purple-500 hover:bg-purple-50 transition-all duration-200 group"
          >
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center group-hover:bg-purple-200 transition">
              <FiUsers className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="font-semibold text-gray-900">View Employees</p>
              <p className="text-xs text-gray-500">Browse all employees</p>
            </div>
          </a>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

import { useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import {
  FiArrowLeft,
  FiMail,
  FiPhone,
  FiCalendar,
  FiBriefcase,
  FiEdit2,
  FiDollarSign,
  FiMapPin,
} from "react-icons/fi";
import type { RootState, AppDispatch } from "@/app/store";
import type { Role } from "@/types";
import {
  getEmployeeByIdThunk,
  clearCurrentEmployee,
} from "@/features/employees";
import DirectReports from "@/components/DirectReports";
import ReportingManagerControl from "@/components/ReportingManagerControl";
import { ProfileAvatar } from "@/components/common";
import { isHRManager, isSuperAdmin } from "@/constants/roles";
import { dateFormatter } from "@/utils/dateFormatter";
import { ROLE_LABELS } from "@/constants/roles";
import { formatDepartmentName } from "@/utils";

const EmployeeDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const { currentEmployee, loading, error } = useSelector(
    (state: RootState) => state.employees,
  );
  const { user } = useSelector((state: RootState) => state.auth);

  const currentUserId = user?.id || user?._id;
  const showBackButton = user?.role !== "employee";
  const userRole = user?.role as Role | undefined;
  const canEdit = Boolean(
    (currentEmployee && isSuperAdmin(userRole)) ||
    (currentEmployee &&
      isHRManager(userRole) &&
      currentEmployee.role !== "super_admin") ||
    (user?.role === "employee" && currentUserId === currentEmployee?._id),
  );

  useEffect(() => {
    if (id) {
      dispatch(getEmployeeByIdThunk({ id }));
    }

    return () => {
      dispatch(clearCurrentEmployee());
    };
  }, [id, dispatch]);

  const handleEdit = () => {
    if (id) {
      navigate(`/employees/${id}/edit`);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading employee details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          {showBackButton && (
            <Link
              to="/employees"
              className="p-2 hover:bg-gray-100 rounded-lg transition"
            >
              <FiArrowLeft className="w-5 h-5 text-gray-600" />
            </Link>
          )}
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Employee Detail
            </h1>
          </div>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <p className="text-red-800">{error}</p>
        </div>
      </div>
    );
  }

  if (!currentEmployee) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          {showBackButton && (
            <Link
              to="/employees"
              className="p-2 hover:bg-gray-100 rounded-lg transition"
            >
              <FiArrowLeft className="w-5 h-5 text-gray-600" />
            </Link>
          )}
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Employee Detail
            </h1>
          </div>
        </div>
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <p className="text-yellow-800">Employee not found.</p>
        </div>
      </div>
    );
  }

  const reportingManager =
    typeof currentEmployee.reportingManager === "string"
      ? null
      : currentEmployee.reportingManager;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          {showBackButton && (
            <Link
              to="/employees"
              className="p-2 hover:bg-gray-100 rounded-lg transition"
            >
              <FiArrowLeft className="w-5 h-5 text-gray-600" />
            </Link>
          )}
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Employee Detail
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              Complete profile and reporting details
            </p>
          </div>
        </div>
        {canEdit && (
          <button
            onClick={handleEdit}
            className="inline-flex items-center space-x-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition shadow-lg shadow-blue-500/30"
          >
            <FiEdit2 className="w-4 h-4" />
            <span>Edit Employee</span>
          </button>
        )}
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="relative min-h-40 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-6 py-6 sm:px-8">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_20%,rgba(255,255,255,0.24),transparent_26%),radial-gradient(circle_at_82%_12%,rgba(255,255,255,0.16),transparent_24%)]" />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end">
              <ProfileAvatar
                src={currentEmployee?.profileImage?.url}
                name={`${currentEmployee.firstName} ${currentEmployee.lastName}`}
                alt={`${currentEmployee.firstName} ${currentEmployee.lastName}`}
                size="2xl"
                className="h-28 w-28 border-4 border-white/90 shadow-xl ring-4 ring-white/20 sm:h-32 sm:w-32"
              />
              <div className="pb-1 text-white">
                <h2 className="text-2xl font-bold leading-tight sm:text-3xl">
                  {currentEmployee.firstName} {currentEmployee.lastName}
                </h2>
                <p className="mt-1 text-sm font-medium text-blue-50 sm:text-base">
                  {currentEmployee.designation || "No designation"}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold shadow-sm ${
                      currentEmployee.status === "active"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {currentEmployee.status === "active"
                      ? "Active"
                      : "Inactive"}
                  </span>
                  <span className="inline-flex items-center rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-blue-700 shadow-sm">
                    {ROLE_LABELS[currentEmployee.role]}
                  </span>
                </div>
              </div>
            </div>
            <div className="rounded-lg bg-white/15 px-4 py-3 text-left backdrop-blur sm:text-right">
              <p className="text-xs font-medium uppercase text-blue-100">
                Employee ID
              </p>
              <p className="mt-1 text-sm font-semibold text-white">
                {currentEmployee.employeeId}
              </p>
            </div>
          </div>
        </div>

        <div className="px-6 pb-6 pt-6 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
            <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
              <FiMail className="w-5 h-5 text-blue-600 flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-xs text-gray-500">Email</p>
                <p className="font-medium text-gray-900 truncate">
                  {currentEmployee.email}
                </p>
              </div>
            </div>

            {currentEmployee.phone && (
              <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                <FiPhone className="w-5 h-5 text-green-600 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-gray-500">Phone</p>
                  <p className="font-medium text-gray-900 truncate">
                    {currentEmployee.phone}
                  </p>
                </div>
              </div>
            )}

            {currentEmployee.department && (
              <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                <FiBriefcase className="w-5 h-5 text-purple-600 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-gray-500">Department</p>
                  <p className="font-medium text-gray-900 truncate">
                    {formatDepartmentName(currentEmployee.department)}
                  </p>
                </div>
              </div>
            )}

            {currentEmployee.joiningDate && (
              <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                <FiCalendar className="w-5 h-5 text-orange-600 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-gray-500">Joining Date</p>
                  <p className="font-medium text-gray-900">
                    {dateFormatter(currentEmployee.joiningDate, "MMM D, YYYY")}
                  </p>
                </div>
              </div>
            )}

            {currentEmployee.salary && (
              <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                <FiDollarSign className="w-5 h-5 text-green-600 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-gray-500">Salary</p>
                  <p className="font-medium text-gray-900">
                    ${currentEmployee.salary.toLocaleString()}
                  </p>
                </div>
              </div>
            )}

            {currentEmployee.address?.city && (
              <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                <FiMapPin className="w-5 h-5 text-red-600 flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-gray-500">Location</p>
                  <p className="font-medium text-gray-900 truncate">
                    {[
                      currentEmployee.address.city,
                      currentEmployee.address.state,
                      currentEmployee.address.country,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                </div>
              </div>
            )}
          </div>

          {reportingManager && (
            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-xs text-gray-600 mb-2">Reports To</p>
              <div className="flex items-center space-x-3">
                <ProfileAvatar
                  src={reportingManager.profileImage?.url}
                  name={`${reportingManager.firstName} ${reportingManager.lastName}`}
                  alt={`${reportingManager.firstName} ${reportingManager.lastName}`}
                  size="md"
                  className="border-2 border-white"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 truncate">
                    {reportingManager.firstName} {reportingManager.lastName}
                  </p>
                  <p className="text-xs text-gray-600 truncate">
                    {reportingManager.designation}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DirectReports
          employeeId={currentEmployee._id}
          employeeName={`${currentEmployee.firstName} ${currentEmployee.lastName}`}
        />

        <ReportingManagerControl employee={currentEmployee} />
      </div>
    </div>
  );
};

export default EmployeeDetail;

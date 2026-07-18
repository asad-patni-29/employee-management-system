import React from "react";
import {
  FiEdit2,
  FiTrash2,
  FiEye,
  FiMail,
  FiBriefcase,
  FiCalendar,
} from "react-icons/fi";
import type { Employee } from "@/types";
import type { Role } from "@/types";
import ProfileAvatar from "@/components/common/ProfileAvatar";
import { formatEmployeeName, formatDepartmentName } from "@/utils";

interface Props {
  employee: Employee;
  userRole?: Role;
  onView: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string, name: string) => void;
  onToggleStatus: (employee: Employee) => void;
  deletingId: string | null;
  deleteLoading: boolean;
  statusUpdatingId: string | null;
  canEditEmployee: (employeeRole?: Role) => boolean;
  getStatusBadge: (status: string) => string;
}

const EmployeeCardMobile: React.FC<Props> = ({
  employee,
  userRole,
  onView,
  onEdit,
  onDelete,
  onToggleStatus,
  deletingId,
  deleteLoading,
  statusUpdatingId,
  canEditEmployee,
  getStatusBadge,
}) => {
  return (
    <div className="bg-white rounded-xl shadow-md p-5 space-y-4">
      <div className="flex items-center space-x-3">
        <ProfileAvatar
          src={employee.profileImage?.url}
          name={formatEmployeeName(employee)}
          alt={formatEmployeeName(employee)}
          size="xl"
        />
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-semibold text-gray-900 truncate">
            {formatEmployeeName(employee)}
          </h3>
          <p className="text-sm text-gray-500">{employee.employeeId}</p>
        </div>
        <span
          className={`px-2.5 py-1 text-xs font-semibold rounded-full ${getStatusBadge(
            employee.status,
          )}`}
        >
          {employee.status}
        </span>
      </div>

      <div className="space-y-2.5 pt-3 border-t border-gray-100">
        <div className="flex items-center text-sm">
          <FiMail className="w-4 h-4 text-gray-400 mr-2 flex-shrink-0" />
          <span className="text-gray-600 truncate">{employee.email}</span>
        </div>
        <div className="flex items-center text-sm">
          <FiBriefcase className="w-4 h-4 text-gray-400 mr-2 flex-shrink-0" />
          <span className="text-gray-600">
            {employee.designation || "N/A"}{" "}
            {employee.department &&
              `• ${formatDepartmentName(employee.department)}`}
          </span>
        </div>
        <div className="flex items-center text-sm">
          <FiCalendar className="w-4 h-4 text-gray-400 mr-2 flex-shrink-0" />
          <span className="text-gray-600">
            {employee.joiningDate
              ? `Joined ${new Date(employee.joiningDate).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}`
              : "Joined N/A"}
          </span>
        </div>
        <div className="flex items-center text-sm">
          <span className="mr-2 text-gray-500">Status:</span>
          {userRole === "super_admin" ? (
            <button
              type="button"
              onClick={() => onToggleStatus(employee)}
              disabled={statusUpdatingId === employee._id}
              className={`px-2.5 py-1 text-xs font-semibold rounded-full ${getStatusBadge(
                employee.status,
              )} ${statusUpdatingId === employee._id ? "opacity-60 cursor-wait" : "hover:opacity-90"}`}
            >
              {statusUpdatingId === employee._id
                ? "Updating..."
                : employee.status}
            </button>
          ) : (
            <span
              className={`px-2.5 py-1 text-xs font-semibold rounded-full ${getStatusBadge(employee.status)}`}
            >
              {employee.status}
            </span>
          )}
        </div>
      </div>

      <div className="flex gap-2 pt-3 border-t border-gray-100">
        <button
          type="button"
          onClick={() => onView(employee._id)}
          className="flex-1 flex items-center justify-center space-x-2 px-4 py-2.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition font-medium"
        >
          <FiEye className="w-4 h-4" />
          <span>View</span>
        </button>
        {canEditEmployee(employee.role) && (
          <button
            type="button"
            onClick={() => onEdit(employee._id)}
            className="flex-1 flex items-center justify-center space-x-2 px-4 py-2.5 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition font-medium"
          >
            <FiEdit2 className="w-4 h-4" />
            <span>Edit</span>
          </button>
        )}
        {userRole === "super_admin" && (
          <button
            type="button"
            onClick={() => onDelete(employee._id, formatEmployeeName(employee))}
            disabled={deletingId === employee._id || deleteLoading}
            className="flex items-center justify-center px-4 py-2.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FiTrash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

export default React.memo(EmployeeCardMobile);

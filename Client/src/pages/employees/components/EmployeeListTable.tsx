import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { FiEdit2, FiTrash2, FiEye } from "react-icons/fi";
import type { RootState, AppDispatch } from "@/app/store";
import {
  deleteEmployeeThunk,
  updateEmployeeStatusThunk,
} from "@/features/employees/employee-async-thunk";
import { successToast } from "@/shared/services/toast-service";
import {
  Pagination,
  ConfirmDialog,
  ProfileAvatar,
  TableSkeleton,
} from "@/components/common";
import EmployeeCardMobile from "./EmployeeCardMobile";
import {
  isAdmin,
  isSuperAdmin,
  isHRManager,
  isEmployee as checkIsEmployee,
} from "@/constants/roles";
import { formatDepartmentName, formatEmployeeName } from "@/utils";
import { dateFormatter } from "@/utils/dateFormatter";
import type { Role, Employee } from "@/types";

interface EmployeeListTableProps {
  currentPage: number;
  setCurrentPage: (page: number) => void;
  fetchEmployeesList: () => void;
}

const EmployeeListTable: React.FC<EmployeeListTableProps> = ({
  currentPage,
  setCurrentPage,
  fetchEmployeesList
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const { employees, pagination, loading, deleteLoading } = useSelector(
    (state: RootState) => state.employees,
  );
  const { user } = useSelector((state: RootState) => state.auth);

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [statusUpdatingId, setStatusUpdatingId] = useState<string | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    employeeId: string;
    employeeName: string;
  }>({
    isOpen: false,
    employeeId: "",
    employeeName: "",
  });

  useEffect(() => {
    if (checkIsEmployee(user?.role as Role) && user?.id) {
      navigate(`/employees/${user.id}`);
    }
  }, [user, navigate]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleDeleteClick = (id: string, name: string) => {
    setConfirmDialog({
      isOpen: true,
      employeeId: id,
      employeeName: name,
    });
  };

  const handleDeleteConfirm = async () => {
    setDeletingId(confirmDialog.employeeId);
    try {
      await dispatch(
        deleteEmployeeThunk({ id: confirmDialog.employeeId }),
      ).unwrap();
      fetchEmployeesList()
      successToast("Employee deleted successfully");
      setConfirmDialog({ isOpen: false, employeeId: "", employeeName: "" });
    } catch (error) {
      console.error("Failed to delete employee:", error);
    } finally {
      setDeletingId(null);
    }
  };

  const handleDeleteCancel = () => {
    setConfirmDialog({ isOpen: false, employeeId: "", employeeName: "" });
  };

  const handleStatusToggle = async (employee: Employee) => {
    if (!isSuperAdmin(user?.role as Role)) {
      return;
    }

    const newStatus = employee.status === "active" ? "inactive" : "active";
    setStatusUpdatingId(employee._id);

    try {
      await dispatch(
        updateEmployeeStatusThunk({ id: employee._id, status: newStatus }),
      ).unwrap();
      successToast(`Employee status updated to ${newStatus}`);
    } catch (error) {
      console.error("Failed to update employee status:", error);
    } finally {
      setStatusUpdatingId(null);
    }
  };

  const canEditEmployee = (employeeRole?: Role) => {
    if (!user?.role) return false;
    if (isSuperAdmin(user.role as Role)) return true;
    if (isHRManager(user.role as Role)) return employeeRole !== "super_admin";
    return false;
  };

  const getStatusBadge = (status: string) => {
    const colors = {
      active: "bg-green-100 text-green-800",
      inactive: "bg-red-100 text-red-800",
    };
    return colors[status as keyof typeof colors] || "bg-gray-100 text-gray-800";
  };

  if (loading) {
    return (
      <TableSkeleton
        headers={[
          "Employee ID",
          "Name",
          "Email",
          "Department",
          "Designation",
          "Status",
          "Joining Date",
          "Actions",
        ]}
        rowCount={5}
        columnWidths={[
          "w-20",
          "w-32",
          "w-40",
          "w-24",
          "w-28",
          "w-16",
          "w-24",
          "w-full",
        ]}
        renderCell={(_, colIndex) => {
          if (colIndex === 7) {
            return (
              <div className="flex space-x-2">
                <div className="h-8 w-8 bg-gray-200 rounded animate-pulse" />
                <div className="h-8 w-8 bg-gray-200 rounded animate-pulse" />
                <div className="h-8 w-8 bg-gray-200 rounded animate-pulse" />
              </div>
            );
          }

          return (
            <div
              className={`h-4 bg-gray-200 rounded animate-pulse ${
                [
                  "w-20",
                  "w-32",
                  "w-40",
                  "w-24",
                  "w-28",
                  "w-16",
                  "w-24",
                  "w-full",
                ][colIndex] || "w-full"
              }`}
            />
          );
        }}
      />
    );
  }

  if (!loading && employees.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-md p-12">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
            <FiEye className="w-8 h-8 text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            No employees found
          </h3>
          <p className="text-gray-600 mb-6">
            {currentPage > 1
              ? "Try adjusting your filters to find what you're looking for."
              : "Get started by adding your first employee."}
          </p>
          {isAdmin(user?.role as Role) && currentPage === 1 && (
            <Link
              to="/employees/new"
              className="inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition"
            >
              <span>Add Your First Employee</span>
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        title="Delete Employee"
        message={`Are you sure you want to delete ${confirmDialog.employeeName}? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        loading={deletingId === confirmDialog.employeeId}
      />

      <div className="hidden md:flex flex-col rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="max-h-[calc(100vh-24rem)] min-h-[24rem] overflow-auto rounded-xl">
          <table className="min-w-[1120px] divide-y divide-gray-200">
            <thead className="sticky top-0 z-10 bg-gray-50 shadow-[0_1px_0_rgba(229,231,235,1)]">
              <tr>
                <th className="w-32 px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Employee ID
                </th>
                <th className="w-72 px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="w-72 px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="w-44 px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Department
                </th>
                <th className="w-56 px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Designation
                </th>
                <th className="w-32 px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="w-44 px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Joining Date
                </th>
                <th className="sticky right-0 z-20 w-32 bg-gray-50 px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider shadow-[-1px_0_0_rgba(229,231,235,1)]">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {employees?.map((employee) => (
                <tr
                  key={employee?._id}
                  className="group hover:bg-gray-50 transition"
                >
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {employee?.employeeId}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <ProfileAvatar
                        src={employee.profileImage?.url}
                        name={formatEmployeeName(employee)}
                        alt={formatEmployeeName(employee)}
                        size="md"
                        className="border-2 border-gray-200"
                      />
                      <div className="ml-4 min-w-0">
                        <div className="max-w-48 truncate text-sm font-medium text-gray-900">
                          {formatEmployeeName(employee)}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    <span
                      className="block max-w-60 truncate"
                      title={employee.email}
                    >
                      {employee.email}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    <span
                      className="block max-w-36 truncate"
                      title={formatDepartmentName(employee.department)}
                    >
                      {formatDepartmentName(employee.department)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    <span
                      className="block max-w-48 truncate"
                      title={employee.designation || "N/A"}
                    >
                      {employee.designation || "N/A"}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {isSuperAdmin(user?.role as Role) ? (
                      <button
                        type="button"
                        onClick={() => handleStatusToggle(employee)}
                        disabled={statusUpdatingId === employee._id}
                        className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full transition ${getStatusBadge(
                          employee.status,
                        )} ${statusUpdatingId === employee._id ? "opacity-60 cursor-wait" : "hover:opacity-90"}`}
                        title="Toggle status"
                      >
                        {statusUpdatingId === employee._id
                          ? "Updating..."
                          : employee.status}
                      </button>
                    ) : (
                      <span
                        className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadge(
                          employee.status,
                        )}`}
                      >
                        {employee.status}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {dateFormatter(employee.joiningDate, "MMM D, YYYY")}
                  </td>
                  <td className="sticky right-0 bg-white px-6 py-4 whitespace-nowrap text-sm font-medium shadow-[-1px_0_0_rgba(229,231,235,1)] transition group-hover:bg-gray-50">
                    <div className="flex items-center space-x-2">
                      <Link
                        to={`/employees/${employee._id}`}
                        className="text-blue-600 hover:text-blue-900 transition p-1 hover:bg-blue-50 rounded"
                        title="View"
                      >
                        <FiEye className="w-5 h-5" />
                      </Link>
                      {canEditEmployee(employee.role) && (
                        <Link
                          to={`/employees/${employee._id}/edit`}
                          className="text-green-600 hover:text-green-900 transition p-1 hover:bg-green-50 rounded"
                          title="Edit"
                        >
                          <FiEdit2 className="w-5 h-5" />
                        </Link>
                      )}
                      {isSuperAdmin(user?.role as Role) && (
                        <button
                          onClick={() =>
                            handleDeleteClick(
                              employee._id,
                              formatEmployeeName(employee),
                            )
                          }
                          disabled={
                            deletingId === employee._id || deleteLoading
                          }
                          className="text-red-600 hover:text-red-900 transition p-1 hover:bg-red-50 rounded cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                          title="Delete"
                        >
                          <FiTrash2 className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="md:hidden space-y-4">
        {employees?.map((employee) => (
          <EmployeeCardMobile
            key={employee._id}
            employee={employee}
            userRole={user?.role as Role}
            onView={(id) => navigate(`/employees/${id}`)}
            onEdit={(id) => navigate(`/employees/${id}/edit`)}
            onDelete={handleDeleteClick}
            onToggleStatus={handleStatusToggle}
            deletingId={deletingId}
            deleteLoading={deleteLoading}
            statusUpdatingId={statusUpdatingId}
            canEditEmployee={canEditEmployee}
            getStatusBadge={getStatusBadge}
          />
        ))}
      </div>

      {pagination && (
        <Pagination
          pagination={pagination}
          onPageChange={handlePageChange}
          showInfo={true}
          itemName="employees"
        />
      )}
    </div>
  );
};

export default EmployeeListTable;

import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { FiUser, FiSave, FiX } from "react-icons/fi";
import type { RootState, AppDispatch } from "@/app/store";
import { ProfileAvatar, Select } from "@/components/common";
import type { SelectOption } from "@/components/common";
import { updateReportingManagerThunk } from "@/features/organization";
import { getEmployeeByIdThunk } from "@/features/employees";
import employeeService from "@/features/employees/employee-service";
import { isAdmin } from "@/constants/roles";
import type { Employee, Role } from "@/types";

interface ReportingManagerControlProps {
  employee: Employee;
}

interface ManagerOption extends SelectOption {
  email?: string;
}

const getManagerOption = (employee: Employee): ManagerOption | null => {
  if (
    employee.reportingManager &&
    typeof employee.reportingManager !== "string"
  ) {
    return {
      value: employee.reportingManager._id,
      label: `${employee.reportingManager.firstName} ${employee.reportingManager.lastName}`,
      email: employee.reportingManager.email,
    };
  }

  return null;
};

const ReportingManagerControl = ({
  employee,
}: ReportingManagerControlProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const { updateManagerLoading } = useSelector(
    (state: RootState) => state.organization,
  );

  const [isEditing, setIsEditing] = useState(false);
  const [managerOptions, setManagerOptions] = useState<ManagerOption[]>([]);
  const [loadingManagers, setLoadingManagers] = useState(false);
  const [selectedManager, setSelectedManager] = useState<ManagerOption | null>(
    () => getManagerOption(employee),
  );

  const canEdit = isAdmin(user?.role as Role | undefined);

  useEffect(() => {
    const fetchManagers = async () => {
      if (!canEdit) {
        setManagerOptions([]);
        return;
      }

      setLoadingManagers(true);
      try {
        const response = await employeeService.getEmployees({
          status: "active",
          limit: 1000,
        });

        const filteredEmployees = response.data.data.filter(
          (emp) => emp._id !== employee._id,
        );

        const options: ManagerOption[] = filteredEmployees.map((emp) => ({
          value: emp._id,
          label: emp.name || `${emp.firstName} ${emp.lastName}`,
          email: emp.email,
        }));

        setManagerOptions(options);
      } catch (error) {
        console.error("Failed to fetch managers:", error);
        setManagerOptions([]);
      } finally {
        setLoadingManagers(false);
      }
    };

    fetchManagers();
  }, [canEdit, employee._id]);

  const handleSave = async () => {
    try {
      await dispatch(
        updateReportingManagerThunk({
          employeeId: employee._id,
          managerId: selectedManager?.value
            ? String(selectedManager.value)
            : null,
        }),
      ).unwrap();

      toast.success("Reporting manager updated successfully!");

      await dispatch(getEmployeeByIdThunk({ id: employee._id }));

      setIsEditing(false);
    } catch (error) {
      const message =
        typeof error === "string"
          ? error
          : "Failed to update reporting manager";

      if (message.includes("circular") || message.includes("cycle")) {
        toast.error(
          "Cannot assign: This would create a circular reporting structure!",
          {
            autoClose: 5000,
          },
        );
      } else {
        toast.error(message);
      }
    }
  };

  const handleCancel = () => {
    setSelectedManager(getManagerOption(employee));
    setIsEditing(false);
  };

  const handleStartEditing = () => {
    setSelectedManager(getManagerOption(employee));
    setIsEditing(true);
  };

  if (!canEdit) {
    return null;
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
          <FiUser className="w-5 h-5" />
          <span>Reports To</span>
        </h2>
        {!isEditing && (
          <button
            onClick={handleStartEditing}
            className="text-sm font-medium text-blue-600 hover:text-blue-700 transition"
          >
            Change Manager
          </button>
        )}
      </div>

      {!isEditing ? (
        <div>
          {employee.reportingManager &&
          typeof employee.reportingManager !== "string" ? (
            <div className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg bg-gray-50">
              <ProfileAvatar
                src={employee.reportingManager.profileImage?.url}
                name={`${employee.reportingManager.firstName} ${employee.reportingManager.lastName}`}
                alt={`${employee.reportingManager.firstName} ${employee.reportingManager.lastName}`}
                size="md"
                className="border-2 border-gray-200"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 truncate">
                  {employee.reportingManager.firstName}{" "}
                  {employee.reportingManager.lastName}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {employee.reportingManager.email}
                </p>
                {employee.reportingManager.designation && (
                  <p className="text-xs text-gray-600 truncate">
                    {employee.reportingManager.designation}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-sm text-gray-500">
                No reporting manager assigned
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <Select
            label="Select Reporting Manager"
            options={managerOptions}
            value={selectedManager}
            onChange={(option) => setSelectedManager(option)}
            placeholder={
              loadingManagers
                ? "Loading managers..."
                : "Select reporting manager..."
            }
            isDisabled={loadingManagers || updateManagerLoading}
            isClearable
            isSearchable
            noOptionsMessage={() => "No managers available"}
            formatOptionLabel={(option: ManagerOption) => (
              <div>
                <div className="font-medium">{option.label}</div>
                {option.email && (
                  <div className="text-xs text-gray-500">{option.email}</div>
                )}
              </div>
            )}
          />
          <p className="text-xs text-gray-500">
            Select from all active employees
          </p>

          <div className="flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={handleCancel}
              disabled={updateManagerLoading}
              className="inline-flex items-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FiX className="w-4 h-4" />
              <span>Cancel</span>
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={updateManagerLoading}
              className="inline-flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition shadow-lg shadow-blue-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {updateManagerLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <FiSave className="w-4 h-4" />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
            <p className="text-xs text-yellow-800">
              <strong>Note:</strong> Circular reporting relationships are not
              allowed. The system will prevent assignments that would create a
              reporting cycle.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportingManagerControl;

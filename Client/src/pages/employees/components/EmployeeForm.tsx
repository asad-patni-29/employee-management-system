import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { FiSave, FiArrowLeft, FiUpload, FiX } from "react-icons/fi";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import type { RootState, AppDispatch } from "@/app/store";
import { Select, ErrorMessage } from "@/components/common";
import type { SelectOption } from "@/components/common";
import {
  getEmployeeByIdThunk,
  clearCurrentEmployee,
} from "@/features/employees";
import {
  departmentOptions,
  designationOptions,
  statusOptions,
  roleOptions,
} from "../constants/filterOptions";
import employeeService from "@/features/employees/employee-service";
import EmployeeEndpoints from "@/endpoints/employee-endpoint";
import OrganizationEndpoints from "@/endpoints/organization-endpoint";
import { axiosInstance } from "@/middleware/api-middleware";
import {
  ROLES,
  isSuperAdmin,
  isHRManager,
  isEmployee as checkIsEmployee,
} from "@/constants/roles";
import type { Role } from "@/constants/roles";
import {
  createManagerOption,
  splitEmployeeName,
  type ManagerOption,
} from "@/shared/utils/employee-utils";

// Form data interface
interface EmployeeFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  department: string;
  designation: string;
  salary: number | string;
  dateOfJoining: string;
  status: "active" | "inactive";
  role: "super_admin" | "hr_manager" | "employee";
  reportingManager?: string;
  profileImage?: FileList | string;
}

const EmployeeForm = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { id } = useParams<{ id: string }>();
  const isEditMode = Boolean(id);

  const { user } = useSelector((state: RootState) => state.auth);
  const { currentEmployee, loading } = useSelector(
    (state: RootState) => state.employees,
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [managerOptions, setManagerOptions] = useState<ManagerOption[]>([]);
  const [designationSelectOptions, setDesignationSelectOptions] =
    useState<SelectOption[]>(designationOptions);
  const [loadingManagers, setLoadingManagers] = useState(false);

  const userIsEmployee = checkIsEmployee(user?.role as Role);
  const userIsSuperAdmin = isSuperAdmin(user?.role as Role);
  const userIsHRManager = isHRManager(user?.role as Role);
  const currentUserId = user?.id || user?._id;

  const canEditBasicFields =
    !userIsEmployee || (userIsEmployee && isEditMode && id === currentUserId);
  const canEditRestrictedFields =
    (userIsSuperAdmin || userIsHRManager) && canEditBasicFields;
  const canEditRole =
    (userIsSuperAdmin || userIsHRManager) && canEditBasicFields;

  const availableRoleOptions =
    userIsHRManager && !userIsSuperAdmin
      ? roleOptions.filter((role) => role.value !== ROLES.SUPER_ADMIN)
      : roleOptions;

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<EmployeeFormData>({
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      department: "",
      designation: "",
      salary: "",
      dateOfJoining: "",
      status: "active",
      role: ROLES.EMPLOYEE,
      reportingManager: "",
    },
  });

  const watchedImage = watch("profileImage");

  useEffect(() => {
    const fetchDesignations = async () => {
      try {
        const response = await axiosInstance.get(
          OrganizationEndpoints.designations,
        );
        const options = response.data?.data?.designations;

        if (Array.isArray(options) && options.length > 0) {
          setDesignationSelectOptions(options);
        }
      } catch (error) {
        console.error("Failed to fetch designation options:", error);
        setDesignationSelectOptions(designationOptions);
      }
    };

    fetchDesignations();
  }, []);

  useEffect(() => {
    const fetchManagers = async () => {
      if (userIsEmployee) {
        setManagerOptions([]);
        return;
      }

      setLoadingManagers(true);
      try {
        const response = await employeeService.getEmployees({
          status: "active",
          limit: 1000, // Get all active employees
        });

        const filteredEmployees = response.data.data.filter(
          (emp) => emp._id !== id,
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
  }, [id, userIsEmployee]);

  useEffect(() => {
    if (isEditMode && id) {
      dispatch(getEmployeeByIdThunk({ id }));
    }

    return () => {
      dispatch(clearCurrentEmployee());
    };
  }, [isEditMode, id, dispatch]);

  useEffect(() => {
    if (isEditMode && currentEmployee) {
      const fallbackName = splitEmployeeName(currentEmployee.name);
      const joiningDate = currentEmployee.joiningDate;

      reset({
        firstName: currentEmployee.firstName || fallbackName.firstName,
        lastName: currentEmployee.lastName || fallbackName.lastName,
        email: currentEmployee.email,
        phone: currentEmployee.phone || "",
        department: currentEmployee.department || "",
        designation: currentEmployee.designation || "",
        salary: currentEmployee.salary || "",
        dateOfJoining: joiningDate
          ? new Date(joiningDate).toISOString().split("T")[0]
          : "",
        status: currentEmployee.status,
        role: currentEmployee.role,
        reportingManager:
          typeof currentEmployee.reportingManager === "string"
            ? currentEmployee.reportingManager
            : currentEmployee.reportingManager?._id || "",
      });

      // Set image preview if exists
      if (currentEmployee.profileImage) {
        setImagePreview(currentEmployee.profileImage.url || "");
      }

      if (
        currentEmployee.reportingManager &&
        typeof currentEmployee.reportingManager !== "string"
      ) {
        const currentManagerOption = createManagerOption(
          currentEmployee.reportingManager,
        );
        setManagerOptions((options) => {
          const hasCurrentManager = options.some(
            (option) =>
              String(option.value) === String(currentManagerOption.value),
          );

          return hasCurrentManager
            ? options
            : [currentManagerOption, ...options];
        });
      }
    }
  }, [isEditMode, currentEmployee, reset]);

  const getSelectedManagerOption = (value?: string) => {
    if (!value) {
      return null;
    }

    const existingOption = managerOptions.find(
      (option) => String(option.value) === String(value),
    );

    if (existingOption) {
      return existingOption;
    }

    if (
      currentEmployee?.reportingManager &&
      typeof currentEmployee.reportingManager !== "string" &&
      String(currentEmployee.reportingManager._id) === String(value)
    ) {
      return createManagerOption(currentEmployee.reportingManager);
    }

    return null;
  };

  // Handle image preview
  useEffect(() => {
    if (
      watchedImage &&
      watchedImage instanceof FileList &&
      watchedImage.length > 0
    ) {
      const file = watchedImage[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  }, [watchedImage]);

  // Handle form submission
  const onSubmit = async (data: EmployeeFormData) => {
    setIsSubmitting(true);

    try {
      // Create FormData for multipart/form-data
      const formData = new FormData();

      // Append basic fields
      formData.append("firstName", data.firstName.trim());
      formData.append("lastName", data.lastName.trim());
      if (data.phone) formData.append("phone", data.phone.trim());

      if (!userIsEmployee) {
        formData.append("email", data.email.trim());
        if (data.department) formData.append("department", data.department);
        if (data.designation)
          formData.append("designation", data.designation.trim());
        if (data.salary) formData.append("salary", data.salary.toString());
        if (data.dateOfJoining)
          formData.append("joiningDate", data.dateOfJoining);
        if (data.reportingManager)
          formData.append("reportingManager", data.reportingManager);

        formData.append("status", data.status);
        formData.append("role", data.role);
      }

      if (
        data.profileImage &&
        data.profileImage instanceof FileList &&
        data.profileImage.length > 0
      ) {
        formData.append("profileImage", data.profileImage[0]);
      }

      let response;
      if (isEditMode && id) {
        response = await axiosInstance.put(
          EmployeeEndpoints.update(id),
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          },
        );
      } else {
        const defaultPassword = "Employee@123";
        formData.append("password", defaultPassword);

        response = await axiosInstance.post(
          EmployeeEndpoints.create,
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          },
        );
      }

      if (response.data.success) {
        toast.success(
          response.data.message ||
            `Employee ${isEditMode ? "updated" : "created"} successfully!`,
        );

        navigate("/employees");
      }
    } catch (error: any) {
      console.error("Form submission error:", error);

      if (error.response?.data?.errors) {
        const errors = error.response.data.errors;
        errors.forEach((err: any) => {
          toast.error(`${err.field ? err.field + ": " : ""}${err.message}`);
        });
      } else {
        toast.error(
          error.response?.data?.message ||
            `Failed to ${isEditMode ? "update" : "create"} employee`,
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRemoveImage = () => {
    setValue("profileImage", undefined as any);
    setImagePreview(null);
  };

  const handleCancel = () => {
    navigate("/employees");
  };

  if (isEditMode && loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading employee data...</p>
        </div>
      </div>
    );
  }

  if (userIsEmployee && isEditMode && currentUserId && id !== currentUserId) {
    return <Navigate to="/unauthorized" replace />;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            type="button"
            onClick={handleCancel}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition"
          >
            <FiArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {isEditMode ? "Edit Employee" : "Add New Employee"}
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              {isEditMode
                ? "Update employee information"
                : "Fill in the details to create a new employee"}
            </p>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-white rounded-xl shadow-md p-6 space-y-6"
      >
        <div className="border-b border-gray-200 pb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Profile Image
          </h2>
          <div className="flex items-start space-x-6">
            <div className="relative">
              {imagePreview ? (
                <div className="relative">
                  <img
                    src={imagePreview}
                    alt="Profile preview"
                    className="w-32 h-32 rounded-full object-cover border-4 border-gray-200"
                  />
                  {canEditBasicFields && (
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="absolute -top-2 -right-2 p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600 transition shadow-lg"
                    >
                      <FiX className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ) : (
                <div className="w-32 h-32 rounded-full bg-gray-200 flex items-center justify-center">
                  <FiUpload className="w-8 h-8 text-gray-400" />
                </div>
              )}
            </div>

            {canEditBasicFields && (
              <div className="flex-1">
                <label className="block">
                  <span className="sr-only">Choose profile photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    {...register("profileImage")}
                    className="block w-full text-sm text-gray-500
                      file:mr-4 file:py-2 file:px-4
                      file:rounded-lg file:border-0
                      file:text-sm file:font-semibold
                      file:bg-blue-50 file:text-blue-700
                      hover:file:bg-blue-100 file:cursor-pointer
                      cursor-pointer"
                  />
                </label>
                <p className="mt-2 text-xs text-gray-500">
                  PNG, JPG, GIF up to 5MB. Recommended: 400x400px
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="border-b border-gray-200 pb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Basic Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label
                htmlFor="firstName"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                First Name <span className="text-red-500">*</span>
              </label>
              <input
                id="firstName"
                type="text"
                disabled={!canEditBasicFields}
                {...register("firstName", {
                  required: "First name is required",
                  minLength: {
                    value: 2,
                    message: "First name must be at least 2 characters",
                  },
                  maxLength: {
                    value: 50,
                    message: "First name must not exceed 50 characters",
                  },
                })}
                className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition ${
                  errors.firstName ? "border-red-500" : "border-gray-300"
                } ${!canEditBasicFields ? "bg-gray-100 cursor-not-allowed" : ""}`}
                placeholder="Enter first name"
              />
              {errors.firstName && (
                <ErrorMessage message={errors.firstName.message} />
              )}
            </div>

            <div>
              <label
                htmlFor="lastName"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Last Name <span className="text-red-500">*</span>
              </label>
              <input
                id="lastName"
                type="text"
                disabled={!canEditBasicFields}
                {...register("lastName", {
                  required: "Last name is required",
                  minLength: {
                    value: 2,
                    message: "Last name must be at least 2 characters",
                  },
                  maxLength: {
                    value: 50,
                    message: "Last name must not exceed 50 characters",
                  },
                })}
                className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition ${
                  errors.lastName ? "border-red-500" : "border-gray-300"
                } ${!canEditBasicFields ? "bg-gray-100 cursor-not-allowed" : ""}`}
                placeholder="Enter last name"
              />
              {errors.lastName && (
                <ErrorMessage message={errors.lastName.message} />
              )}
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Email <span className="text-red-500">*</span>
              </label>
              <input
                id="email"
                type="email"
                disabled={!canEditRestrictedFields}
                {...register("email", {
                  required: canEditRestrictedFields
                    ? "Email is required"
                    : false,
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: "Invalid email address",
                  },
                })}
                className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition ${
                  errors.email ? "border-red-500" : "border-gray-300"
                } ${!canEditRestrictedFields ? "bg-gray-100 cursor-not-allowed" : ""}`}
                placeholder="Enter email address"
              />
              {errors.email && <ErrorMessage message={errors.email.message} />}
            </div>

            <div>
              <label
                htmlFor="phone"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Phone <span className="text-red-500">*</span>
              </label>
              <input
                id="phone"
                type="tel"
                disabled={!canEditBasicFields}
                {...register("phone", {
                  required: "Phone number is required",
                  pattern: {
                    value: /^[0-9]{10}$/,
                    message: "Phone number must be exactly 10 digits",
                  },
                })}
                className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition ${
                  errors.phone ? "border-red-500" : "border-gray-300"
                } ${!canEditBasicFields ? "bg-gray-100 cursor-not-allowed" : ""}`}
                placeholder="Enter 10-digit phone number"
              />
              {errors.phone && <ErrorMessage message={errors.phone.message} />}
            </div>
          </div>
        </div>

        <div className="border-b border-gray-200 pb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Employment Details
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Controller
                name="department"
                control={control}
                rules={
                  canEditRestrictedFields
                    ? { required: "Department is required" }
                    : undefined
                }
                render={({ field }) => (
                  <Select
                    label={
                      <>
                        Department <span className="text-red-500">*</span>
                      </>
                    }
                    options={departmentOptions}
                    value={
                      departmentOptions.find(
                        (opt) => opt.value === field.value,
                      ) || null
                    }
                    onChange={(option) => field.onChange(option?.value || "")}
                    placeholder="Select department"
                    isDisabled={!canEditRestrictedFields}
                    isClearable={false}
                    isSearchable
                    error={errors.department?.message}
                  />
                )}
              />
            </div>

            <div>
              <Controller
                name="designation"
                control={control}
                rules={
                  canEditRestrictedFields
                    ? { required: "Designation is required" }
                    : undefined
                }
                render={({ field }) => (
                  <Select
                    label={
                      <>
                        Designation <span className="text-red-500">*</span>
                      </>
                    }
                    options={designationSelectOptions}
                    value={
                      designationSelectOptions.find(
                        (opt) => opt.value === field.value,
                      ) ||
                      (field.value
                        ? { value: field.value, label: field.value }
                        : null)
                    }
                    onChange={(option) => field.onChange(option?.value || "")}
                    placeholder="Select designation"
                    isDisabled={!canEditRestrictedFields}
                    isClearable={false}
                    isSearchable
                    error={errors.designation?.message}
                    noOptionsMessage={() => "No designations available"}
                  />
                )}
              />
            </div>

            <div>
              <label
                htmlFor="salary"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Salary <span className="text-red-500">*</span>
              </label>
              <input
                id="salary"
                type="number"
                step="0.01"
                disabled={!canEditRestrictedFields}
                {...register("salary", {
                  required: canEditRestrictedFields
                    ? "Salary is required"
                    : false,
                  min: {
                    value: 1,
                    message: "Salary must be a positive number",
                  },
                })}
                className={`w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition ${
                  errors.salary ? "border-red-500" : "border-gray-300"
                } ${!canEditRestrictedFields ? "bg-gray-100 cursor-not-allowed" : ""}`}
                placeholder="Enter salary"
              />
              {errors.salary && (
                <ErrorMessage message={errors.salary.message} />
              )}
            </div>

            <div className="w-full">
  <Controller
    name="dateOfJoining"
    control={control}
    rules={
      canEditRestrictedFields
        ? { required: "Date of joining is required" }
        : undefined
    }
    render={({ field }) => (
      <div className="w-full">
        <label
          htmlFor="dateOfJoining"
          className="block text-sm font-medium text-gray-700 mb-2"
        >
          Date of Joining <span className="text-red-500">*</span>
        </label>

        <DatePicker
          id="dateOfJoining"
          selected={field.value ? new Date(field.value) : null}
          onChange={(date: Date | null) =>
            field.onChange(
              date ? date.toISOString().split("T")[0] : ""
            )
          }
          dateFormat="dd/MM/yyyy"
          // showMonthDropdown
          // showYearDropdown
            minDate={new Date("2000-01-01")}
  // maxDate={new Date()} // or new Date("2030-12-31")

          // dropdownMode="select"
          // yearDropdownItemNumber={5}
          // scrollableYearDropdown
          disabled={!canEditRestrictedFields}
          placeholderText="Select date of joining"
          wrapperClassName="w-full"
          className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition ${
            errors.dateOfJoining
              ? "border-red-500"
              : "border-gray-300"
          } ${
            !canEditRestrictedFields
              ? "bg-gray-100 cursor-not-allowed"
              : ""
          }`}
        />

        {errors.dateOfJoining && (
          <ErrorMessage message={errors.dateOfJoining.message} />
        )}
      </div>
    )}
  />
</div>

            <div>
              <Controller
                name="status"
                control={control}
                rules={
                  canEditRestrictedFields
                    ? { required: "Status is required" }
                    : undefined
                }
                render={({ field }) => (
                  <Select
                    label={
                      <>
                        Status <span className="text-red-500">*</span>
                      </>
                    }
                    options={statusOptions}
                    value={
                      statusOptions.find((opt) => opt.value === field.value) ||
                      null
                    }
                    onChange={(option) =>
                      field.onChange(option?.value || "active")
                    }
                    placeholder="Select status"
                    isDisabled={!canEditRestrictedFields}
                    isClearable={false}
                    isSearchable={false}
                    error={errors.status?.message}
                  />
                )}
              />
            </div>

            {(userIsSuperAdmin || userIsHRManager) && (
              <div>
                <Controller
                  name="role"
                  control={control}
                  rules={{ required: "Role is required" }}
                  render={({ field }) => (
                    <Select
                      label="Role"
                      options={availableRoleOptions}
                      value={
                        availableRoleOptions.find(
                          (opt) => opt.value === field.value,
                        ) || null
                      }
                      onChange={(option) =>
                        field.onChange(option?.value || ROLES.EMPLOYEE)
                      }
                      placeholder="Select role"
                      isDisabled={!canEditRole}
                      isClearable={false}
                      isSearchable={false}
                      error={errors.role?.message}
                    />
                  )}
                />
              </div>
            )}
          </div>
        </div>

        <div className="pb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Reporting Structure
          </h2>
          <div className="grid grid-cols-1 gap-6">
            <div>
              <Controller
                name="reportingManager"
                control={control}
                render={({ field }) => (
                  <Select
                    label="Reporting Manager"
                    options={managerOptions}
                    value={getSelectedManagerOption(field.value)}
                    onChange={(option) => field.onChange(option?.value || "")}
                    placeholder={
                      loadingManagers
                        ? "Loading managers..."
                        : "Select reporting manager..."
                    }
                    isDisabled={!canEditRestrictedFields || loadingManagers}
                    isClearable
                    isSearchable
                    noOptionsMessage={() => "No managers available"}
                    formatOptionLabel={(option: ManagerOption) => (
                      <div>
                        <div className="font-medium">{option.label}</div>
                        {option.email && (
                          <div className="text-xs text-gray-500">
                            {option.email}
                          </div>
                        )}
                      </div>
                    )}
                  />
                )}
              />
              <p className="mt-1.5 text-xs text-gray-500">
                Select from all active employees
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
          <button
            type="button"
            onClick={handleCancel}
            disabled={isSubmitting}
            className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting || !canEditBasicFields}
            className="inline-flex items-center space-x-2 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition shadow-lg shadow-blue-500/30 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
          >
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                <span>Saving...</span>
              </>
            ) : (
              <>
                <FiSave className="w-5 h-5" />
                <span>
                  {isEditMode ? "Update Employee" : "Create Employee"}
                </span>
              </>
            )}
          </button>
        </div>

        {userIsEmployee && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              <strong>Note:</strong> You can only edit your name, phone number,
              and profile image. Other fields are managed by HR or
              administrators.
            </p>
          </div>
        )}
      </form>
    </div>
  );
};

export default EmployeeForm;

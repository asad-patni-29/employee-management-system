import { useState, useEffect, useCallback } from "react";
import { FiPlus } from "react-icons/fi";
import { Link, Navigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import type { RootState, AppDispatch } from "@/app/store";
import { Select, SearchInput, type SelectOption } from "@/components/common";
import EmployeeListTable from "./components/EmployeeListTable";
import { fetchEmployeesThunk } from "@/features/employees/employee-async-thunk";
import { useDebounce } from "@/hooks";
import {
  departmentOptions,
  statusOptions,
  roleOptions,
  sortOptions,
} from "./constants/filterOptions";
import { isAdmin } from "@/constants/roles";
import type { Role } from "@/constants/roles";
import type { EmployeeQueryParams, Status } from "@/types";

type EmployeeSortBy = NonNullable<EmployeeQueryParams["sortBy"]>;
type EmployeeSortOrder = NonNullable<EmployeeQueryParams["sortOrder"]>;

const EmployeeList = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const canAddEmployee = isAdmin(user?.role as Role | undefined);
  const currentUserId = user?.id || user?._id;

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage] = useState(10);
  const [department, setDepartment] = useState<string | undefined>();
  const [role, setRole] = useState<Role | undefined>();
  const [status, setStatus] = useState<Status | undefined>();
  const [sortBy, setSortBy] = useState<EmployeeSortBy | undefined>();
  const [sortOrder, setSortOrder] = useState<EmployeeSortOrder | undefined>();

  const debouncedSearch = useDebounce(search, 400);

  const fetchEmployeesList = useCallback(() => {
    dispatch(
      fetchEmployeesThunk({
        page: currentPage,
        limit: recordsPerPage,
        search: debouncedSearch,
        department: department,
        role,
        status,
        sortBy,
        sortOrder,
      }),
    );
  }, [
    dispatch,
    currentPage,
    recordsPerPage,
    debouncedSearch,
    department,
    role,
    status,
    sortBy,
    sortOrder,
  ]);

  useEffect(() => {
    fetchEmployeesList();
  }, [fetchEmployeesList]);

  const selectedDepartment = department
    ? departmentOptions.find((opt) => opt.value === department) || null
    : null;

  const selectedStatus = status
    ? statusOptions.find((opt) => opt.value === status) || null
    : null;

  const selectedRole = role
    ? roleOptions.find((opt) => opt.value === role) || null
    : null;

  const selectedSort =
    sortBy && sortOrder
      ? sortOptions.find((opt) => opt.value === `${sortBy}-${sortOrder}`) ||
        null
      : null;

  const handleDepartmentChange = (option: SelectOption | null) => {
    setDepartment(option?.value as string | undefined);
    setCurrentPage(1);
  };

  const handleStatusChange = (option: SelectOption | null) => {
    setStatus(option?.value as Status | undefined);
    setCurrentPage(1);
  };

  const handleRoleChange = (option: SelectOption | null) => {
    setRole(option?.value as Role | undefined);
    setCurrentPage(1);
  };

  const handleSortChange = (option: SelectOption | null) => {
    if (option) {
      const [newSortBy, newSortOrder] = (option.value as string).split("-");
      setSortBy(newSortBy as EmployeeSortBy);
      setSortOrder(newSortOrder as EmployeeSortOrder);
    } else {
      setSortBy(undefined);
      setSortOrder(undefined);
    }
    setCurrentPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  if (user?.role === "employee" && currentUserId) {
    return <Navigate to={`/employees/${currentUserId}`} replace />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Employees</h1>
          <p className="text-sm text-gray-600 mt-1">
            Manage and view all employees
          </p>
        </div>
        {canAddEmployee && (
          <Link
            to="/employees/new"
            className="inline-flex items-center justify-center space-x-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition shadow-lg shadow-blue-500/30"
          >
            <FiPlus className="w-5 h-5" />
            <span className="font-medium">Add Employee</span>
          </Link>
        )}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-[minmax(260px,1.35fr)_repeat(4,minmax(150px,1fr))]">
          <SearchInput
            value={search}
            onChange={handleSearchChange}
            placeholder="Search by name or email..."
            showClearButton
          />

          <Select
            options={departmentOptions}
            value={selectedDepartment}
            onChange={handleDepartmentChange}
            placeholder="All Departments"
            isClearable
            isSearchable
          />

          <Select
            options={statusOptions}
            value={selectedStatus}
            onChange={handleStatusChange}
            placeholder="All Status"
            isClearable
            isSearchable={false}
          />

          <Select
            options={roleOptions}
            value={selectedRole}
            onChange={handleRoleChange}
            placeholder="All Roles"
            isClearable
            isSearchable={false}
          />

          <Select
            options={sortOptions}
            value={selectedSort}
            onChange={handleSortChange}
            placeholder="Sort by..."
            isClearable
            isSearchable={false}
          />
        </div>
      </div>

      <EmployeeListTable
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        fetchEmployeesList={fetchEmployeesList}
      />
    </div>
  );
};

export default EmployeeList;

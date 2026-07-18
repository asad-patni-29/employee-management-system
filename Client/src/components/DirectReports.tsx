import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { FiUsers, FiUser, FiMail, FiBriefcase } from "react-icons/fi";
import type { RootState, AppDispatch } from "@/app/store";
import { fetchReporteesThunk } from "@/features/organization";
import { formatDepartmentName } from "@/utils";

interface DirectReportsProps {
  employeeId: string;
  employeeName?: string;
}

const DirectReports = ({
  employeeId,
  employeeName = "this employee",
}: DirectReportsProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { reportees, loading, error } = useSelector(
    (state: RootState) => state.organization,
  );

  useEffect(() => {
    if (employeeId) {
      dispatch(fetchReporteesThunk(employeeId));
    }
  }, [employeeId, dispatch]);

  const handleReporteeClick = (reporteeId: string) => {
    navigate(`/employees/${reporteeId}`);
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
          <FiUsers className="w-5 h-5" />
          <span>Employees Reporting To {employeeName}</span>
        </h2>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
          <FiUsers className="w-5 h-5" />
          <span>Employees Reporting To {employeeName}</span>
        </h2>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-sm text-red-800">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
        <FiUsers className="w-5 h-5" />
        <span>Employees Reporting To {employeeName}</span>
        {reportees.length > 0 && (
          <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            {reportees.length}
          </span>
        )}
      </h2>

      {reportees.length === 0 ? (
        <div className="text-center py-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-3">
            <FiUsers className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-sm text-gray-500">
            No employees report to {employeeName}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {reportees.map((reportee) => (
            <div
              key={reportee._id}
              onClick={() => handleReporteeClick(reportee._id)}
              className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-blue-300 cursor-pointer transition-all"
            >
              <div className="flex-shrink-0">
                {reportee.profileImage?.url ? (
                  <img
                    src={reportee.profileImage.url}
                    alt={
                      reportee.name ||
                      `${reportee.firstName} ${reportee.lastName}`
                    }
                    className="w-12 h-12 rounded-full object-cover border-2 border-gray-200"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center">
                    <FiUser className="w-6 h-6 text-white" />
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold text-gray-900 truncate">
                  {reportee.name ||
                    `${reportee.firstName} ${reportee.lastName}`}
                </h3>
                <div className="flex items-center space-x-3 mt-1">
                  {reportee.designation && (
                    <div className="flex items-center space-x-1 text-xs text-gray-600">
                      <FiBriefcase className="w-3 h-3" />
                      <span className="truncate">{reportee.designation}</span>
                    </div>
                  )}
                  {reportee.email && (
                    <div className="flex items-center space-x-1 text-xs text-gray-500">
                      <FiMail className="w-3 h-3" />
                      <span className="truncate">{reportee.email}</span>
                    </div>
                  )}
                </div>
                {reportee.department && (
                  <div className="mt-1">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-700">
                      {formatDepartmentName(reportee.department)}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex-shrink-0">
                <span
                  className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                    reportee.status === "active"
                      ? "bg-green-100 text-green-800"
                      : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {reportee.status === "active" ? "Active" : "Inactive"}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DirectReports;

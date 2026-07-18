import { Link } from 'react-router-dom';
import { FiArrowLeft, FiUser } from 'react-icons/fi';

const EmployeeNew = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Link
          to="/employees"
          className="p-2 hover:bg-gray-100 rounded-lg transition"
        >
          <FiArrowLeft className="w-5 h-5 text-gray-600" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Create New Employee</h1>
          <p className="text-sm text-gray-600 mt-1">
            Add a new employee to the system
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md p-8">
        <div className="max-w-3xl mx-auto text-center py-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full mb-6">
            <FiUser className="w-8 h-8 text-white" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            Employee Creation Form
          </h3>
          <p className="text-gray-600 mb-4">
            Employee creation form will be implemented here with all required fields.
          </p>
          <div className="inline-flex items-center px-4 py-2 bg-blue-50 text-blue-700 rounded-lg border border-blue-200 text-sm">
            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            Only accessible to Super Admin and HR Manager roles
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeNew;

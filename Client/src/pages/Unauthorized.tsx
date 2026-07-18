import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '@/app/store';

const Unauthorized = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const currentUserId = user?.id || user?._id;
  const homePath = user?.role === 'employee' && currentUserId
    ? `/employees/${currentUserId}`
    : '/dashboard';

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 via-white to-orange-50">
      <div className="bg-white rounded-2xl shadow-xl p-12 text-center max-w-md space-y-6">
        <div className="text-red-500 mb-4">
          <svg
            className="w-20 h-20 mx-auto"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        
        <h1 className="text-4xl font-bold text-gray-900">403</h1>
        <h2 className="text-2xl font-semibold text-gray-700">Access Denied</h2>
        
        <p className="text-gray-600">
          You don't have permission to access this page. Please contact your
          administrator if you believe this is a mistake.
        </p>
        
        <div className="pt-4 space-y-3">
          <Link
            to={homePath}
            className="block w-full px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition font-medium"
          >
            Go Back
          </Link>
          
          <Link
            to="/login"
            className="block w-full px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
          >
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Unauthorized;

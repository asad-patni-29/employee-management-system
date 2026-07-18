import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '@/app/store';

const NotFound = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const currentUserId = user?.id || user?._id;
  const homePath = user?.role === 'employee' && currentUserId
    ? `/employees/${currentUserId}`
    : '/dashboard';

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="bg-white rounded-2xl shadow-xl p-12 text-center max-w-md space-y-6">
        <div className="text-blue-500 mb-4">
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
              d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        
        <h1 className="text-6xl font-bold text-gray-900">404</h1>
        <h2 className="text-2xl font-semibold text-gray-700">Page Not Found</h2>
        
        <p className="text-gray-600">
          The page you're looking for doesn't exist or has been moved.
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

export default NotFound;

import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { FiRefreshCw, FiAlertCircle } from 'react-icons/fi';
import type { RootState, AppDispatch } from '@/app/store';
import { fetchOrganizationTreeThunk } from '@/features/organization';
import OrgTreeNode from '@/components/OrgTreeNode';
import { SectionLoader } from '@/components/common';

const OrganizationTree = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { tree, loading, error } = useSelector((state: RootState) => state.organization);

  useEffect(() => {
    dispatch(fetchOrganizationTreeThunk());
  }, [dispatch]);

  const handleRefresh = () => {
    dispatch(fetchOrganizationTreeThunk());
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Organization Structure</h1>
          <p className="text-sm text-gray-600 mt-1">
            View the complete organizational hierarchy and reporting structure
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={loading}
          className="inline-flex items-center space-x-2 px-4 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
        >
          <FiRefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        {loading && (
          <SectionLoader message="Loading organization tree..." />
        )}

        {error && !loading && (
          <div className="p-6">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start space-x-3">
              <FiAlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="text-sm font-medium text-red-800">Failed to load organization tree</h3>
                <p className="text-sm text-red-700 mt-1">{error}</p>
                <button
                  onClick={handleRefresh}
                  className="mt-3 text-sm font-medium text-red-800 hover:text-red-900 underline"
                >
                  Try again
                </button>
              </div>
            </div>
          </div>
        )}

        {!loading && !error && tree.length === 0 && (
          <div className="text-center py-16">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
              <FiAlertCircle className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-1">No organization data found</h3>
            <p className="text-sm text-gray-500">
              The organization structure is empty or not yet configured.
            </p>
          </div>
        )}

        {!loading && !error && tree.length > 0 && (
          <div className="divide-y divide-gray-100">
            {tree.map((node) => (
              <OrgTreeNode key={node._id} node={node} level={0} />
            ))}
          </div>
        )}
      </div>

      {!loading && !error && tree.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0">
              <svg
                className="w-5 h-5 text-blue-600"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="flex-1 text-sm text-blue-800">
              <p className="font-medium mb-1">How to use:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Click on any employee to view their full profile</li>
                <li>Click the chevron icon to expand/collapse employees who report to that person</li>
                <li>Numbers next to names show how many employees report to that person</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrganizationTree;

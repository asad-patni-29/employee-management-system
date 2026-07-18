import React from 'react';

interface DepartmentBreakdownSkeletonProps {
  rows?: number;
}

const DepartmentBreakdownSkeleton: React.FC<DepartmentBreakdownSkeletonProps> = ({ rows = 4 }) => {
  return (
    <div className="bg-white rounded-xl shadow-md p-6 animate-pulse">
      <div className="h-6 bg-gray-200 rounded w-48 mb-4" />
      <div className="space-y-4">
        {Array.from({ length: rows }).map((_, index) => (
          <div key={index} className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="h-4 bg-gray-200 rounded w-32" />
              <div className="h-4 bg-gray-200 rounded w-20" />
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3" />
          </div>
        ))}
      </div>
    </div>
  );
};

export default DepartmentBreakdownSkeleton;

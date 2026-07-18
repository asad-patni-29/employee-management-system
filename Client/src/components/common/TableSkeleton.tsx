import React from 'react';

interface TableSkeletonProps {
  headers: string[];
  rowCount?: number;
  columnWidths?: string[];
  renderCell?: (rowIndex: number, colIndex: number) => React.ReactNode;
}

const TableSkeleton: React.FC<TableSkeletonProps> = ({
  headers,
  rowCount = 5,
  columnWidths,
  renderCell,
}) => {
  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {headers.map((header) => (
                <th
                  key={header}
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {Array.from({ length: rowCount }).map((_, rowIndex) => (
              <tr key={rowIndex} className="animate-pulse">
                {headers.map((_, colIndex) => (
                  <td key={`${rowIndex}-${colIndex}`} className="px-6 py-4 whitespace-nowrap">
                    {renderCell ? (
                      renderCell(rowIndex, colIndex)
                    ) : (
                      <div
                        className={`h-4 bg-gray-200 rounded ${columnWidths?.[colIndex] ?? 'w-full'}`}
                      />
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TableSkeleton;

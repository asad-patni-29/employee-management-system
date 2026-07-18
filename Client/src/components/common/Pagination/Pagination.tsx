import React from 'react';
import ReactPaginate from 'react-paginate';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import type { PaginationMeta } from '@/types';

interface PaginationProps {
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
  showInfo?: boolean;
  itemName?: string;
}

const Pagination: React.FC<PaginationProps> = ({
  pagination,
  onPageChange,
  showInfo = true,
  itemName = 'items',
}) => {
  const handlePageClick = (selectedItem: { selected: number }) => {
    onPageChange(selectedItem.selected + 1);
  };

  const currentPage = pagination?.currentPage ?? 1;
  const totalPages = pagination?.totalPages ?? 1;
  const itemsPerPage = pagination?.itemsPerPage ?? pagination?.limit ?? 10;
  const totalItems = pagination?.totalItems ?? pagination?.totalRecords ?? 0;
  const ReactPaginateModule = ReactPaginate as typeof ReactPaginate & {
    default?: typeof ReactPaginate;
  };
  const ReactPaginateComponent = ReactPaginateModule.default ?? ReactPaginate;

  if (!pagination || totalPages <= 1) {
    return null;
  }

  const startItem = totalItems > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0;
  const endItem = totalItems > 0 ? Math.min(currentPage * itemsPerPage, totalItems) : 0;

  return (
    <div className="rounded-xl border border-gray-200 bg-white px-5 py-4 shadow-sm">
      <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
        {showInfo && (
          <div className="text-sm font-medium text-gray-600">
            Showing {startItem} to {endItem} of {totalItems} {itemName}
          </div>
        )}

        <ReactPaginateComponent
          previousLabel={
            <span className="flex items-center">
              <FiChevronLeft className="w-5 h-5" />
            </span>
          }
          nextLabel={
            <span className="flex items-center">
              <FiChevronRight className="w-5 h-5" />
            </span>
          }
          breakLabel="..."
          pageCount={totalPages}
          marginPagesDisplayed={2}
          pageRangeDisplayed={3}
          onPageChange={handlePageClick}
          forcePage={currentPage - 1}
          containerClassName="flex items-center gap-1 rounded-lg bg-gray-50 p-1 ring-1 ring-gray-200"
          pageClassName="hidden sm:flex"
          pageLinkClassName="flex h-8 min-w-8 items-center justify-center rounded-md px-2 text-sm font-semibold text-gray-700 transition hover:bg-white hover:text-gray-950 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-gray-300"
          previousClassName="flex"
          previousLinkClassName="flex h-8 w-8 items-center justify-center rounded-md text-gray-700 transition hover:bg-white hover:text-gray-950 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-gray-300"
          nextClassName="flex"
          nextLinkClassName="flex h-8 w-8 items-center justify-center rounded-md text-gray-700 transition hover:bg-white hover:text-gray-950 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-gray-300"
          breakClassName="hidden sm:flex"
          breakLinkClassName="flex h-8 min-w-8 items-center justify-center rounded-md px-2 text-sm font-semibold text-gray-400"
          activeLinkClassName="!bg-gray-950 !text-white shadow-sm hover:!bg-gray-900 hover:!text-white"
          disabledClassName="pointer-events-none"
          disabledLinkClassName="!text-gray-300 !shadow-none"
        />
      </div>
    </div>
  );
};

export default Pagination;

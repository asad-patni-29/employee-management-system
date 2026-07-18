export const normalizeEmployeeSortParams = (sortBy?: string, sortOrder?: string) => {
  const normalizedSortBy = sortBy === 'dateOfJoining' ? 'joiningDate' : sortBy;
  const supportedSortBy = normalizedSortBy === 'name' || normalizedSortBy === 'joiningDate' ? normalizedSortBy : undefined;
  const normalizedSortOrder = sortOrder === 'asc' || sortOrder === 'desc' ? sortOrder : 'desc';

  return {
    sortBy: supportedSortBy,
    sortOrder: supportedSortBy ? normalizedSortOrder : undefined,
  };
};

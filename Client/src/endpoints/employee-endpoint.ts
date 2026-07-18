const EmployeeEndpoints = {
  list: "/employees",
  getById: (id: string) => `/employees/${id}`,
  create: "/employees",
  update: (id: string) => `/employees/${id}`,
  delete: (id: string) => `/employees/${id}`,
  uploadImage: (id: string) => `/employees/${id}/image`,
};

export default EmployeeEndpoints;

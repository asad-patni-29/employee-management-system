const OrganizationEndpoints = {
  designations: "/organization/designations",
  tree: "/organization/tree",
  reportees: (id: string) => `/employees/${id}/reportees`,
  updateManager: (id: string) => `/employees/${id}/manager`,
};

export default OrganizationEndpoints;

import { EmployeeRole } from '../models/Employee.model';

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        role: EmployeeRole;
        email?: string;
        employeeId?: string;
      };
    }
  }
}

export {};

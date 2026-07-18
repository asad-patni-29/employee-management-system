

import mongoose from 'mongoose';
import Employee, { EmployeeRole, EmployeeStatus } from '../models/Employee.model';
import env from '../config/env';

const seedData = [
  {
    name: 'Maya Patel',
    email: 'maya.patel@company.com',
    phone: '+1-202-555-0132',
    password: 'Employee@123',
    department: 'Human Resources',
    designation: 'HR Manager',
    salary: 98000,
    joiningDate: new Date('2021-05-04'),
    role: EmployeeRole.HR_MANAGER,
    status: EmployeeStatus.ACTIVE,
  },
  {
    name: 'Ethan Brooks',
    email: 'ethan.brooks@company.com',
    phone: '+1-202-555-0188',
    password: 'Employee@123',
    department: 'Human Resources',
    designation: 'HR Manager',
    salary: 102000,
    joiningDate: new Date('2020-11-15'),
    role: EmployeeRole.HR_MANAGER,
    status: EmployeeStatus.ACTIVE,
  },

  {
    name: 'Alicia Chen',
    email: 'alicia.chen@company.com',
    phone: '+1-202-555-0145',
    password: 'Employee@123',
    department: 'Engineering',
    designation: 'Software Engineer',
    salary: 120000,
    joiningDate: new Date('2022-02-21'),
    role: EmployeeRole.EMPLOYEE,
    status: EmployeeStatus.ACTIVE,
    reportingManagerEmail: 'ethan.brooks@company.com',
  },
  {
    name: 'Noah Ramirez',
    email: 'noah.ramirez@company.com',
    phone: '+1-202-555-0162',
    password: 'Employee@123',
    department: 'Engineering',
    designation: 'Frontend Developer',
    salary: 110000,
    joiningDate: new Date('2023-01-09'),
    role: EmployeeRole.EMPLOYEE,
    status: EmployeeStatus.ACTIVE,
    reportingManagerEmail: 'ethan.brooks@company.com',
  },
  {
    name: 'Priya Singh',
    email: 'priya.singh@company.com',
    phone: '+1-202-555-0174',
    password: 'Employee@123',
    department: 'Engineering',
    designation: 'QA Engineer',
    salary: 95000,
    joiningDate: new Date('2023-03-18'),
    role: EmployeeRole.EMPLOYEE,
    status: EmployeeStatus.ACTIVE,
    reportingManagerEmail: 'ethan.brooks@company.com',
  },
  {
    name: 'Lucas Green',
    email: 'lucas.green@company.com',
    phone: '+1-202-555-0113',
    password: 'Employee@123',
    department: 'Engineering',
    designation: 'DevOps Engineer',
    salary: 115000,
    joiningDate: new Date('2022-10-02'),
    role: EmployeeRole.EMPLOYEE,
    status: EmployeeStatus.ACTIVE,
    reportingManagerEmail: 'ethan.brooks@company.com',
  },
  {
    name: 'Sophia Johnson',
    email: 'sophia.johnson@company.com',
    phone: '+1-202-555-0157',
    password: 'Employee@123',
    department: 'Sales',
    designation: 'Sales Representative',
    salary: 78000,
    joiningDate: new Date('2023-06-12'),
    role: EmployeeRole.EMPLOYEE,
    status: EmployeeStatus.ACTIVE,
    reportingManagerEmail: 'maya.patel@company.com',
  },
  {
    name: 'Daniel Kim',
    email: 'daniel.kim@company.com',
    phone: '+1-202-555-0199',
    password: 'Employee@123',
    department: 'Sales',
    designation: 'Account Executive',
    salary: 82000,
    joiningDate: new Date('2022-08-11'),
    role: EmployeeRole.EMPLOYEE,
    status: EmployeeStatus.ACTIVE,
    reportingManagerEmail: 'maya.patel@company.com',
  },
  {
    name: 'Olivia Garcia',
    email: 'olivia.garcia@company.com',
    phone: '+1-202-555-0118',
    password: 'Employee@123',
    department: 'Sales',
    designation: 'Client Success Specialist',
    salary: 76000,
    joiningDate: new Date('2023-04-01'),
    role: EmployeeRole.EMPLOYEE,
    status: EmployeeStatus.ACTIVE,
    reportingManagerEmail: 'maya.patel@company.com',
  },
  {
    name: 'Marcus Li',
    email: 'marcus.li@company.com',
    phone: '+1-202-555-0124',
    password: 'Employee@123',
    department: 'Marketing',
    designation: 'Marketing Specialist',
    salary: 88000,
    joiningDate: new Date('2022-12-05'),
    role: EmployeeRole.EMPLOYEE,
    status: EmployeeStatus.ACTIVE,
    reportingManagerEmail: 'maya.patel@company.com',
  },
  {
    name: 'Emma Collins',
    email: 'emma.collins@company.com',
    phone: '+1-202-555-0183',
    password: 'Employee@123',
    department: 'Marketing',
    designation: 'Content Strategist',
    salary: 90000,
    joiningDate: new Date('2023-02-26'),
    role: EmployeeRole.EMPLOYEE,
    status: EmployeeStatus.ACTIVE,
    reportingManagerEmail: 'maya.patel@company.com',
  },
  {
    name: 'Oliver Bennett',
    email: 'oliver.bennett@company.com',
    phone: '+1-202-555-0105',
    password: 'Employee@123',
    department: 'Marketing',
    designation: 'SEO Analyst',
    salary: 85000,
    joiningDate: new Date('2023-07-05'),
    role: EmployeeRole.EMPLOYEE,
    status: EmployeeStatus.INACTIVE,
    reportingManagerEmail: 'maya.patel@company.com',
  },
  {
    name: 'Hannah Torres',
    email: 'hannah.torres@company.com',
    phone: '+1-202-555-0171',
    password: 'Employee@123',
    department: 'Finance',
    designation: 'Financial Analyst',
    salary: 92000,
    joiningDate: new Date('2022-09-22'),
    role: EmployeeRole.EMPLOYEE,
    status: EmployeeStatus.ACTIVE,
    reportingManagerEmail: 'ethan.brooks@company.com',
  },
  {
    name: 'Isaac Morgan',
    email: 'isaac.morgan@company.com',
    phone: '+1-202-555-0138',
    password: 'Employee@123',
    department: 'Finance',
    designation: 'Payroll Coordinator',
    salary: 86000,
    joiningDate: new Date('2023-05-16'),
    role: EmployeeRole.EMPLOYEE,
    status: EmployeeStatus.ACTIVE,
    reportingManagerEmail: 'ethan.brooks@company.com',
  },
  {
    name: 'Zara Ahmed',
    email: 'zara.ahmed@company.com',
    phone: '+1-202-555-0178',
    password: 'Employee@123',
    department: 'Finance',
    designation: 'Accounts Payable Specialist',
    salary: 78000,
    joiningDate: new Date('2023-08-07'),
    role: EmployeeRole.EMPLOYEE,
    status: EmployeeStatus.ACTIVE,
    reportingManagerEmail: 'ethan.brooks@company.com',
  },
  {
    name: 'Noelle Park',
    email: 'noelle.park@company.com',
    phone: '+1-202-555-0190',
    password: 'Employee@123',
    department: 'Operations',
    designation: 'Operations Coordinator',
    salary: 74000,
    joiningDate: new Date('2023-09-18'),
    role: EmployeeRole.EMPLOYEE,
    status: EmployeeStatus.ACTIVE,
    reportingManagerEmail: 'maya.patel@company.com',
  },
  {
    name: 'Diego Rivera',
    email: 'diego.rivera@company.com',
    phone: '+1-202-555-0101',
    password: 'Employee@123',
    department: 'Operations',
    designation: 'Logistics Specialist',
    salary: 76000,
    joiningDate: new Date('2022-11-28'),
    role: EmployeeRole.EMPLOYEE,
    status: EmployeeStatus.INACTIVE,
    reportingManagerEmail: 'maya.patel@company.com',
  },
  {
    name: 'Nina Shah',
    email: 'nina.shah@company.com',
    phone: '+1-202-555-0142',
    password: 'Employee@123',
    department: 'Engineering',
    designation: 'UX Designer',
    salary: 105000,
    joiningDate: new Date('2023-01-30'),
    role: EmployeeRole.EMPLOYEE,
    status: EmployeeStatus.ACTIVE,
    reportingManagerEmail: 'ethan.brooks@company.com',
  },
  {
    name: 'Evelyn Torres',
    email: 'evelyn.torres@company.com',
    phone: '+1-202-555-0129',
    password: 'Employee@123',
    department: 'Sales',
    designation: 'Business Development Associate',
    salary: 79000,
    joiningDate: new Date('2023-03-08'),
    role: EmployeeRole.EMPLOYEE,
    status: EmployeeStatus.ACTIVE,
    reportingManagerEmail: 'maya.patel@company.com',
  },
  {
    name: 'Ryan Cooper',
    email: 'ryan.cooper@company.com',
    phone: '+1-202-555-0181',
    password: 'Employee@123',
    department: 'Marketing',
    designation: 'Digital Marketing Coordinator',
    salary: 84000,
    joiningDate: new Date('2023-07-12'),
    role: EmployeeRole.EMPLOYEE,
    status: EmployeeStatus.ACTIVE,
    reportingManagerEmail: 'maya.patel@company.com',
  },
];

async function seedEmployees() {
  try {
    console.log('🔄 Connecting to MongoDB...');
    await mongoose.connect(env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    const seedEmails = seedData.map((record) => record.email);

    // Clean up any existing test records for idempotent runs.
    const existingCount = await Employee.countDocuments({ email: { $in: seedEmails } });
    if (existingCount > 0) {
      console.log(`⚠️  Removing ${existingCount} existing test records before seeding.`);
      await Employee.deleteMany({ email: { $in: seedEmails } });
    }

    // Create managers first so employees can reference valid reportingManager IDs.
    const managerRecords = seedData.filter((record) => record.role === EmployeeRole.HR_MANAGER);
    const managerMap = new Map<string, mongoose.Types.ObjectId>();

    console.log(`
🧑‍💼 Seeding ${managerRecords.length} HR manager records...`);
    for (const manager of managerRecords) {
      const { reportingManagerEmail, ...managerPayload } = manager as any;
      const createdManager = await Employee.create(managerPayload);
      managerMap.set(createdManager.email, createdManager._id);
      console.log(`  ✅ Created HR manager: ${createdManager.email}`);
    }

    const employeeRecords = seedData.filter((record) => record.role === EmployeeRole.EMPLOYEE);
    console.log(`
👥 Seeding ${employeeRecords.length} employee records...`);

    for (const employee of employeeRecords) {
      const { reportingManagerEmail, ...employeePayload } = employee as any;

      if (reportingManagerEmail) {
        const managerId = managerMap.get(reportingManagerEmail);
        if (!managerId) {
          throw new Error(`Manager with email ${reportingManagerEmail} not found for ${employee.email}`);
        }
        employeePayload.reportingManager = managerId;
      }

      const createdEmployee = await Employee.create(employeePayload);
      console.log(`  ✅ Created employee: ${createdEmployee.email} (${createdEmployee.role})`);
    }

    console.log('\n🎉 Seed complete: 20 employee records inserted.');
    console.log('📌 HR managers: maya.patel@company.com, ethan.brooks@company.com');
    console.log('📌 Sample employee login: alicia.chen@company.com / Alicia@2026!');
    console.log('📌 Sample inactive employee: oliver.bennett@company.com');
  } catch (error) {
    console.error('❌ Error seeding employee data:', error);
    if (error instanceof Error) {
      console.error('Error message:', error.message);
    }
  } finally {
    await mongoose.connection.close();
    console.log('\n👋 Disconnected from MongoDB');
    process.exit(0);
  }
}

seedEmployees();

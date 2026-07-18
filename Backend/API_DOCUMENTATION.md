# Employee Management System - API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication
Most endpoints require authentication via JWT token stored in httpOnly cookie. Login to obtain token.

---

## Table of Contents
1. [Health Check](#health-check)
2. [Authentication](#authentication-endpoints)
3. [Employees](#employee-endpoints)
4. [Organization](#organization-endpoints)
5. [Dashboard](#dashboard-endpoints)
6. [Error Responses](#error-responses)

---

## Health Check

### Check API Health
```http
GET /api/health
```

**Access**: Public

**Response** (200 OK):
```json
{
  "status": "healthy",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "uptime": 12345,
  "environment": "development"
}
```

---

## Authentication Endpoints

### 1. Login
```http
POST /api/auth/login
```

**Access**: Public

**Request Body**:
```json
{
  "email": "admin@company.com",
  "password": "admin123"
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "employeeId": "EMP001",
      "name": "Admin User",
      "email": "admin@company.com",
      "phone": "1234567890",
      "department": "Management",
      "designation": "CEO",
      "salary": 100000,
      "joiningDate": "2024-01-01T00:00:00.000Z",
      "status": "active",
      "role": "super_admin",
      "reportingManager": null,
      "profileImage": {
        "url": "https://...",
        "publicId": "ems/employees/..."
      }
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "message": "Login successful"
}
```

**Notes**:
- Sets JWT token as httpOnly cookie
- Cookie name: `jwt`
- Cookie options: httpOnly, secure (production), sameSite: strict

---

### 2. Logout
```http
POST /api/auth/logout
```

**Access**: Authenticated

**Response** (200 OK):
```json
{
  "success": true,
  "data": null,
  "message": "Logout successful"
}
```

---

### 3. Get Current User (Me)
```http
GET /api/auth/me
```

**Access**: Authenticated (All roles)

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "employeeId": "EMP001",
    "name": "Current User",
    "email": "user@company.com",
    "phone": "1234567890",
    "department": "Engineering",
    "designation": "Developer",
    "salary": 75000,
    "joiningDate": "2024-01-01T00:00:00.000Z",
    "status": "active",
    "role": "employee",
    "reportingManager": {
      "_id": "...",
      "name": "Manager Name",
      "email": "manager@company.com",
      "employeeId": "EMP002",
      "designation": "Engineering Manager"
    },
    "profileImage": {
      "url": "https://...",
      "publicId": "..."
    },
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  },
  "message": "User profile retrieved successfully"
}
```

---

### 4. Update Password
```http
PUT /api/auth/password
```

**Access**: Authenticated (All roles)

**Request Body**:
```json
{
  "currentPassword": "oldpass123",
  "newPassword": "newpass123"
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "data": null,
  "message": "Password updated successfully"
}
```

**Validation**:
- `currentPassword`: Required, must match current password
- `newPassword`: Required, minimum 6 characters

---

## Employee Endpoints

### 1. Create Employee
```http
POST /api/employees
```

**Access**: Super Admin, HR Manager

**Content-Type**: `multipart/form-data`

**Request Body**:
```
name: John Doe                     (required, 2-100 chars)
email: john@company.com            (required, unique, valid email)
phone: 1234567890                  (required, 10-15 digits)
password: SecurePass123            (required, min 6 chars)
department: Engineering            (required)
designation: Software Engineer     (required)
salary: 75000                      (required, positive number)
joiningDate: 2024-01-15           (required, valid date)
status: active                     (optional, default: active)
role: employee                     (optional, default: employee)
reportingManager: <ObjectId>       (optional)
profileImage: <file>               (optional, max 2MB, images only)
```

**Response** (201 Created):
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "employeeId": "EMP001",
    "name": "John Doe",
    "email": "john@company.com",
    "phone": "1234567890",
    "department": "Engineering",
    "designation": "Software Engineer",
    "salary": 75000,
    "joiningDate": "2024-01-15T00:00:00.000Z",
    "status": "active",
    "role": "employee",
    "reportingManager": null,
    "profileImage": {
      "url": "https://res.cloudinary.com/.../ems/employees/xyz.jpg",
      "publicId": "ems/employees/xyz"
    },
    "isDeleted": false,
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  },
  "message": "Employee created successfully"
}
```

**RBAC Rules**:
- HR Manager **cannot** create `super_admin` role → 403

---

### 2. Get All Employees
```http
GET /api/employees?search=john&department=Engineering&status=active&role=employee&sortBy=name&order=asc&page=1&limit=10
```

**Access**: Authenticated (All roles)

**Query Parameters**:
- `search` (optional): Search in name or email (case-insensitive)
- `department` (optional): Exact filter by department
- `status` (optional): `active` | `inactive`
- `role` (optional): `super_admin` | `hr_manager` | `employee`
- `sortBy` (optional): `name` | `joiningDate` (default: `joiningDate`)
- `order` (optional): `asc` | `desc` (default: `desc`)
- `page` (optional): Page number (default: 1, min: 1)
- `limit` (optional): Items per page (default: 10, min: 1, max: 100)

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "data": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "employeeId": "EMP001",
        "name": "John Doe",
        "email": "john@company.com",
        "department": "Engineering",
        "designation": "Software Engineer",
        "status": "active",
        "role": "employee",
        "reportingManager": {
          "_id": "...",
          "name": "Manager Name",
          "email": "manager@company.com",
          "employeeId": "EMP002",
          "designation": "Engineering Manager"
        },
        "profileImage": {
          "url": "https://...",
          "publicId": "..."
        }
      }
    ],
    "pagination": {
      "totalRecords": 45,
      "totalPages": 5,
      "currentPage": 1,
      "limit": 10
    }
  },
  "message": "Employees retrieved successfully"
}
```

**RBAC Rules**:
- Super Admin/HR Manager: See all employees with filters
- Employee: Only see own record (all filters ignored)

---

### 3. Get Employee by ID
```http
GET /api/employees/:id
```

**Access**: Authenticated (All roles)

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "employeeId": "EMP001",
    "name": "John Doe",
    "email": "john@company.com",
    "phone": "1234567890",
    "department": "Engineering",
    "designation": "Software Engineer",
    "salary": 75000,
    "joiningDate": "2024-01-15T00:00:00.000Z",
    "status": "active",
    "role": "employee",
    "reportingManager": {
      "_id": "...",
      "name": "Manager Name",
      "email": "manager@company.com",
      "employeeId": "EMP002",
      "designation": "Engineering Manager",
      "department": "Engineering"
    },
    "profileImage": {
      "url": "https://...",
      "publicId": "..."
    },
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  },
  "message": "Employee retrieved successfully"
}
```

**RBAC Rules**:
- Super Admin/HR Manager: Can view any employee
- Employee: Can only view own profile → 403 for others

---

### 4. Update Employee
```http
PUT /api/employees/:id
```

**Access**: Authenticated (All roles with restrictions)

**Content-Type**: `multipart/form-data`

**Request Body** (all fields optional):
```
name: John Updated
email: john.updated@company.com
phone: 0987654321
password: NewPass123
department: Sales
designation: Sales Manager
salary: 85000
joiningDate: 2024-02-01
status: inactive
role: hr_manager
reportingManager: <ObjectId>
profileImage: <file>
```

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Updated",
    // ... all employee fields
  },
  "message": "Employee updated successfully"
}
```

**RBAC Rules**:

| Field | Super Admin | HR Manager | Employee |
|-------|-------------|------------|----------|
| name | ✅ | ✅ | ✅ |
| phone | ✅ | ✅ | ✅ |
| profileImage | ✅ | ✅ | ✅ |
| email | ✅ | ✅ | ❌ 403 |
| password | ✅ | ✅ | ❌ 403 |
| department | ✅ | ✅ | ❌ 403 |
| designation | ✅ | ✅ | ❌ 403 |
| salary | ✅ | ✅ | ❌ 403 |
| joiningDate | ✅ | ✅ | ❌ 403 |
| status | ✅ | ✅ | ❌ 403 |
| reportingManager | ✅ | ✅ | ❌ 403 |
| role | ✅ | ❌ 403 | ❌ 403 |

**Additional Restrictions**:
- HR Manager **cannot** modify `super_admin` accounts → 403
- HR Manager **cannot** change `role` field → 403
- Employee **can only** update own record → 403 for others
- Employee trying to update forbidden fields → 403 with message: `"You are not authorized to update: salary, role"`

**Image Upload**:
- When new `profileImage` uploaded, old image automatically deleted from Cloudinary
- When no `profileImage` field sent, existing image preserved

---

### 5. Delete Employee (Soft Delete)
```http
DELETE /api/employees/:id
```

**Access**: Super Admin only

**Response** (200 OK):
```json
{
  "success": true,
  "data": null,
  "message": "Employee deleted successfully"
}
```

**RBAC Rules**:
- Super Admin: Can delete any employee (except self)
- HR Manager: **Cannot** delete → 403 (route protected by authorize middleware)
- Employee: **Cannot** delete → 403

**Behavior**:
- Soft delete: Sets `isDeleted: true` and `status: inactive`
- Cannot delete own account → 400

---

### 6. Get Employee Statistics
```http
GET /api/employees/stats
```

**Access**: Super Admin, HR Manager

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "total": 45,
    "active": 38,
    "inactive": 7,
    "byRole": {
      "superAdmin": 2,
      "hrManager": 5,
      "employee": 38
    },
    "byDepartment": [
      { "department": "Engineering", "count": 15 },
      { "department": "Sales", "count": 12 },
      { "department": "HR", "count": 8 }
    ]
  },
  "message": "Statistics retrieved successfully"
}
```

---

### 7. Assign/Change Reporting Manager
```http
PATCH /api/employees/:id/manager
```

**Access**: Super Admin, HR Manager

**Request Body**:
```json
{
  "reportingManager": "507f1f77bcf86cd799439012"  // or null to remove
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "reportingManager": {
      "_id": "507f1f77bcf86cd799439012",
      "name": "Manager Name",
      "email": "manager@company.com",
      "employeeId": "EMP002",
      "designation": "Engineering Manager",
      "department": "Engineering"
    }
  },
  "message": "Reporting manager assigned successfully"
}
```

**RBAC Rules**:
- HR Manager **cannot** modify `super_admin` accounts → 403

**Validation**:
- Prevents circular reporting relationships → 400
- Employee cannot be their own manager → 400
- Validates manager exists → 404

---

### 8. Get Direct Reports (Reportees)
```http
GET /api/employees/:id/reportees
```

**Access**: Authenticated (All roles)

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "manager": {
      "id": "507f1f77bcf86cd799439011",
      "name": "Manager Name",
      "employeeId": "EMP001",
      "designation": "Engineering Manager"
    },
    "reportees": [
      {
        "_id": "...",
        "name": "Employee 1",
        "employeeId": "EMP003",
        "designation": "Developer",
        "department": "Engineering",
        "status": "active",
        "email": "emp1@company.com",
        "phone": "1234567890",
        "role": "employee"
      }
    ],
    "count": 5
  },
  "message": "Direct reports retrieved successfully"
}
```

**RBAC Rules**:
- Super Admin/HR Manager: Can view any employee's reportees
- Employee: Can only view own reportees → 403 for others

---

## Organization Endpoints

### 1. Get Organization Tree
```http
GET /api/organization/tree
```

**Access**: Super Admin, HR Manager

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "tree": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "name": "CEO Name",
        "employeeId": "EMP001",
        "designation": "CEO",
        "department": "Management",
        "email": "ceo@company.com",
        "status": "active",
        "role": "super_admin",
        "children": [
          {
            "_id": "...",
            "name": "Department Head",
            "employeeId": "EMP002",
            "designation": "VP Engineering",
            "department": "Engineering",
            "email": "vp@company.com",
            "status": "active",
            "role": "hr_manager",
            "children": [
              // ... nested employees
            ]
          }
        ]
      }
    ],
    "stats": {
      "totalEmployees": 45,
      "rootNodes": 2,
      "departments": 5
    }
  },
  "message": "Organization tree retrieved successfully"
}
```

**Notes**:
- Returns nested hierarchy starting from employees with no manager
- Children sorted by name
- Built using efficient in-memory algorithm

---

### 2. Get Department Tree
```http
GET /api/organization/tree/:department
```

**Access**: Super Admin, HR Manager

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "department": "Engineering",
    "tree": [
      {
        "_id": "...",
        "name": "VP Engineering",
        "employeeId": "EMP002",
        "designation": "VP Engineering",
        "department": "Engineering",
        "email": "vp@company.com",
        "status": "active",
        "role": "hr_manager",
        "children": [
          // ... nested employees in Engineering
        ]
      }
    ],
    "employeeCount": 15
  },
  "message": "Department tree retrieved successfully"
}
```

---

### 3. Get Reporting Chain
```http
GET /api/organization/chain/:id
```

**Access**: Authenticated (All roles)

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "employee": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "employeeId": "EMP003",
      "designation": "Developer",
      "department": "Engineering",
      "email": "john@company.com",
      "role": "employee"
    },
    "chain": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "name": "John Doe",
        "employeeId": "EMP003",
        "designation": "Developer",
        "department": "Engineering",
        "email": "john@company.com",
        "role": "employee"
      },
      {
        "_id": "...",
        "name": "Team Lead",
        "employeeId": "EMP002",
        "designation": "Team Lead",
        "department": "Engineering",
        "email": "lead@company.com",
        "role": "employee"
      },
      {
        "_id": "...",
        "name": "VP Engineering",
        "employeeId": "EMP001",
        "designation": "VP",
        "department": "Engineering",
        "email": "vp@company.com",
        "role": "hr_manager"
      }
    ],
    "levels": 2
  },
  "message": "Reporting chain retrieved successfully"
}
```

**RBAC Rules**:
- Super Admin/HR Manager: Can view any employee's chain
- Employee: Can only view own chain → 403 for others

---

## Dashboard Endpoints

### 1. Get Dashboard Statistics
```http
GET /api/dashboard/stats
```

**Access**: Super Admin, HR Manager

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "totalEmployees": 45,
    "activeEmployees": 38,
    "inactiveEmployees": 7,
    "departmentCount": [
      { "department": "Engineering", "count": 15 },
      { "department": "Sales", "count": 12 },
      { "department": "HR", "count": 8 },
      { "department": "Marketing", "count": 6 },
      { "department": "Finance", "count": 4 }
    ]
  },
  "message": "Dashboard statistics retrieved successfully"
}
```

**RBAC Rules**:
- Employee: **Cannot** access → 403

**Implementation**:
- Uses MongoDB aggregation for efficiency
- Runs queries in parallel with `Promise.all()`
- Department counts sorted by count descending

---

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Validation error message"
}
```

**Causes**:
- Missing required fields
- Invalid data format
- Invalid ObjectId format
- File too large (>2MB)
- Invalid file type

---

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Not authorized, no token provided"
}
```

**Causes**:
- No JWT token in cookie
- Invalid token
- Token expired
- Wrong email/password

---

### 403 Forbidden
```json
{
  "success": false,
  "message": "You are not authorized to update: salary, role"
}
```

**Causes**:
- HR Manager trying to delete employee
- HR Manager trying to modify super_admin
- HR Manager trying to change role field
- HR Manager trying to assign super_admin role
- Employee trying to view another employee's record
- Employee trying to update forbidden fields
- Employee trying to access dashboard

---

### 404 Not Found
```json
{
  "success": false,
  "message": "Employee not found"
}
```

**Causes**:
- Resource doesn't exist
- Resource is soft-deleted

---

### 409 Conflict
```json
{
  "success": false,
  "message": "Duplicate value for field: email"
}
```

**Causes**:
- Email already registered
- Duplicate unique field (MongoDB 11000 error)

---

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Internal Server Error"
}
```

**Causes**:
- Unexpected server error
- Database connection issues
- Cloudinary upload failures

**Development Mode**:
In development, error responses include stack trace:
```json
{
  "success": false,
  "message": "Error message",
  "stack": "Error stack trace...",
  "type": "ErrorName"
}
```

---

## Role-Based Access Control (RBAC) Summary

### Super Admin (`super_admin`)
- ✅ Create any employee (including super_admin)
- ✅ View all employees
- ✅ Update any field on any employee
- ✅ Delete any employee
- ✅ Assign/change reporting managers
- ✅ View organization tree
- ✅ View dashboard statistics

### HR Manager (`hr_manager`)
- ✅ Create employees (except super_admin) → 403 if role=super_admin
- ✅ View all employees
- ✅ Update most fields (except role) → 403 if changing role
- ❌ Cannot modify super_admin accounts → 403
- ❌ Cannot delete employees → 403 (route protected)
- ✅ Assign/change reporting managers (except super_admin)
- ✅ View organization tree
- ✅ View dashboard statistics

### Employee (`employee`)
- ❌ Cannot create employees → 403
- ✅ View only own record
- ✅ Update own record (name, phone, profileImage only)
- ❌ Cannot update salary, role, department, etc. → 403 with field list
- ❌ Cannot view other employees → 403
- ❌ Cannot delete employees → 403
- ❌ Cannot view organization tree → 403
- ❌ Cannot view dashboard → 403
- ✅ View own reportees
- ✅ View own reporting chain

---

## File Upload

### Profile Image Upload

**Supported Operations**:
- Upload during employee creation (POST)
- Upload during employee update (PUT)

**File Restrictions**:
- **Max Size**: 2MB
- **Allowed Types**: image/jpeg, image/jpg, image/png, image/gif, image/webp
- **Field Name**: `profileImage`

**Automatic Processing**:
- Uploaded to Cloudinary folder: `ems/employees`
- Max dimensions: 500x500 (aspect ratio maintained)
- Auto quality optimization
- Auto format (WebP for supported browsers)

**Old Image Handling**:
- When uploading new image during update, old image automatically deleted from Cloudinary
- Prevents orphaned images in cloud storage

**Request Example**:
```bash
curl -X POST http://localhost:5000/api/employees \
  -b cookies.txt \
  -F "name=John Doe" \
  -F "email=john@company.com" \
  -F "phone=1234567890" \
  -F "password=secure123" \
  -F "department=Engineering" \
  -F "designation=Developer" \
  -F "salary=75000" \
  -F "joiningDate=2024-01-15" \
  -F "profileImage=@/path/to/image.jpg"
```

---

## Notes

### Pagination
- Default page: 1
- Default limit: 10
- Max limit: 100
- Invalid values normalized (page < 1 → 1, limit > 100 → 100)

### Soft Delete
- Deleted employees set `isDeleted: true`
- Excluded from all queries via `{ isDeleted: false }` filter
- Data retained in database

### Password Security
- Passwords hashed using bcrypt before storage
- Never returned in responses (excluded with `.select('-password')`)
- Only included when explicitly needed (login, password update)

### JWT Cookies
- Cookie name: `jwt`
- httpOnly: true (not accessible via JavaScript)
- secure: true (production only, HTTPS only)
- sameSite: 'strict' (CSRF protection)
- Path: '/'
- Expiration: 7 days (configurable via JWT_EXPIRES_IN)

### Cloudinary
- Images stored in folder: `ems/employees`
- Public IDs saved in database for deletion
- Secure URLs (HTTPS) returned in responses

---

## Testing

### Postman Collection
Import the provided Postman collection for easy testing.

### cURL Examples
See individual endpoint documentation above.

### Authentication Flow
1. Login to obtain JWT cookie
2. Cookie automatically sent with subsequent requests
3. Logout to clear cookie

---

## Environment Variables

Required:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://...
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CORS_ORIGIN=http://localhost:3000
```

---

**API Version**: 1.0.0  
**Last Updated**: 2024  
**Status**: ✅ Production Ready

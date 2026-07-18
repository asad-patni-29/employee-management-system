interface ValidationError {
  field: string;
  message: string;
}

interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const isValidPhone = (phone: string): boolean => {
  const digitsOnly = phone.replace(/\D/g, "");

  return digitsOnly.length >= 10 && digitsOnly.length <= 15;
};

export const isValidSalary = (salary: number): boolean => {
  return typeof salary === "number" && salary > 0 && !isNaN(salary);
};

export const isRequiredString = (value: any): boolean => {
  return typeof value === "string" && value.trim().length > 0;
};

export const isValidDate = (date: any): boolean => {
  const parsedDate = new Date(date);
  return parsedDate instanceof Date && !isNaN(parsedDate.getTime());
};

export const validateCreateEmployee = (data: any): ValidationResult => {
  const errors: ValidationError[] = [];

  if (data.firstName || data.lastName) {
    if (!isRequiredString(data.firstName)) {
      errors.push({
        field: "firstName",
        message: "First name is required and must be a non-empty string",
      });
    } else if (data.firstName.trim().length < 2) {
      errors.push({
        field: "firstName",
        message: "First name must be at least 2 characters long",
      });
    }

    if (!isRequiredString(data.lastName)) {
      errors.push({
        field: "lastName",
        message: "Last name is required and must be a non-empty string",
      });
    } else if (data.lastName.trim().length < 2) {
      errors.push({
        field: "lastName",
        message: "Last name must be at least 2 characters long",
      });
    }

    // Check combined length
    if (data.firstName && data.lastName) {
      const fullName = `${data.firstName.trim()} ${data.lastName.trim()}`;
      if (fullName.length > 100) {
        errors.push({
          field: "name",
          message: "Full name cannot exceed 100 characters",
        });
      }
    }
  } else if (data.name) {
    if (!isRequiredString(data.name)) {
      errors.push({
        field: "name",
        message: "Name is required and must be a non-empty string",
      });
    } else if (data.name.trim().length < 2) {
      errors.push({
        field: "name",
        message: "Name must be at least 2 characters long",
      });
    } else if (data.name.trim().length > 100) {
      errors.push({
        field: "name",
        message: "Name cannot exceed 100 characters",
      });
    }
  } else {
    errors.push({
      field: "name",
      message: "Name or firstName/lastName is required",
    });
  }

  // Email validation
  if (!isRequiredString(data.email)) {
    errors.push({
      field: "email",
      message: "Email is required",
    });
  } else if (!isValidEmail(data.email)) {
    errors.push({
      field: "email",
      message: "Invalid email format",
    });
  }

  // Phone validation
  if (!isRequiredString(data.phone)) {
    errors.push({
      field: "phone",
      message: "Phone number is required",
    });
  } else if (!isValidPhone(data.phone)) {
    errors.push({
      field: "phone",
      message: "Invalid phone format. Must be 10-15 digits",
    });
  }

  // Password validation (required for creation)
  if (!isRequiredString(data.password)) {
    errors.push({
      field: "password",
      message: "Password is required",
    });
  } else if (data.password.length < 6) {
    errors.push({
      field: "password",
      message: "Password must be at least 6 characters long",
    });
  }

  // Department validation
  if (!isRequiredString(data.department)) {
    errors.push({
      field: "department",
      message: "Department is required",
    });
  }

  // Designation validation
  if (!isRequiredString(data.designation)) {
    errors.push({
      field: "designation",
      message: "Designation is required",
    });
  }

  // Salary validation
  if (data.salary === undefined || data.salary === null) {
    errors.push({
      field: "salary",
      message: "Salary is required",
    });
  } else if (!isValidSalary(data.salary)) {
    errors.push({
      field: "salary",
      message: "Salary must be a positive number",
    });
  }

  // Joining date validation
  if (!data.joiningDate) {
    errors.push({
      field: "joiningDate",
      message: "Joining date is required",
    });
  } else if (!isValidDate(data.joiningDate)) {
    errors.push({
      field: "joiningDate",
      message: "Invalid date format",
    });
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const validateUpdateEmployee = (data: any): ValidationResult => {
  const errors: ValidationError[] = [];

  if (data.name !== undefined) {
    if (!isRequiredString(data.name)) {
      errors.push({
        field: "name",
        message: "Name must be a non-empty string",
      });
    } else if (data.name.trim().length < 2) {
      errors.push({
        field: "name",
        message: "Name must be at least 2 characters long",
      });
    } else if (data.name.trim().length > 100) {
      errors.push({
        field: "name",
        message: "Name cannot exceed 100 characters",
      });
    }
  }

  if (data.firstName !== undefined) {
    if (!isRequiredString(data.firstName)) {
      errors.push({
        field: "firstName",
        message: "First name must be a non-empty string",
      });
    } else if (data.firstName.trim().length < 2) {
      errors.push({
        field: "firstName",
        message: "First name must be at least 2 characters long",
      });
    }
  }

  // Validate lastName if provided
  if (data.lastName !== undefined) {
    if (!isRequiredString(data.lastName)) {
      errors.push({
        field: "lastName",
        message: "Last name must be a non-empty string",
      });
    } else if (data.lastName.trim().length < 2) {
      errors.push({
        field: "lastName",
        message: "Last name must be at least 2 characters long",
      });
    }
  }

  if (data.email !== undefined) {
    if (!isRequiredString(data.email)) {
      errors.push({
        field: "email",
        message: "Email must be a non-empty string",
      });
    } else if (!isValidEmail(data.email)) {
      errors.push({
        field: "email",
        message: "Invalid email format",
      });
    }
  }

  if (data.phone !== undefined) {
    if (!isRequiredString(data.phone)) {
      errors.push({
        field: "phone",
        message: "Phone must be a non-empty string",
      });
    } else if (!isValidPhone(data.phone)) {
      errors.push({
        field: "phone",
        message: "Invalid phone format. Must be 10-15 digits",
      });
    }
  }

  if (data.password !== undefined) {
    if (!isRequiredString(data.password)) {
      errors.push({
        field: "password",
        message: "Password must be a non-empty string",
      });
    } else if (data.password.length < 6) {
      errors.push({
        field: "password",
        message: "Password must be at least 6 characters long",
      });
    }
  }

  if (data.department !== undefined && !isRequiredString(data.department)) {
    errors.push({
      field: "department",
      message: "Department must be a non-empty string",
    });
  }

  if (data.designation !== undefined && !isRequiredString(data.designation)) {
    errors.push({
      field: "designation",
      message: "Designation must be a non-empty string",
    });
  }

  if (data.salary !== undefined && !isValidSalary(data.salary)) {
    errors.push({
      field: "salary",
      message: "Salary must be a positive number",
    });
  }

  if (data.joiningDate !== undefined && !isValidDate(data.joiningDate)) {
    errors.push({
      field: "joiningDate",
      message: "Invalid date format",
    });
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const formatValidationErrors = (errors: ValidationError[]): string => {
  return errors.map((err) => `${err.field}: ${err.message}`).join("; ");
};

import mongoose, { Schema, Document, Model } from "mongoose";
import bcrypt from "bcryptjs";

export enum EmployeeStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
}

export enum EmployeeRole {
  SUPER_ADMIN = "super_admin",
  HR_MANAGER = "hr_manager",
  EMPLOYEE = "employee",
}

export interface ICloudinaryImage {
  url: string;
  publicId: string;
}

export interface IEmployee extends Document {
  employeeId: string;
  name: string;
  firstName?: string;
  lastName?: string;
  email: string;
  phone: string;
  password: string;
  department: string;
  designation: string;
  salary: number;
  joiningDate: Date;
  status: EmployeeStatus;
  role: EmployeeRole;
  reportingManager?: mongoose.Types.ObjectId;
  profileImage?: ICloudinaryImage;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;

  comparePassword(candidatePassword: string): Promise<boolean>;
}

interface IEmployeeModel extends Model<IEmployee> {
  generateEmployeeId(): Promise<string>;
}

const employeeSchema = new Schema<IEmployee, IEmployeeModel>(
  {
    employeeId: {
      type: String,
      unique: true,
      trim: true,
      uppercase: true,
    },
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters long"],
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please provide a valid email address",
      ],
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
      match: [/^[\d\s\-\+\(\)]+$/, "Please provide a valid phone number"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters long"],
      select: false, // Don't return password by default
    },
    department: {
      type: String,
      required: [true, "Department is required"],
      trim: true,
    },
    designation: {
      type: String,
      required: [true, "Designation is required"],
      trim: true,
    },
    salary: {
      type: Number,
      required: [true, "Salary is required"],
      min: [0, "Salary cannot be negative"],
    },
    joiningDate: {
      type: Date,
      required: [true, "Joining date is required"],
      default: Date.now,
    },
    status: {
      type: String,
      enum: {
        values: Object.values(EmployeeStatus),
        message: "Status must be either active or inactive",
      },
      default: EmployeeStatus.ACTIVE,
    },
    role: {
      type: String,
      enum: {
        values: Object.values(EmployeeRole),
        message: "Role must be super_admin, hr_manager, or employee",
      },
      default: EmployeeRole.EMPLOYEE,
    },
    reportingManager: {
      type: Schema.Types.ObjectId,
      ref: "Employee",
      default: null,
    },
    profileImage: {
      url: {
        type: String,
        default: "",
      },
      publicId: {
        type: String,
        default: "",
      },
    },
    isDeleted: {
      type: Boolean,
      default: false,
      select: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: function (_doc, ret) {
        const obj = ret as any;
        delete obj.__v;
        delete obj.password;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
    },
  },
);

employeeSchema.index({ email: 1 });
employeeSchema.index({ employeeId: 1 });
employeeSchema.index({ department: 1 });
employeeSchema.index({ status: 1 });
employeeSchema.index({ role: 1 });
employeeSchema.index({ isDeleted: 1 });
employeeSchema.index({ department: 1, status: 1 }); // Compound index for filtering
employeeSchema.index({ reportingManager: 1 }); // For hierarchical queries

employeeSchema.virtual("firstName").get(function () {
  return this.name?.trim().split(/\s+/)[0] || "";
});

employeeSchema.virtual("lastName").get(function () {
  const nameParts = this.name?.trim().split(/\s+/) || [];
  return nameParts.slice(1).join(" ");
});

employeeSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

employeeSchema.pre("save", async function () {
  if (this.isNew && !this.employeeId) {
    this.employeeId = await (
      this.constructor as IEmployeeModel
    ).generateEmployeeId();
  }
});

employeeSchema.methods.comparePassword = async function (
  candidatePassword: string,
): Promise<boolean> {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    throw new Error("Error comparing passwords");
  }
};

employeeSchema.statics.generateEmployeeId = async function (): Promise<string> {
  const lastEmployee = await this.findOne(
    {},
    { employeeId: 1 },
    { sort: { employeeId: -1 } },
  );

  if (!lastEmployee || !lastEmployee.employeeId) {
    return "EMP0001";
  }

  const lastId = lastEmployee.employeeId;
  const numericPart = parseInt(lastId.replace("EMP", ""), 10);
  const nextNumber = numericPart + 1;

  return `EMP${nextNumber.toString().padStart(4, "0")}`;
};

employeeSchema.virtual("manager", {
  ref: "Employee",
  localField: "reportingManager",
  foreignField: "_id",
  justOne: true,
});

const Employee = mongoose.model<IEmployee, IEmployeeModel>(
  "Employee",
  employeeSchema,
);

export default Employee;

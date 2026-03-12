export interface Employee {
  id: string;
  employeeId: string;
  fullName: string;
  email: string;
  department: string;
  createdAt: string;
}

export interface Attendance {
  id: string;
  employeeId: string;
  date: string;
  status: "Present" | "Absent";
  employee?: Employee;
}

export interface ApiError {
  error: string;
  code?: string;
}

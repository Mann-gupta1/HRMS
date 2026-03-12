import { Router } from "express";
import { body, param, query } from "express-validator";
import {
  markAttendance,
  getAttendanceByEmployee,
  getAttendanceRecords,
} from "../controllers/attendance";
import { validate } from "../middleware/validate";

export const attendanceRoutes = Router();

const markValidation = [
  body("employeeId").trim().notEmpty().withMessage("Employee ID is required"),
  body("date")
    .notEmpty()
    .withMessage("Date is required")
    .isISO8601()
    .withMessage("Invalid date format (use ISO 8601)"),
  body("status")
    .isIn(["Present", "Absent"])
    .withMessage("Status must be Present or Absent"),
];

attendanceRoutes.post("/", markValidation, validate, markAttendance);
attendanceRoutes.get(
  "/employee/:employeeId",
  param("employeeId").notEmpty(),
  query("from").optional().isISO8601(),
  query("to").optional().isISO8601(),
  validate,
  getAttendanceByEmployee
);
attendanceRoutes.get("/", getAttendanceRecords);

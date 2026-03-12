import { Router } from "express";
import { body, param } from "express-validator";
import { createEmployee, getEmployees, deleteEmployee } from "../controllers/employees";
import { validate } from "../middleware/validate";

export const employeeRoutes = Router();

const createValidation = [
  body("employeeId").trim().notEmpty().withMessage("Employee ID is required"),
  body("fullName").trim().notEmpty().withMessage("Full name is required"),
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Invalid email format"),
  body("department").trim().notEmpty().withMessage("Department is required"),
];

employeeRoutes.post("/", createValidation, validate, createEmployee);
employeeRoutes.get("/", getEmployees);
employeeRoutes.delete("/:id", param("id").notEmpty(), validate, deleteEmployee);

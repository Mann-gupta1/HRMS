import { Request, Response, NextFunction } from "express";
import { prisma } from "../lib/prisma";
import { AppError } from "../middleware/errorHandler";
import { Prisma } from "@prisma/client";

export async function createEmployee(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { employeeId, fullName, email, department } = req.body;
    const employee = await prisma.employee.create({
      data: {
        employeeId: String(employeeId).trim(),
        fullName: String(fullName).trim(),
        email: String(email).trim().toLowerCase(),
        department: String(department).trim(),
      },
    });
    res.status(201).json(employee);
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      const target = (e.meta?.target as string[])?.[0] ?? "field";
      next(
        new AppError(
          409,
          `An employee with this ${target === "employeeId" ? "Employee ID" : "email"} already exists.`,
          "DUPLICATE_EMPLOYEE"
        )
      );
      return;
    }
    next(e);
  }
}

export async function getEmployees(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const employees = await prisma.employee.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.json(employees);
  } catch (e) {
    next(e);
  }
}

export async function deleteEmployee(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    await prisma.employee.delete({
      where: { id },
    });
    res.status(204).send();
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2025") {
      next(new AppError(404, "Employee not found", "NOT_FOUND"));
      return;
    }
    next(e);
  }
}

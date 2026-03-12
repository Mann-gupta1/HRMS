import { Request, Response, NextFunction } from "express";
import { prisma } from "../lib/prisma";
import { AppError } from "../middleware/errorHandler";
import { Prisma } from "@prisma/client";

function toDateOnly(d: Date): Date {
  const x = new Date(d);
  x.setUTCHours(0, 0, 0, 0);
  return x;
}

export async function markAttendance(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { employeeId, date, status } = req.body;
    const employee = await prisma.employee.findFirst({
      where: { employeeId: String(employeeId).trim() },
    });
    if (!employee) {
      next(new AppError(404, "Employee not found", "NOT_FOUND"));
      return;
    }
    const dateObj = new Date(date);
    const dateOnly = toDateOnly(dateObj);

    const record = await prisma.attendance.upsert({
      where: {
        employeeId_date: {
          employeeId: employee.id,
          date: dateOnly,
        },
      },
      create: {
        employeeId: employee.id,
        date: dateOnly,
        status: String(status),
      },
      update: { status: String(status) },
      include: { employee: true },
    });
    res.status(201).json(record);
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2025") {
      next(new AppError(404, "Employee not found", "NOT_FOUND"));
      return;
    }
    next(e);
  }
}

export async function getAttendanceByEmployee(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { employeeId } = req.params;
    const from = req.query.from as string | undefined;
    const to = req.query.to as string | undefined;

    const employee = await prisma.employee.findFirst({
      where: { employeeId },
    });
    if (!employee) {
      next(new AppError(404, "Employee not found", "NOT_FOUND"));
      return;
    }

    const where: Prisma.AttendanceWhereInput = { employeeId: employee.id };
    if (from || to) {
      where.date = {};
      if (from) (where.date as Prisma.DateTimeFilter).gte = toDateOnly(new Date(from));
      if (to) {
        const end = new Date(to);
        end.setUTCHours(23, 59, 59, 999);
        (where.date as Prisma.DateTimeFilter).lte = end;
      }
    }

    const records = await prisma.attendance.findMany({
      where,
      orderBy: { date: "desc" },
    });
    res.json(records);
  } catch (e) {
    next(e);
  }
}

export async function getAttendanceRecords(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const records = await prisma.attendance.findMany({
      include: { employee: true },
      orderBy: { date: "desc" },
    });
    res.json(records);
  } catch (e) {
    next(e);
  }
}

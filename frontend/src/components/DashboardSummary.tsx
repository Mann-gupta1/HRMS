"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import styles from "./DashboardSummary.module.css";

export function DashboardSummary() {
  const [employees, setEmployees] = useState<{ id: string }[]>([]);
  const [attendance, setAttendance] = useState<{ status: string }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [emp, att] = await Promise.all([
          api.employees.list(),
          api.attendance.list(),
        ]);
        setEmployees(emp);
        setAttendance(att);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <div className={styles.wrap}>Loading summary…</div>;

  const present = attendance.filter((a) => a.status === "Present").length;
  const absent = attendance.filter((a) => a.status === "Absent").length;

  return (
    <div className={styles.wrap}>
      <div className={styles.card}>
        <span className={styles.value}>{employees.length}</span>
        <span className={styles.label}>Employees</span>
      </div>
      <div className={styles.card}>
        <span className={styles.value}>{attendance.length}</span>
        <span className={styles.label}>Attendance records</span>
      </div>
      <div className={styles.card}>
        <span className={styles.value}>{present}</span>
        <span className={styles.label}>Present</span>
      </div>
      <div className={styles.card}>
        <span className={styles.value}>{absent}</span>
        <span className={styles.label}>Absent</span>
      </div>
    </div>
  );
}

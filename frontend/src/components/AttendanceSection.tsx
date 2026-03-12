"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import type { Employee, Attendance } from "@/types";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import styles from "./AttendanceSection.module.css";

export function AttendanceSection() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    employeeId: "",
    date: new Date().toISOString().slice(0, 10),
    status: "Present" as "Present" | "Absent",
  });
  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null);
  const [employeeAttendance, setEmployeeAttendance] = useState<Attendance[]>([]);
  const [loadingAttendance, setLoadingAttendance] = useState(false);
  const [filterFrom, setFilterFrom] = useState("");
  const [filterTo, setFilterTo] = useState("");

  const loadEmployees = useCallback(async () => {
    try {
      const data = await api.employees.list();
      setEmployees(data);
    } catch {
      setError("Failed to load employees");
    }
  }, []);

  const loadAttendance = useCallback(async () => {
    try {
      const data = await api.attendance.list();
      setAttendance(data);
    } catch {
      setError("Failed to load attendance");
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        await Promise.all([loadEmployees(), loadAttendance()]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [loadEmployees, loadAttendance]);

  async function loadEmployeeAttendance(employeeId: string) {
    setSelectedEmployeeId(employeeId);
    setLoadingAttendance(true);
    try {
      const from = filterFrom || undefined;
      const to = filterTo || undefined;
      const data = await api.attendance.byEmployee(employeeId, from, to);
      setEmployeeAttendance(data);
    } catch {
      setEmployeeAttendance([]);
    } finally {
      setLoadingAttendance(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError(null);
    if (!form.employeeId.trim()) {
      setSubmitError("Select an employee.");
      return;
    }
    const dateISO = new Date(form.date + "T12:00:00Z").toISOString();
    setSubmitLoading(true);
    try {
      await api.attendance.mark({
        employeeId: form.employeeId.trim(),
        date: dateISO,
        status: form.status,
      });
      await loadAttendance();
      if (selectedEmployeeId === form.employeeId.trim()) {
        await loadEmployeeAttendance(form.employeeId.trim());
      }
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : "Failed to mark attendance");
    } finally {
      setSubmitLoading(false);
    }
  }

  if (loading) {
    return <div className={styles.state}>Loading…</div>;
  }

  if (error) {
    return (
      <div className={styles.stateError}>
        <p>{error}</p>
        <Button variant="secondary" onClick={() => { setError(null); setLoading(true); loadEmployees(); loadAttendance(); }}>Retry</Button>
      </div>
    );
  }

  return (
    <div className={styles.wrap}>
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.grid}>
          <div className={styles.field}>
            <label className={styles.label}>Employee</label>
            <select
              value={form.employeeId}
              onChange={(e) => setForm((f) => ({ ...f, employeeId: e.target.value }))}
              className={styles.select}
              required
            >
              <option value="">Select employee</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.employeeId}>
                  {emp.employeeId} – {emp.fullName}
                </option>
              ))}
            </select>
          </div>
          <Input
            label="Date"
            type="date"
            value={form.date}
            onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
            required
          />
          <div className={styles.field}>
            <label className={styles.label}>Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as "Present" | "Absent" }))}
              className={styles.select}
            >
              <option value="Present">Present</option>
              <option value="Absent">Absent</option>
            </select>
          </div>
        </div>
        {submitError && <p className={styles.formError}>{submitError}</p>}
        <Button type="submit" loading={submitLoading}>Mark Attendance</Button>
      </form>

      <div className={styles.viewSection}>
        <h3 className={styles.listTitle}>View attendance by employee</h3>
        <div className={styles.filterRow}>
          <Input
            label="From (optional)"
            type="date"
            value={filterFrom}
            onChange={(e) => setFilterFrom(e.target.value)}
          />
          <Input
            label="To (optional)"
            type="date"
            value={filterTo}
            onChange={(e) => setFilterTo(e.target.value)}
          />
          <div className={styles.actions}>
            <label className={styles.label}>&nbsp;</label>
            <div className={styles.btnGroup}>
              {employees.map((emp) => (
                <Button
                  key={emp.id}
                  variant={selectedEmployeeId === emp.employeeId ? "primary" : "secondary"}
                  onClick={() => loadEmployeeAttendance(emp.employeeId)}
                >
                  {emp.employeeId}
                </Button>
              ))}
            </div>
          </div>
        </div>
        {selectedEmployeeId && (
          <div className={styles.employeeAttendance}>
            {loadingAttendance ? (
              <p className={styles.muted}>Loading…</p>
            ) : employeeAttendance.length === 0 ? (
              <p className={styles.muted}>No attendance records for this employee in the selected range.</p>
            ) : (
              <>
                <p className={styles.summary}>
                  Total present days: <strong>{employeeAttendance.filter((a) => a.status === "Present").length}</strong>
                  {employeeAttendance.some((a) => a.status === "Absent") && (
                    <> · Absent: <strong>{employeeAttendance.filter((a) => a.status === "Absent").length}</strong></>
                  )}
                </p>
                <ul className={styles.attList}>
                  {employeeAttendance.map((a) => (
                    <li key={a.id} className={styles.attRow}>
                      <span>{new Date(a.date).toLocaleDateString()}</span>
                      <span className={a.status === "Present" ? styles.present : styles.absent}>{a.status}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        )}
      </div>

      <div className={styles.allSection}>
        <h3 className={styles.listTitle}>All attendance records</h3>
        {attendance.length === 0 ? (
          <div className={styles.empty}>No attendance records yet.</div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {attendance.map((a) => (
                  <tr key={a.id}>
                    <td>{(a as Attendance & { employee?: Employee }).employee ? `${(a as Attendance & { employee?: Employee }).employee!.employeeId} – ${(a as Attendance & { employee?: Employee }).employee!.fullName}` : a.employeeId}</td>
                    <td>{new Date(a.date).toLocaleDateString()}</td>
                    <td>
                      <span className={a.status === "Present" ? styles.present : styles.absent}>{a.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import type { Employee } from "@/types";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import styles from "./EmployeeSection.module.css";

export function EmployeeSection() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    employeeId: "",
    fullName: "",
    email: "",
    department: "",
  });
  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.employees.list();
      setEmployees(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load employees");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError(null);
    if (!form.employeeId.trim() || !form.fullName.trim() || !form.email.trim() || !form.department.trim()) {
      setSubmitError("All fields are required.");
      return;
    }
    setSubmitLoading(true);
    try {
      await api.employees.create({
        employeeId: form.employeeId.trim(),
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        department: form.department.trim(),
      });
      setForm({ employeeId: "", fullName: "", email: "", department: "" });
      await load();
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : "Failed to add employee");
    } finally {
      setSubmitLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this employee? Attendance records will also be removed.")) return;
    setDeletingId(id);
    try {
      await api.employees.delete(id);
      await load();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Failed to delete");
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) {
    return <div className={styles.state}>Loading employees…</div>;
  }

  if (error) {
    return (
      <div className={styles.stateError}>
        <p>{error}</p>
        <Button variant="secondary" onClick={load}>Retry</Button>
      </div>
    );
  }

  return (
    <div className={styles.wrap}>
          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.grid}>
              <Input
                label="Employee ID"
                value={form.employeeId}
                onChange={(e) => setForm((f) => ({ ...f, employeeId: e.target.value }))}
                placeholder="e.g. E001"
                required
              />
              <Input
                label="Full Name"
                value={form.fullName}
                onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
                placeholder="John Doe"
                required
              />
              <Input
                label="Email"
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="john@company.com"
                required
              />
              <Input
                label="Department"
                value={form.department}
                onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
                placeholder="e.g. Engineering"
                required
              />
            </div>
            {submitError && <p className={styles.formError}>{submitError}</p>}
            <Button type="submit" loading={submitLoading}>Add Employee</Button>
          </form>

          <div className={styles.listWrap}>
            <h3 className={styles.listTitle}>All Employees</h3>
            {employees.length === 0 ? (
              <div className={styles.empty}>No employees yet. Add one above.</div>
            ) : (
              <ul className={styles.list}>
                {employees.map((emp) => (
                  <li key={emp.id} className={styles.row}>
                    <div className={styles.rowInfo}>
                      <span className={styles.empId}>{emp.employeeId}</span>
                      <span className={styles.name}>{emp.fullName}</span>
                      <span className={styles.muted}>{emp.email}</span>
                      <span className={styles.muted}>{emp.department}</span>
                    </div>
                    <Button
                      variant="danger"
                      onClick={() => handleDelete(emp.id)}
                      loading={deletingId === emp.id}
                    >
                      Delete
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
    </div>
  );
}

import Link from "next/link";
import { EmployeeSection } from "@/components/EmployeeSection";
import { AttendanceSection } from "@/components/AttendanceSection";
import { DashboardSummary } from "@/components/DashboardSummary";
import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <Link href="/" className={styles.logo}>
          HRMS Lite
        </Link>
        <p className={styles.tagline}>Employee & Attendance Management</p>
      </header>

      <main className={styles.main}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Dashboard</h2>
          <DashboardSummary />
        </section>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Employees</h2>
          <EmployeeSection />
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Attendance</h2>
          <AttendanceSection />
        </section>
      </main>

      <footer className={styles.footer}>
        <span>HRMS Lite</span> · Single admin · No authentication required
      </footer>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import {
  Users,
  WalletCards,
  FileText,
  Mail,
  ArrowRight,
} from "lucide-react";

import "./dashboard.css";

export default function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const getDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "/api/admin/dashboard"
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load dashboard"
          );
        }

        setDashboard(data.data);
      } catch (error) {
        console.error(
          "GET DASHBOARD DATA ERROR:",
          error
        );

        setError(
          error.message ||
            "Failed to load dashboard data."
        );
      } finally {
        setLoading(false);
      }
    };

    getDashboardData();
  }, []);

  return (
    <div className="dashboard-page">
      <div className="dashboard-heading">
        <div>
          <span className="dashboard-eyebrow">
            ADMINISTRATION
          </span>

          <h1>Dashboard</h1>

          <p>
            Manage employees, payroll records and
            payslips from one place.
          </p>
        </div>
      </div>

      {error && (
        <div className="dashboard-error">
          {error}
        </div>
      )}

      <div className="dashboard-stats">
        <StatCard
          icon={<Users size={20} />}
          label="Total Employees"
          value={
            loading
              ? "—"
              : dashboard?.totalEmployees ?? 0
          }
        />

        <StatCard
          icon={<WalletCards size={20} />}
          label="Payroll Records"
          value={
            loading
              ? "—"
              : dashboard?.totalPayrollRecords ?? 0
          }
        />

        <StatCard
          icon={<FileText size={20} />}
          label="Employees With Payroll"
          value={
            loading
              ? "—"
              : dashboard?.totalPayslips ?? 0
          }
        />

        <StatCard
          icon={<Mail size={20} />}
          label="Payslip Delivery"
          value="Email"
        />
      </div>

      <div className="dashboard-content-grid">
        <section className="dashboard-panel dashboard-intro">
          <div className="panel-icon">
            <FileText size={21} />
          </div>

          <div>
            <h2>Payroll management</h2>

            <p>
              View employee records, review payroll
              information and generate payslips from
              the administration portal.
            </p>
          </div>
        </section>

        <section className="dashboard-panel dashboard-action">
          <div>
            <span>QUICK ACCESS</span>

            <h2>View employees</h2>

            <p>
              Browse the employees currently stored in
              the payroll database.
            </p>
          </div>

          <a href="/admin/employees">
            <span>View Employees</span>
            <ArrowRight size={16} />
          </a>
        </section>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value }) {
  return (
    <div className="stat-card">
      <div className="stat-icon">
        {icon}
      </div>

      <div className="stat-details">
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </div>
  );
}
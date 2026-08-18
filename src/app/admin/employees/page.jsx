"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Search,
  Mail,
  Phone,
  Eye,
  Users,
  Plus,
  Upload,
  FileSpreadsheet,
  X,
  Trash2,
} from "lucide-react";

import "./employees.css";

export default function EmployeesPage() {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [importing, setImporting] = useState(false);
  const [importMessage, setImportMessage] = useState("");
  const [importError, setImportError] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);

  const [deletingEmployee, setDeletingEmployee] =
    useState(null);

  const fileInputRef = useRef(null);

  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "/api/admin/employees"
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to load employees."
        );
      }

      setEmployees(data.data || []);
    } catch (error) {
      console.error(
        "LOAD EMPLOYEES ERROR:",
        error
      );

      setError(
        error.message ||
          "Failed to load employees."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleImportButtonClick = () => {
    try {
      if (importing) {
        return;
      }

      setImportMessage("");
      setImportError("");

      fileInputRef.current?.click();
    } catch (error) {
      console.error(
        "OPEN IMPORT FILE ERROR:",
        error
      );

      setImportError(
        "Unable to open the file selector."
      );
    }
  };

  const handleFileChange = async (event) => {
    try {
      const file =
        event.target.files?.[0];

      if (!file) {
        return;
      }

      setImportMessage("");
      setImportError("");
      setSelectedFile(file);

      const fileName =
        file.name.toLowerCase();

      const allowedExtensions = [
        ".csv",
        ".xlsx",
        ".xls",
      ];

      const validFile =
        allowedExtensions.some(
          (extension) =>
            fileName.endsWith(extension)
        );

      if (!validFile) {
        throw new Error(
          "Please select a CSV, XLSX, or XLS file."
        );
      }

      await importEmployees(file);
    } catch (error) {
      console.error(
        "EMPLOYEE FILE ERROR:",
        error
      );

      setImportError(
        error.message ||
          "Failed to process the selected file."
      );

      setSelectedFile(null);
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const importEmployees = async (file) => {
    try {
      setImporting(true);
      setImportMessage("");
      setImportError("");

      const formData = new FormData();

      formData.append("file", file);

      const response = await fetch(
        "/api/admin/employees/import",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        let message =
          data.message ||
          "Failed to import employees.";

        if (
          Array.isArray(
            data.missingColumns
          ) &&
          data.missingColumns.length > 0
        ) {
          message +=
            ` Missing columns: ${data.missingColumns.join(
              ", "
            )}`;
        }

        throw new Error(message);
      }

      setImportMessage(
        data.message ||
          "Employees imported successfully."
      );

      setSelectedFile(null);

      await loadEmployees();
    } catch (error) {
      console.error(
        "IMPORT EMPLOYEES ERROR:",
        error
      );

      setImportError(
        error.message ||
          "Failed to import employees."
      );
    } finally {
      setImporting(false);
    }
  };

  const clearImportMessage = () => {
    try {
      setImportMessage("");
      setImportError("");
      setSelectedFile(null);
    } catch (error) {
      console.error(
        "CLEAR IMPORT MESSAGE ERROR:",
        error
      );
    }
  };

  const handleDeleteEmployee = async (
    employee
  ) => {
    try {
      const confirmed = window.confirm(
        `Are you sure you want to delete ${employee.empname} (#${employee.empnum})?\n\nThis will also delete the employee's payroll records. This action cannot be undone.`
      );

      if (!confirmed) {
        return;
      }

      setDeletingEmployee(employee.empnum);
      setError("");

      const response = await fetch(
        `/api/admin/employees/${employee.empnum}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            "Failed to delete employee."
        );
      }

      setEmployees((currentEmployees) =>
        currentEmployees.filter(
          (item) =>
            item.empnum !== employee.empnum
        )
      );
    } catch (error) {
      console.error(
        "DELETE EMPLOYEE ERROR:",
        error
      );

      setError(
        error.message ||
          "Failed to delete employee."
      );
    } finally {
      setDeletingEmployee(null);
    }
  };

  const filteredEmployees =
    employees.filter((employee) => {
      const searchValue =
        search.toLowerCase().trim();

      if (!searchValue) {
        return true;
      }

      return (
        employee.empnum
          ?.toLowerCase()
          .includes(searchValue) ||
        employee.empname
          ?.toLowerCase()
          .includes(searchValue) ||
        employee.email_address
          ?.toLowerCase()
          .includes(searchValue) ||
        employee.department
          ?.toLowerCase()
          .includes(searchValue) ||
        employee.job
          ?.toLowerCase()
          .includes(searchValue)
      );
    });

  return (
    <div className="employees-page">
      <div className="employees-heading">
        <div className="employees-heading-content">
          <span className="employees-eyebrow">
            MANAGEMENT
          </span>

          <h1>Employees</h1>

          <p>
            View and manage employees in the
            payroll database.
          </p>
        </div>

        <div className="employees-heading-actions">
          <div className="employee-count">
            <Users size={16} />

            <span>
              {employees.length}{" "}
              {employees.length === 1
                ? "employee"
                : "employees"}
            </span>
          </div>

          <button
            type="button"
            className="import-employee-button"
            onClick={
              handleImportButtonClick
            }
            disabled={importing}
          >
            <Upload size={16} />

            <span>
              {importing
                ? "Importing..."
                : "Import CSV / Excel"}
            </span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={handleFileChange}
            className="employee-file-input"
          />

          <Link
            href="/admin/employees/new"
            className="add-employee-button"
          >
            <Plus size={16} />

            <span>
              Add Employee
            </span>
          </Link>
        </div>
      </div>

      {(importMessage ||
        importError ||
        selectedFile) && (
        <div className="import-status-wrapper">
          {selectedFile && importing && (
            <div className="import-status importing">
              <div className="import-status-icon">
                <FileSpreadsheet size={17} />
              </div>

              <div className="import-status-content">
                <strong>
                  Importing employees
                </strong>

                <span>
                  {selectedFile.name}
                </span>
              </div>
            </div>
          )}

          {importMessage && (
            <div className="import-status success">
              <div className="import-status-icon">
                <FileSpreadsheet size={17} />
              </div>

              <div className="import-status-content">
                <strong>
                  Import successful
                </strong>

                <span>
                  {importMessage}
                </span>
              </div>

              <button
                type="button"
                onClick={
                  clearImportMessage
                }
                className="import-status-close"
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {importError && (
            <div className="import-status error">
              <div className="import-status-icon">
                <X size={17} />
              </div>

              <div className="import-status-content">
                <strong>
                  Import failed
                </strong>

                <span>
                  {importError}
                </span>
              </div>

              <button
                type="button"
                onClick={
                  clearImportMessage
                }
                className="import-status-close"
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
          )}
        </div>
      )}

      <div className="employees-toolbar">
        <div className="employee-search">
          <Search size={17} />

          <input
            type="text"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Search employee..."
          />
        </div>

        <div className="import-help">
          <FileSpreadsheet size={15} />

          <span>
            Import .csv, .xlsx or .xls files
          </span>
        </div>
      </div>

      {error && (
        <div className="employees-error">
          {error}
        </div>
      )}

      <div className="employees-table-container">
        <table className="employees-table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>Department</th>
              <th>Job</th>
              <th>Grade</th>
              <th>Contact</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan="7"
                  className="table-state"
                >
                  Loading employees...
                </td>
              </tr>
            ) : filteredEmployees.length ===
              0 ? (
              <tr>
                <td
                  colSpan="7"
                  className="table-state"
                >
                  {search
                    ? "No employees match your search."
                    : "No employees found."}
                </td>
              </tr>
            ) : (
              filteredEmployees.map(
                (employee) => (
                  <EmployeeRow
                    key={employee.empnum}
                    employee={employee}
                    deletingEmployee={
                      deletingEmployee
                    }
                    onDelete={
                      handleDeleteEmployee
                    }
                  />
                )
              )
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function EmployeeRow({
  employee,
  deletingEmployee,
  onDelete,
}) {
  const employeeInitial =
    employee.empname
      ?.trim()
      ?.charAt(0)
      ?.toUpperCase() || "?";

  const isDeleting =
    deletingEmployee === employee.empnum;

  return (
    <tr>
      <td>
        <div className="employee-info">
          <div className="employee-avatar">
            {employeeInitial}
          </div>

          <div className="employee-name">
            <strong>
              {employee.empname}
            </strong>

            <span>
              #{employee.empnum}
            </span>
          </div>
        </div>
      </td>

      <td>
        <span className="table-primary">
          {employee.department || "—"}
        </span>
      </td>

      <td>
        <span className="table-primary">
          {employee.job || "—"}
        </span>
      </td>

      <td>
        {employee.grade_description ||
          employee.grade ||
          "—"}
      </td>

      <td>
        <div className="contact-info">
          {employee.email_address && (
            <span>
              <Mail size={13} />
              {employee.email_address}
            </span>
          )}

          {employee.tel && (
            <span>
              <Phone size={13} />
              {employee.tel}
            </span>
          )}

          {!employee.email_address &&
            !employee.tel && (
              <span>—</span>
            )}
        </div>
      </td>

      <td>
        <span
          className={`status-badge ${
            employee.estatus === "A"
              ? "active"
              : "inactive"
          }`}
        >
          {employee.estatus === "A"
            ? "Active"
            : employee.estatus ||
              "Unknown"}
        </span>
      </td>

      <td>
        <div className="employee-actions">
          <Link
            href={`/admin/employees/${employee.empnum}`}
            className="employee-view-button"
            title="View employee"
          >
            <Eye size={16} />
          </Link>

          <button
            type="button"
            className="employee-delete-button"
            title="Delete employee"
            onClick={() =>
              onDelete(employee)
            }
            disabled={isDeleting}
          >
            <Trash2 size={16} />
          </button>
        </div>
      </td>
    </tr>
  );
}
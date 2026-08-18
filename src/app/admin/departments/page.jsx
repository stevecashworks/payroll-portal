"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Search,
  Building2,
  Plus,
  Eye,
  Pencil,
  Trash2,
  Loader2,
  Upload,
  FileSpreadsheet,
} from "lucide-react";

import "./departments.css";

export default function DepartmentsPage() {
  const [departments, setDepartments] =
    useState([]);

  const [search, setSearch] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  const [deletingCode, setDeletingCode] =
    useState("");

  const [importing, setImporting] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const fileInputRef =
    useRef(null);

  useEffect(() => {
    loadDepartments();
  }, []);

  const loadDepartments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "/api/admin/departments"
      );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to load departments."
        );
      }

      setDepartments(
        data.data || []
      );
    } catch (error) {
      console.error(
        "LOAD DEPARTMENTS ERROR:",
        error
      );

      setError(
        error.message ||
          "Failed to load departments."
      );
    } finally {
      setLoading(false);
    }
  };

  const openImport = () => {
    try {
      setError("");
      setSuccess("");

      fileInputRef.current?.click();
    } catch (error) {
      console.error(
        "OPEN DEPARTMENT IMPORT ERROR:",
        error
      );

      setError(
        "Unable to open the file selector."
      );
    }
  };

  const handleImport = async (
    event
  ) => {
    try {
      const file =
        event.target.files?.[0];

      if (!file) {
        return;
      }

      setImporting(true);
      setError("");
      setSuccess("");

      const fileName =
        file.name.toLowerCase();

      const validFile =
        fileName.endsWith(".csv") ||
        fileName.endsWith(".xlsx") ||
        fileName.endsWith(".xls");

      if (!validFile) {
        throw new Error(
          "Please select a CSV, XLSX or XLS file."
        );
      }

      const formData =
        new FormData();

      formData.append(
        "file",
        file
      );

      const response =
        await fetch(
          "/api/admin/departments/import",
          {
            method: "POST",
            body: formData,
          }
        );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to import departments."
        );
      }

      const summary =
        data.summary || {};

      setSuccess(
        `Import completed. ${summary.inserted || 0} inserted, ${
          summary.updated || 0
        } updated, ${
          summary.skipped || 0
        } skipped.`
      );

      if (
        data.errors &&
        data.errors.length > 0
      ) {
        console.warn(
          "DEPARTMENT IMPORT WARNINGS:",
          data.errors
        );
      }

      await loadDepartments();
    } catch (error) {
      console.error(
        "IMPORT DEPARTMENTS ERROR:",
        error
      );

      setError(
        error.message ||
          "Failed to import departments."
      );
    } finally {
      setImporting(false);

      if (
        fileInputRef.current
      ) {
        fileInputRef.current.value =
          "";
      }
    }
  };

  const handleDelete = async (
    department
  ) => {
    try {
      setError("");
      setSuccess("");

      const confirmed =
        window.confirm(
          `Are you sure you want to delete department "${department.description}" (${department.code})?`
        );

      if (!confirmed) {
        return;
      }

      setDeletingCode(
        department.code
      );

      const response =
        await fetch(
          `/api/admin/departments/${encodeURIComponent(
            department.code
          )}`,
          {
            method: "DELETE",
          }
        );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to delete department."
        );
      }

      setDepartments(
        (current) =>
          current.filter(
            (item) =>
              item.code !==
              department.code
          )
      );

      setSuccess(
        data.message ||
          "Department deleted successfully."
      );
    } catch (error) {
      console.error(
        "DELETE DEPARTMENT ERROR:",
        error
      );

      setError(
        error.message ||
          "Failed to delete department."
      );
    } finally {
      setDeletingCode("");
    }
  };

  const searchValue =
    search.toLowerCase().trim();

  const filteredDepartments =
    departments.filter(
      (department) => {
        if (!searchValue) {
          return true;
        }

        return (
          department.code
            ?.toLowerCase()
            .includes(
              searchValue
            ) ||
          department.description
            ?.toLowerCase()
            .includes(
              searchValue
            )
        );
      }
    );

  return (
    <div className="departments-page">
      <div className="departments-heading">
        <div>
          <span className="departments-eyebrow">
            MANAGEMENT
          </span>

          <h1>Departments</h1>

          <p>
            View and manage departments
            in the payroll database.
          </p>
        </div>

        <div className="departments-heading-actions">
          <div className="department-count">
            <Building2 size={16} />

            <span>
              {departments.length}{" "}
              {departments.length ===
              1
                ? "department"
                : "departments"}
            </span>
          </div>

          <button
            type="button"
            className="import-department-button"
            onClick={openImport}
            disabled={importing}
          >
            {importing ? (
              <Loader2
                size={16}
                className="department-spinner"
              />
            ) : (
              <Upload size={16} />
            )}

            <span>
              {importing
                ? "Importing..."
                : "Import CSV / Excel"}
            </span>
          </button>

          <Link
            href="/admin/departments/new"
            className="add-department-button"
          >
            <Plus size={16} />

            <span>
              Add Department
            </span>
          </Link>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,.xlsx,.xls"
        onChange={handleImport}
        style={{
          display: "none",
        }}
      />

      <div className="department-import-info">
        <FileSpreadsheet
          size={16}
        />

        <span>
          Import files must contain
          <strong> code </strong>
          and
          <strong> description </strong>
          columns.
        </span>
      </div>

      <div className="departments-toolbar">
        <div className="department-search">
          <Search size={17} />

          <input
            type="text"
            value={search}
            onChange={(event) =>
              setSearch(
                event.target.value
              )
            }
            placeholder="Search department..."
          />
        </div>
      </div>

      {error && (
        <div className="departments-alert error">
          {error}
        </div>
      )}

      {success && (
        <div className="departments-alert success">
          {success}
        </div>
      )}

      <div className="departments-table-container">
        <table className="departments-table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Department</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan="3"
                  className="department-table-state"
                >
                  <Loader2
                    size={18}
                    className="department-spinner"
                  />

                  Loading departments...
                </td>
              </tr>
            ) : filteredDepartments.length ===
              0 ? (
              <tr>
                <td
                  colSpan="3"
                  className="department-table-state"
                >
                  {search
                    ? "No departments match your search."
                    : "No departments found."}
                </td>
              </tr>
            ) : (
              filteredDepartments.map(
                (department) => (
                  <DepartmentRow
                    key={
                      department.code
                    }
                    department={
                      department
                    }
                    deletingCode={
                      deletingCode
                    }
                    onDelete={
                      handleDelete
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

function DepartmentRow({
  department,
  deletingCode,
  onDelete,
}) {
  const deleting =
    deletingCode ===
    department.code;

  return (
    <tr>
      <td>
        <span className="department-code">
          {department.code}
        </span>
      </td>

      <td>
        <div className="department-info">
          <div className="department-avatar">
            <Building2 size={17} />
          </div>

          <div>
            <strong>
              {
                department.description
              }
            </strong>

            <span>
              Department code:{" "}
              {department.code}
            </span>
          </div>
        </div>
      </td>

      <td>
        <div className="department-actions">
          {/* <Link
            href={`/admin/departments/${encodeURIComponent(
              department.code
            )}`}
            className="department-action-button view"
            title="View department"
          >
            <Eye size={16} />
          </Link> */}

          {/* <Link
            href={`/admin/departments/${encodeURIComponent(
              department.code
            )}/edit`}
            className="department-action-button edit"
            title="Edit department"
          >
            <Pencil size={16} />
          </Link> */}

          <button
            type="button"
            className="department-action-button delete"
            title="Delete department"
            disabled={deleting}
            onClick={() =>
              onDelete(
                department
              )
            }
          >
            {deleting ? (
              <Loader2
                size={16}
                className="department-spinner"
              />
            ) : (
              <Trash2 size={16} />
            )}
          </button>
        </div>
      </td>
    </tr>
  );
}
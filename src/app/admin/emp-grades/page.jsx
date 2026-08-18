"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Search,
  Award,
  Plus,
  Eye,
  Pencil,
  Trash2,
  Loader2,
  Upload,
  FileSpreadsheet,
} from "lucide-react";

import "./emp-grades.css";

export default function EmpGradesPage() {
  const [grades, setGrades] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [deletingCode, setDeletingCode] =
    useState("");
  const [importing, setImporting] =
    useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] =
    useState("");

  const fileInputRef = useRef(null);

  useEffect(() => {
    loadGrades();
  }, []);

  const loadGrades = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        "/api/admin/emp-grades"
      );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to load employee grades."
        );
      }

      setGrades(data.data || []);
    } catch (error) {
      console.error(
        "LOAD EMP GRADES ERROR:",
        error
      );

      setError(
        error.message ||
          "Failed to load employee grades."
      );
    } finally {
      setLoading(false);
    }
  };

  const openImport = () => {
    setError("");
    setSuccess("");

    fileInputRef.current?.click();
  };

  const handleImport = async (event) => {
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

      const formData = new FormData();

      formData.append("file", file);

      const response = await fetch(
        "/api/admin/emp-grades/import",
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
            "Failed to import employee grades."
        );
      }

      const summary =
        data.summary || {};

      setSuccess(
        `Import completed. ${
          summary.inserted || 0
        } inserted, ${
          summary.updated || 0
        } updated, ${
          summary.skipped || 0
        } skipped.`
      );

      await loadGrades();
    } catch (error) {
      console.error(
        "IMPORT EMP GRADES ERROR:",
        error
      );

      setError(
        error.message ||
          "Failed to import employee grades."
      );
    } finally {
      setImporting(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleDelete = async (grade) => {
    try {
      const confirmed = window.confirm(
        `Are you sure you want to delete grade "${grade.description || grade.code}" (${grade.code})?`
      );

      if (!confirmed) {
        return;
      }

      setDeletingCode(grade.code);
      setError("");
      setSuccess("");

      const response = await fetch(
        `/api/admin/emp-grades/${encodeURIComponent(
          grade.code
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
            "Failed to delete employee grade."
        );
      }

      setGrades((current) =>
        current.filter(
          (item) =>
            item.code !== grade.code
        )
      );

      setSuccess(
        data.message ||
          "Employee grade deleted successfully."
      );
    } catch (error) {
      console.error(
        "DELETE EMP GRADE ERROR:",
        error
      );

      setError(
        error.message ||
          "Failed to delete employee grade."
      );
    } finally {
      setDeletingCode("");
    }
  };

  const searchValue =
    search.toLowerCase().trim();

  const filteredGrades =
    grades.filter((grade) => {
      if (!searchValue) {
        return true;
      }

      return (
        grade.code
          ?.toLowerCase()
          .includes(searchValue) ||
        grade.description
          ?.toLowerCase()
          .includes(searchValue) ||
        String(
          grade.grade_number ?? ""
        )
          .toLowerCase()
          .includes(searchValue) ||
        grade.category
          ?.toLowerCase()
          .includes(searchValue)
      );
    });

  return (
    <div className="emp-grades-page">
      <div className="emp-grades-heading">
        <div>
          <span className="emp-grades-eyebrow">
            MANAGEMENT
          </span>

          <h1>Employee Grades</h1>

          <p>
            View and manage employee grades
            in the payroll database.
          </p>
        </div>

        <div className="emp-grades-heading-actions">
          <div className="emp-grade-count">
            <Award size={16} />

            <span>
              {grades.length}{" "}
              {grades.length === 1
                ? "grade"
                : "grades"}
            </span>
          </div>

          <button
            type="button"
            className="import-emp-grade-button"
            onClick={openImport}
            disabled={importing}
          >
            {importing ? (
              <Loader2
                size={16}
                className="emp-grade-spinner"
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
            href="/admin/emp-grades/new"
            className="add-emp-grade-button"
          >
            <Plus size={16} />
            <span>Add Grade</span>
          </Link>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,.xlsx,.xls"
        onChange={handleImport}
        style={{ display: "none" }}
      />

      <div className="emp-grade-import-info">
        <FileSpreadsheet size={16} />

        <span>
          Import files must contain
          <strong> code</strong>,
          <strong> description</strong>,
          <strong> grade_number</strong>
          and
          <strong> category</strong>
          columns.
        </span>
      </div>

      <div className="emp-grades-toolbar">
        <div className="emp-grade-search">
          <Search size={17} />

          <input
            type="text"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Search grade..."
          />
        </div>
      </div>

      {error && (
        <div className="emp-grades-alert error">
          {error}
        </div>
      )}

      {success && (
        <div className="emp-grades-alert success">
          {success}
        </div>
      )}

      <div className="emp-grades-table-container">
        <table className="emp-grades-table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Description</th>
              <th>Grade Number</th>
              <th>Category</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan="5"
                  className="emp-grade-table-state"
                >
                  <Loader2
                    size={18}
                    className="emp-grade-spinner"
                  />
                  Loading grades...
                </td>
              </tr>
            ) : filteredGrades.length ===
              0 ? (
              <tr>
                <td
                  colSpan="5"
                  className="emp-grade-table-state"
                >
                  {search
                    ? "No grades match your search."
                    : "No employee grades found."}
                </td>
              </tr>
            ) : (
              filteredGrades.map(
                (grade) => (
                  <tr key={grade.code}>
                    <td>
                      <span className="emp-grade-code">
                        {grade.code}
                      </span>
                    </td>

                    <td>
                      <div className="emp-grade-info">
                        <div className="emp-grade-avatar">
                          <Award size={17} />
                        </div>

                        <strong>
                          {grade.description ||
                            "—"}
                        </strong>
                      </div>
                    </td>

                    <td>
                      {grade.grade_number ??
                        "—"}
                    </td>

                    <td>
                      {grade.category ||
                        "—"}
                    </td>

                    <td>
                      <div className="emp-grade-actions">
                      

                        
                        <button
                          type="button"
                          className="emp-grade-action delete"
                          title="Delete grade"
                          disabled={
                            deletingCode ===
                            grade.code
                          }
                          onClick={() =>
                            handleDelete(
                              grade
                            )
                          }
                        >
                          {deletingCode ===
                          grade.code ? (
                            <Loader2
                              size={16}
                              className="emp-grade-spinner"
                            />
                          ) : (
                            <Trash2
                              size={16}
                            />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              )
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Save,
  Loader2,
} from "lucide-react";

import "../departments.css";

export default function NewDepartmentPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    code: "",
    description: "",
  });

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setLoading(true);
      setError("");

      const code =
        formData.code.trim();

      const description =
        formData.description.trim();

      if (!code) {
        throw new Error(
          "Department code is required."
        );
      }

      if (!description) {
        throw new Error(
          "Department description is required."
        );
      }

      if (code.length > 5) {
        throw new Error(
          "Department code cannot be more than 5 characters."
        );
      }

      if (description.length > 50) {
        throw new Error(
          "Department description cannot be more than 50 characters."
        );
      }

      const response = await fetch(
        "/api/admin/departments",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            code,
            description,
          }),
        }
      );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to create department."
        );
      }

      router.push(
        "/admin/departments"
      );
      router.refresh();
    } catch (error) {
      console.error(
        "CREATE DEPARTMENT ERROR:",
        error
      );

      setError(
        error.message ||
          "Failed to create department."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="department-form-page">
      <div className="department-form-header">
        <Link
          href="/admin/departments"
          className="department-back-link"
        >
          <ArrowLeft size={17} />
          <span>
            Back to Departments
          </span>
        </Link>

        <span className="departments-eyebrow">
          MANAGEMENT
        </span>

        <h1>Add Department</h1>

        <p>
          Create a new department in the
          payroll database.
        </p>
      </div>

      <div className="department-form-card">
        <div className="department-form-card-header">
          <div className="department-form-icon">
            <Building2 size={20} />
          </div>

          <div>
            <h2>
              Department Information
            </h2>

            <p>
              Enter the department code
              and description.
            </p>
          </div>
        </div>

        {error && (
          <div className="departments-alert error">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="department-form"
        >
          <div className="department-form-field">
            <label htmlFor="code">
              Department Code
              <span>*</span>
            </label>

            <input
              id="code"
              name="code"
              type="text"
              value={formData.code}
              onChange={handleChange}
              maxLength={5}
              placeholder="e.g. HR"
              autoComplete="off"
              disabled={loading}
            />

            <small>
              Maximum 5 characters.
            </small>
          </div>

          <div className="department-form-field">
            <label htmlFor="description">
              Description
              <span>*</span>
            </label>

            <input
              id="description"
              name="description"
              type="text"
              value={
                formData.description
              }
              onChange={handleChange}
              maxLength={50}
              placeholder="e.g. Human Resources"
              autoComplete="off"
              disabled={loading}
            />

            <small>
              Maximum 50 characters.
            </small>
          </div>

          <div className="department-form-actions">
            <Link
              href="/admin/departments"
              className="department-cancel-button"
            >
              Cancel
            </Link>

            <button
              type="submit"
              className="department-save-button"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2
                    size={17}
                    className="department-spinner"
                  />

                  Saving...
                </>
              ) : (
                <>
                  <Save size={17} />

                  Save Department
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
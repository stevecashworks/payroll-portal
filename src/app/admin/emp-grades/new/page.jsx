"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  Save,
  Loader2,
} from "lucide-react";

import "../emp-grades.css";

export default function NewEmpGradePage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    code: "",
    description: "",
    grade_number: "",
    category: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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

      const code = formData.code.trim();
      const description =
        formData.description.trim();
      const category =
        formData.category.trim();

      if (!code) {
        throw new Error(
          "Grade code is required."
        );
      }

      if (code.length > 5) {
        throw new Error(
          "Grade code cannot exceed 5 characters."
        );
      }

      if (description.length > 50) {
        throw new Error(
          "Description cannot exceed 50 characters."
        );
      }

      if (category.length > 5) {
        throw new Error(
          "Category cannot exceed 5 characters."
        );
      }

      let gradeNumber = null;

      if (
        formData.grade_number.trim() !== ""
      ) {
        gradeNumber = Number(
          formData.grade_number
        );

        if (
          !Number.isInteger(gradeNumber)
        ) {
          throw new Error(
            "Grade number must be an integer."
          );
        }
      }

      const response = await fetch(
        "/api/admin/emp-grades",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            code,
            description,
            grade_number: gradeNumber,
            category,
          }),
        }
      );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to create employee grade."
        );
      }

      router.push(
        "/admin/emp-grades"
      );
      router.refresh();
    } catch (error) {
      console.error(
        "CREATE EMP GRADE ERROR:",
        error
      );

      setError(
        error.message ||
          "Failed to create employee grade."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="emp-grade-form-page">
      <div className="emp-grade-form-header">
        <Link
          href="/admin/emp-grades"
          className="emp-grade-back-link"
        >
          <ArrowLeft size={17} />
          <span>
            Back to Employee Grades
          </span>
        </Link>

        <span className="emp-grades-eyebrow">
          MANAGEMENT
        </span>

        <h1>Add Employee Grade</h1>

        <p>
          Create a new employee grade in
          the payroll database.
        </p>
      </div>

      <div className="emp-grade-form-card">
        <div className="emp-grade-form-card-header">
          <div className="emp-grade-form-icon">
            <Award size={20} />
          </div>

          <div>
            <h2>
              Grade Information
            </h2>

            <p>
              Enter the details for this
              employee grade.
            </p>
          </div>
        </div>

        {error && (
          <div className="emp-grades-alert error">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="emp-grade-form"
        >
          <div className="emp-grade-form-grid">
            <div className="emp-grade-form-field">
              <label htmlFor="code">
                Grade Code
                <span>*</span>
              </label>

              <input
                id="code"
                name="code"
                type="text"
                value={formData.code}
                onChange={handleChange}
                maxLength={5}
                placeholder="e.g. GL01"
                autoComplete="off"
                disabled={loading}
              />

              <small>
                Maximum 5 characters.
              </small>
            </div>

            <div className="emp-grade-form-field">
              <label htmlFor="grade_number">
                Grade Number
              </label>

              <input
                id="grade_number"
                name="grade_number"
                type="number"
                step="1"
                value={
                  formData.grade_number
                }
                onChange={handleChange}
                placeholder="e.g. 1"
                disabled={loading}
              />

              <small>
                Enter a whole number.
              </small>
            </div>

            <div className="emp-grade-form-field">
              <label htmlFor="category">
                Category
              </label>

              <input
                id="category"
                name="category"
                type="text"
                value={formData.category}
                onChange={handleChange}
                maxLength={5}
                placeholder="e.g. MG"
                autoComplete="off"
                disabled={loading}
              />

              <small>
                Maximum 5 characters.
              </small>
            </div>

            <div className="emp-grade-form-field emp-grade-description-field">
              <label htmlFor="description">
                Description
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
                placeholder="e.g. Management Grade 1"
                autoComplete="off"
                disabled={loading}
              />

              <small>
                Maximum 50 characters.
              </small>
            </div>
          </div>

          <div className="emp-grade-form-actions">
            <Link
              href="/admin/emp-grades"
              className="emp-grade-cancel-button"
            >
              Cancel
            </Link>

            <button
              type="submit"
              className="emp-grade-save-button"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2
                    size={17}
                    className="emp-grade-spinner"
                  />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={17} />
                  Save Grade
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
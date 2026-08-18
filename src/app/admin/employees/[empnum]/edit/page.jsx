"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Save,
  User,
  Mail,
  Phone,
  Briefcase,
  MapPin,
  CreditCard,
  Loader2,
} from "lucide-react";

import "./edit-employee.css";

export default function EditEmployeePage() {
  const params = useParams();
  const router = useRouter();

  const empnum = params?.empnum;
  console.log({empnum})

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    empname: "",
    maiden_nam: "",
    radd1: "",
    radd2: "",
    padd1: "",
    padd2: "",
    tel: "",
    dept: "",
    estatus: "",
    grade: "",
    mstatus: "",
    sex: "",
    dbirth: "",
    state: "",
    lga: "",
    religion: "",
    nation: "",
    pjob: "",
    m_pay_type: "",
    m_pay_rate: "",
    m_free_pay: "",
    m_taxcd: "",
    m_paypoint: "",
    m_acct_num: "",
    m_location: "",
    staff_type: "",
    secondee_type: "",
    secondment_start: "",
    secondment_end: "",
    complexion: "",
    colour_of_eyes: "",
    colour_of_hair: "",
    height: "",
    expatriate: "",
    pension_date: "",
    home_phone: "",
    place_of_birth: "",
    leaving_detail: "",
    home_town: "",
    email_address: "",
    tax_number: "",
    account_type: "",
    pen_fund_admin: "",
    pen_pin_code: "",
    union_code: "",
    ippis_num: "",
  });

  useEffect(() => {
    if (!empnum) {
      return;
    }

    loadEmployee();
  }, [empnum]);

  const loadEmployee = async () => {
    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const response = await fetch(
        `/api/admin/employees/${empnum}`
      );

      const data = await response.json();

      console.log({data})
      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to load employee."
        );
      }

      const employee = data.data;

      if (!employee) {
        throw new Error(
          "Employee information was not found."
        );
      }

      setForm({
        empname: employee.empname || "",
        maiden_nam:
          employee.maiden_nam || "",
        radd1: employee.radd1 || "",
        radd2: employee.radd2 || "",
        padd1: employee.padd1 || "",
        padd2: employee.padd2 || "",
        tel: employee.tel || "",
        dept: employee.dept || "",
        estatus: employee.estatus || "",
        grade: employee.grade || "",
        mstatus: employee.mstatus || "",
        sex: employee.sex || "",
        dbirth: formatDate(
          employee.dbirth
        ),
        state: employee.state || "",
        lga: employee.lga || "",
        religion: employee.religion || "",
        nation: employee.nation || "",
        pjob: employee.pjob || "",
        m_pay_type:
          employee.m_pay_type || "",
        m_pay_rate:
          employee.m_pay_rate ?? "",
        m_free_pay:
          employee.m_free_pay ?? "",
        m_taxcd: employee.m_taxcd || "",
        m_paypoint:
          employee.m_paypoint || "",
        m_acct_num:
          employee.m_acct_num || "",
        m_location:
          employee.m_location || "",
        staff_type:
          employee.staff_type || "",
        secondee_type:
          employee.secondee_type || "",
        secondment_start:
          formatDate(
            employee.secondment_start
          ),
        secondment_end:
          formatDate(
            employee.secondment_end
          ),
        complexion:
          employee.complexion || "",
        colour_of_eyes:
          employee.colour_of_eyes || "",
        colour_of_hair:
          employee.colour_of_hair || "",
        height: employee.height || "",
        expatriate:
          employee.expatriate || "",
        pension_date:
          formatDate(
            employee.pension_date
          ),
        home_phone:
          employee.home_phone || "",
        place_of_birth:
          employee.place_of_birth || "",
        leaving_detail:
          employee.leaving_detail || "",
        home_town:
          employee.home_town || "",
        email_address:
          employee.email_address || "",
        tax_number:
          employee.tax_number || "",
        account_type:
          employee.account_type || "",
        pen_fund_admin:
          employee.pen_fund_admin || "",
        pen_pin_code:
          employee.pen_pin_code || "",
        union_code:
          employee.union_code || "",
        ippis_num:
          employee.ippis_num || "",
      });
    } catch (error) {
      console.error(
        "LOAD EMPLOYEE EDIT ERROR:",
        error
      );

      setError(
        error.message ||
          "Failed to load employee."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (event) => {
    try {
      const {
        name,
        value,
      } = event.target;

      setForm((current) => ({
        ...current,
        [name]: value,
      }));

      setError("");
      setSuccess("");
    } catch (error) {
      console.error(
        "EMPLOYEE FORM CHANGE ERROR:",
        error
      );
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (!form.empname.trim()) {
        throw new Error(
          "Employee name is required."
        );
      }

      if (!form.email_address.trim()) {
        throw new Error(
          "Email address is required."
        );
      }

      const response = await fetch(
        `/api/admin/employees/${empnum}`,
        {
          method: "PUT",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to update employee."
        );
      }

      setSuccess(
        data.message ||
          "Employee updated successfully."
      );

      setTimeout(() => {
        router.push(
          `/admin/employees/${empnum}`
        );
      }, 800);
    } catch (error) {
      console.error(
        "UPDATE EMPLOYEE ERROR:",
        error
      );

      setError(
        error.message ||
          "Failed to update employee."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="edit-employee-page">
        <div className="edit-loading">
          <Loader2
            size={24}
            className="edit-spinner"
          />

          <span>
            Loading employee...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="edit-employee-page">
      <div className="edit-employee-header">
        <div>
          <Link
            href={`/admin/employees/${empnum}`}
            className="edit-back-link"
          >
            <ArrowLeft size={16} />
            Back to employee
          </Link>

          <span className="edit-eyebrow">
            EMPLOYEE MANAGEMENT
          </span>

          <h1>Edit Employee</h1>

          <p>
            Update information for employee #
            {empnum}.
          </p>
        </div>
      </div>

      {error && (
        <div className="edit-alert error">
          {error}
        </div>
      )}

      {success && (
        <div className="edit-alert success">
          {success}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="edit-employee-form"
      >
        <section className="edit-section">
          <div className="edit-section-header">
            <div className="edit-section-icon">
              <User size={18} />
            </div>

            <div>
              <h2>Basic Information</h2>
              <p>
                Employee identification and
                personal information.
              </p>
            </div>
          </div>

          <div className="edit-form-grid">
            <FormField
              label="Employee Number"
              value={empnum}
              disabled
            />

            <FormField
              label="Employee Name"
              name="empname"
              value={form.empname}
              onChange={handleChange}
              required
            />

            <FormField
              label="Maiden Name"
              name="maiden_nam"
              value={form.maiden_nam}
              onChange={handleChange}
            />

            <FormField
              label="Sex"
              name="sex"
              value={form.sex}
              onChange={handleChange}
            />

            <FormField
              label="Marital Status"
              name="mstatus"
              value={form.mstatus}
              onChange={handleChange}
            />

            <FormField
              label="Date of Birth"
              name="dbirth"
              type="date"
              value={form.dbirth}
              onChange={handleChange}
            />

            <FormField
              label="Nationality"
              name="nation"
              value={form.nation}
              onChange={handleChange}
            />

            <FormField
              label="State"
              name="state"
              value={form.state}
              onChange={handleChange}
            />

            <FormField
              label="LGA"
              name="lga"
              value={form.lga}
              onChange={handleChange}
            />

            <FormField
              label="Religion"
              name="religion"
              value={form.religion}
              onChange={handleChange}
            />
          </div>
        </section>

        <section className="edit-section">
          <div className="edit-section-header">
            <div className="edit-section-icon">
              <Mail size={18} />
            </div>

            <div>
              <h2>Contact Information</h2>
              <p>
                Employee contact and address
                information.
              </p>
            </div>
          </div>

          <div className="edit-form-grid">
            <FormField
              label="Email Address"
              name="email_address"
              type="email"
              value={form.email_address}
              onChange={handleChange}
              required
            />

            <FormField
              label="Telephone"
              name="tel"
              value={form.tel}
              onChange={handleChange}
            />

            <FormField
              label="Home Phone"
              name="home_phone"
              value={form.home_phone}
              onChange={handleChange}
            />

            <FormField
              label="Home Town"
              name="home_town"
              value={form.home_town}
              onChange={handleChange}
            />

            <FormField
              label="Place of Birth"
              name="place_of_birth"
              value={form.place_of_birth}
              onChange={handleChange}
            />

            <FormField
              label="Residential Address 1"
              name="radd1"
              value={form.radd1}
              onChange={handleChange}
              full
            />

            <FormField
              label="Residential Address 2"
              name="radd2"
              value={form.radd2}
              onChange={handleChange}
              full
            />

            <FormField
              label="Postal Address 1"
              name="padd1"
              value={form.padd1}
              onChange={handleChange}
              full
            />

            <FormField
              label="Postal Address 2"
              name="padd2"
              value={form.padd2}
              onChange={handleChange}
              full
            />
          </div>
        </section>

        <section className="edit-section">
          <div className="edit-section-header">
            <div className="edit-section-icon">
              <Briefcase size={18} />
            </div>

            <div>
              <h2>Employment Information</h2>
              <p>
                Department, grade and job
                information.
              </p>
            </div>
          </div>

          <div className="edit-form-grid">
            <FormField
              label="Department Code"
              name="dept"
              value={form.dept}
              onChange={handleChange}
            />

            <FormField
              label="Job Code"
              name="pjob"
              value={form.pjob}
              onChange={handleChange}
            />

            <FormField
              label="Grade Code"
              name="grade"
              value={form.grade}
              onChange={handleChange}
            />

            <FormField
              label="Employee Status"
              name="estatus"
              value={form.estatus}
              onChange={handleChange}
            />

            <FormField
              label="Staff Type"
              name="staff_type"
              value={form.staff_type}
              onChange={handleChange}
            />

            <FormField
              label="Location"
              name="m_location"
              value={form.m_location}
              onChange={handleChange}
            />

            <FormField
              label="Secondee Type"
              name="secondee_type"
              value={form.secondee_type}
              onChange={handleChange}
            />

            <FormField
              label="Secondment Start"
              name="secondment_start"
              type="date"
              value={
                form.secondment_start
              }
              onChange={handleChange}
            />

            <FormField
              label="Secondment End"
              name="secondment_end"
              type="date"
              value={
                form.secondment_end
              }
              onChange={handleChange}
            />
          </div>
        </section>

        <section className="edit-section">
          <div className="edit-section-header">
            <div className="edit-section-icon">
              <CreditCard size={18} />
            </div>

            <div>
              <h2>Payroll Information</h2>
              <p>
                Employee payroll and banking
                information.
              </p>
            </div>
          </div>

          <div className="edit-form-grid">
            <FormField
              label="Pay Type"
              name="m_pay_type"
              value={form.m_pay_type}
              onChange={handleChange}
            />

            <FormField
              label="Pay Rate"
              name="m_pay_rate"
              type="number"
              value={form.m_pay_rate}
              onChange={handleChange}
            />

            <FormField
              label="Free Pay"
              name="m_free_pay"
              type="number"
              value={form.m_free_pay}
              onChange={handleChange}
            />

            <FormField
              label="Tax Code"
              name="m_taxcd"
              value={form.m_taxcd}
              onChange={handleChange}
            />

            <FormField
              label="Pay Point"
              name="m_paypoint"
              value={form.m_paypoint}
              onChange={handleChange}
            />

            <FormField
              label="Account Number"
              name="m_acct_num"
              value={form.m_acct_num}
              onChange={handleChange}
            />

            <FormField
              label="Account Type"
              name="account_type"
              value={form.account_type}
              onChange={handleChange}
            />

            <FormField
              label="Tax Number"
              name="tax_number"
              value={form.tax_number}
              onChange={handleChange}
            />

            <FormField
              label="Pension Fund Administrator"
              name="pen_fund_admin"
              value={
                form.pen_fund_admin
              }
              onChange={handleChange}
            />

            <FormField
              label="Pension PIN"
              name="pen_pin_code"
              value={form.pen_pin_code}
              onChange={handleChange}
            />

            <FormField
              label="Union Code"
              name="union_code"
              value={form.union_code}
              onChange={handleChange}
            />

            <FormField
              label="IPPIS Number"
              name="ippis_num"
              value={form.ippis_num}
              onChange={handleChange}
            />

            <FormField
              label="Pension Date"
              name="pension_date"
              type="date"
              value={form.pension_date}
              onChange={handleChange}
            />

            <FormField
              label="Expatriate"
              name="expatriate"
              value={form.expatriate}
              onChange={handleChange}
            />
          </div>
        </section>

        <section className="edit-section">
          <div className="edit-section-header">
            <div className="edit-section-icon">
              <MapPin size={18} />
            </div>

            <div>
              <h2>Other Information</h2>
              <p>
                Additional employee details.
              </p>
            </div>
          </div>

          <div className="edit-form-grid">
            <FormField
              label="Complexion"
              name="complexion"
              value={form.complexion}
              onChange={handleChange}
            />

            <FormField
              label="Colour of Eyes"
              name="colour_of_eyes"
              value={
                form.colour_of_eyes
              }
              onChange={handleChange}
            />

            <FormField
              label="Colour of Hair"
              name="colour_of_hair"
              value={
                form.colour_of_hair
              }
              onChange={handleChange}
            />

            <FormField
              label="Height"
              name="height"
              value={form.height}
              onChange={handleChange}
            />

            <FormField
              label="Leaving Detail"
              name="leaving_detail"
              value={
                form.leaving_detail
              }
              onChange={handleChange}
              full
            />
          </div>
        </section>

        <div className="edit-form-actions">
          <Link
            href={`/admin/employees/${empnum}`}
            className="edit-cancel-button"
          >
            Cancel
          </Link>

          <button
            type="submit"
            className="edit-save-button"
            disabled={saving}
          >
            {saving ? (
              <>
                <Loader2
                  size={17}
                  className="edit-spinner"
                />
                Saving...
              </>
            ) : (
              <>
                <Save size={17} />
                Save Changes
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

function FormField({
  label,
  name,
  value,
  onChange,
  type = "text",
  required = false,
  disabled = false,
  full = false,
}) {
  return (
    <div
      className={`edit-form-field ${
        full ? "full" : ""
      }`}
    >
      <label>
        {label}

        {required && (
          <span className="required">
            *
          </span>
        )}
      </label>

      <input
        type={type}
        name={name}
        value={value ?? ""}
        onChange={onChange}
        required={required}
        disabled={disabled}
      />
    </div>
  );
}

function formatDate(value) {
  try {
    if (!value) {
      return "";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "";
    }

    return date.toISOString().split("T")[0];
  } catch (error) {
    console.error(
      "FORMAT DATE ERROR:",
      error
    );

    return "";
  }
}
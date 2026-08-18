"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Save,
} from "lucide-react";

import "./new-employee.css";

const initialForm = {
  empnum: "",
  empname: "",
  maiden_nam: "",
  radd1: "",
  radd2: "",
  padd1: "",
  padd2: "",
  tel: "",
  dept: "",
  medate: "",
  estatus: "",
  grade: "",
  mstatus: "",
  sex: "",
  dbirth: "",
  state: "",
  lga: "",
  religion: "",
  edate: "",
  jjob: "",
  f_appdate: "",
  pjob: "",
  p_appdate: "",
  cdate: "",
  rescode: "",
  lev: "",
  m_notch: "",
  nation: "",
  m_location: "",
  m_pay_type: "",
  m_pay_rate: "",
  m_free_pay: "",
  m_taxcd: "",
  m_paypoint: "",
  m_acct_num: "",
  m_termdate: "",
  m_remuncd: "",
  m_grs_tytd: "",
  m_tax_ytd: "",
  m_tfreeytd: "",
  m_midmflg: "",
  m_net_pay: "",
  m_yind: "",
  m_hind: "",
  m_qind: "",
  m_pay_freq: "",
  m_cfwd: "",
  m_bfwd: "",
  m_grs: "",
  m_tot_ytd: "",
  done: "",
  selected: "",
  mid_month_pay: "",
  tax_type: "",
  last_basic: "",
  terminated: "",
  job_value: "",
  conflict_of_interest: "",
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
  periods_paid: "",
  tax_number: "",
  account_type: "",
  m_tind: "",
  pay_start_date: "",
  last_pay_date: "",
  pen_fund_admin: "",
  pen_pin_code: "",
  union_code: "",
  ippis_num: "",
};

export default function NewEmployeePage() {
  const router = useRouter();

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (event) => {
    try {
      const { name, value } = event.target;

      setForm((previous) => ({
        ...previous,
        [name]: value,
      }));
    } catch (error) {
      console.error("FORM CHANGE ERROR:", error);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const response = await fetch(
        "/api/admin/employees",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to create employee."
        );
      }

      setSuccess(
        "Employee created successfully."
      );

      setTimeout(() => {
        router.push("/admin/employees");
      }, 800);
    } catch (error) {
      console.error(
        "CREATE EMPLOYEE ERROR:",
        error
      );

      setError(
        error.message ||
          "Failed to create employee."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="new-employee-page">
      <div className="new-employee-heading">
        <button
          type="button"
          className="back-button"
          onClick={() =>
            router.push("/admin/employees")
          }
        >
          <ArrowLeft size={16} />
          Back to Employees
        </button>

        <span className="new-employee-eyebrow">
          EMPLOYEE MANAGEMENT
        </span>

        <h1>Add Employee</h1>

        <p>
          Create a new employee record in the
          payroll database.
        </p>
      </div>

      {error && (
        <div className="new-employee-error">
          {error}
        </div>
      )}

      {success && (
        <div className="new-employee-success">
          {success}
        </div>
      )}

      <form
        className="employee-form"
        onSubmit={handleSubmit}
      >
        {/* =========================
            PERSONAL INFORMATION
        ========================== */}

        <section className="employee-form-section">
          <div className="form-section-heading">
            <h2>Personal Information</h2>

            <p>
              Basic employee information.
            </p>
          </div>

          <div className="form-grid">
            <FormField
              label="Employee Number"
              name="empnum"
              value={form.empnum}
              onChange={handleChange}
              required
              placeholder="Employee number"
            />

            <FormField
              label="Employee Name"
              name="empname"
              value={form.empname}
              onChange={handleChange}
              required
              placeholder="Full name"
            />

            <FormField
              label="Maiden Name"
              name="maiden_nam"
              value={form.maiden_nam}
              onChange={handleChange}
              placeholder="Maiden name"
            />

            <SelectField
              label="Sex"
              name="sex"
              value={form.sex}
              onChange={handleChange}
              options={[
                {
                  value: "M",
                  label: "Male",
                },
                {
                  value: "F",
                  label: "Female",
                },
              ]}
            />

            <FormField
              label="Date of Birth"
              name="dbirth"
              type="date"
              value={form.dbirth}
              onChange={handleChange}
            />

            <FormField
              label="State"
              name="state"
              value={form.state}
              onChange={handleChange}
              placeholder="State"
            />

            <FormField
              label="LGA"
              name="lga"
              value={form.lga}
              onChange={handleChange}
              placeholder="LGA"
            />

            <FormField
              label="Religion"
              name="religion"
              value={form.religion}
              onChange={handleChange}
              placeholder="Religion"
            />

            <FormField
              label="Nationality"
              name="nation"
              value={form.nation}
              onChange={handleChange}
              placeholder="Nationality"
            />

            <FormField
              label="Home Town"
              name="home_town"
              value={form.home_town}
              onChange={handleChange}
              placeholder="Home town"
            />

            <FormField
              label="Place of Birth"
              name="place_of_birth"
              value={form.place_of_birth}
              onChange={handleChange}
              placeholder="Place of birth"
            />

            <FormField
              label="Marital Status"
              name="mstatus"
              value={form.mstatus}
              onChange={handleChange}
              placeholder="Marital status"
            />
          </div>
        </section>

        {/* =========================
            CONTACT & ADDRESS
        ========================== */}

        <section className="employee-form-section">
          <div className="form-section-heading">
            <h2>Contact & Address</h2>

            <p>
              Employee contact and residential
              information.
            </p>
          </div>

          <div className="form-grid">
            <FormField
              label="Email Address"
              name="email_address"
              type="email"
              value={form.email_address}
              onChange={handleChange}
              required
              placeholder="employee@example.com"
            />

            <FormField
              label="Telephone"
              name="tel"
              value={form.tel}
              onChange={handleChange}
              placeholder="Telephone"
            />

            <FormField
              label="Home Phone"
              name="home_phone"
              value={form.home_phone}
              onChange={handleChange}
              placeholder="Home phone"
            />

            <FormField
              label="Residential Address 1"
              name="radd1"
              value={form.radd1}
              onChange={handleChange}
              placeholder="Residential address"
            />

            <FormField
              label="Residential Address 2"
              name="radd2"
              value={form.radd2}
              onChange={handleChange}
              placeholder="Additional address"
            />

            <FormField
              label="Postal Address 1"
              name="padd1"
              value={form.padd1}
              onChange={handleChange}
              placeholder="Postal address"
            />

            <FormField
              label="Postal Address 2"
              name="padd2"
              value={form.padd2}
              onChange={handleChange}
              placeholder="Additional postal address"
            />
          </div>
        </section>

        {/* =========================
            EMPLOYMENT INFORMATION
        ========================== */}

        <section className="employee-form-section">
          <div className="form-section-heading">
            <h2>Employment Information</h2>

            <p>
              Department, job, grade and employment
              details.
            </p>
          </div>

          <div className="form-grid">
            <FormField
              label="Department"
              name="dept"
              value={form.dept}
              onChange={handleChange}
              placeholder="Department code"
            />

            <FormField
              label="Grade"
              name="grade"
              value={form.grade}
              onChange={handleChange}
              placeholder="Grade code"
            />

            <FormField
              label="Current Job"
              name="pjob"
              value={form.pjob}
              onChange={handleChange}
              placeholder="Job code"
            />

            <FormField
              label="Previous Job"
              name="jjob"
              value={form.jjob}
              onChange={handleChange}
              placeholder="Previous job code"
            />

            <FormField
              label="Employment Status"
              name="estatus"
              value={form.estatus}
              onChange={handleChange}
              placeholder="Employment status"
            />

            <FormField
              label="Staff Type"
              name="staff_type"
              value={form.staff_type}
              onChange={handleChange}
              placeholder="Staff type"
            />

            <FormField
              label="Location"
              name="m_location"
              value={form.m_location}
              onChange={handleChange}
              placeholder="Location"
            />

            <FormField
              label="Level"
              name="lev"
              type="number"
              value={form.lev}
              onChange={handleChange}
              placeholder="Level"
            />

            <FormField
              label="Resource Code"
              name="rescode"
              value={form.rescode}
              onChange={handleChange}
              placeholder="Resource code"
            />

            <FormField
              label="Job Value"
              name="job_value"
              value={form.job_value}
              onChange={handleChange}
              placeholder="Job value"
            />

            <FormField
              label="Expatriate"
              name="expatriate"
              value={form.expatriate}
              onChange={handleChange}
              placeholder="Expatriate"
            />

            <FormField
              label="Secondment Type"
              name="secondee_type"
              value={form.secondee_type}
              onChange={handleChange}
              placeholder="Secondment type"
            />

            <FormField
              label="Secondment Start"
              name="secondment_start"
              type="date"
              value={form.secondment_start}
              onChange={handleChange}
            />

            <FormField
              label="Secondment End"
              name="secondment_end"
              type="date"
              value={form.secondment_end}
              onChange={handleChange}
            />

            <FormField
              label="Employment Date"
              name="edate"
              type="date"
              value={form.edate}
              onChange={handleChange}
            />

            <FormField
              label="Medical Date"
              name="medate"
              type="date"
              value={form.medate}
              onChange={handleChange}
            />

            <FormField
              label="First Appointment Date"
              name="f_appdate"
              type="date"
              value={form.f_appdate}
              onChange={handleChange}
            />

            <FormField
              label="Previous Appointment Date"
              name="p_appdate"
              type="date"
              value={form.p_appdate}
              onChange={handleChange}
            />

            <FormField
              label="Confirmation Date"
              name="cdate"
              type="date"
              value={form.cdate}
              onChange={handleChange}
            />
          </div>
        </section>

        {/* =========================
            PAYROLL INFORMATION
        ========================== */}

        <section className="employee-form-section">
          <div className="form-section-heading">
            <h2>Payroll Information</h2>

            <p>
              Salary and payroll-related employee
              information.
            </p>
          </div>

          <div className="form-grid">
            <FormField
              label="Pay Type"
              name="m_pay_type"
              value={form.m_pay_type}
              onChange={handleChange}
              placeholder="Pay type"
            />

            <FormField
              label="Pay Rate"
              name="m_pay_rate"
              type="number"
              value={form.m_pay_rate}
              onChange={handleChange}
              placeholder="0.00"
            />

            <FormField
              label="Free Pay"
              name="m_free_pay"
              type="number"
              value={form.m_free_pay}
              onChange={handleChange}
              placeholder="0.00"
            />

            <FormField
              label="Pay Point"
              name="m_paypoint"
              value={form.m_paypoint}
              onChange={handleChange}
              placeholder="Pay point"
            />

            <FormField
              label="Pay Frequency"
              name="m_pay_freq"
              value={form.m_pay_freq}
              onChange={handleChange}
              placeholder="Pay frequency"
            />

            <FormField
              label="Tax Code"
              name="m_taxcd"
              value={form.m_taxcd}
              onChange={handleChange}
              placeholder="Tax code"
            />

            <FormField
              label="Tax Type"
              name="tax_type"
              value={form.tax_type}
              onChange={handleChange}
              placeholder="Tax type"
            />

            <FormField
              label="Tax Number"
              name="tax_number"
              value={form.tax_number}
              onChange={handleChange}
              placeholder="Tax number"
            />

            <FormField
              label="Account Number"
              name="m_acct_num"
              value={form.m_acct_num}
              onChange={handleChange}
              placeholder="Account number"
            />

            <FormField
              label="Account Type"
              name="account_type"
              value={form.account_type}
              onChange={handleChange}
              placeholder="Account type"
            />

            <FormField
              label="Pay Start Date"
              name="pay_start_date"
              type="date"
              value={form.pay_start_date}
              onChange={handleChange}
            />

            <FormField
              label="Last Pay Date"
              name="last_pay_date"
              type="date"
              value={form.last_pay_date}
              onChange={handleChange}
            />

            <FormField
              label="Last Basic"
              name="last_basic"
              type="number"
              value={form.last_basic}
              onChange={handleChange}
              placeholder="0.00"
            />

            <FormField
              label="Notch"
              name="m_notch"
              type="number"
              value={form.m_notch}
              onChange={handleChange}
              placeholder="0.0000"
            />

            <FormField
              label="Remuneration Code"
              name="m_remuncd"
              type="number"
              value={form.m_remuncd}
              onChange={handleChange}
              placeholder="0"
            />
          </div>
        </section>

        {/* =========================
            PENSION & UNION
        ========================== */}

        <section className="employee-form-section">
          <div className="form-section-heading">
            <h2>Pension & Union</h2>

            <p>
              Pension administrator and union
              information.
            </p>
          </div>

          <div className="form-grid">
            <FormField
              label="Pension Fund Administrator"
              name="pen_fund_admin"
              value={form.pen_fund_admin}
              onChange={handleChange}
              placeholder="Pension fund administrator code"
            />

            <FormField
              label="Pension PIN"
              name="pen_pin_code"
              value={form.pen_pin_code}
              onChange={handleChange}
              placeholder="Pension PIN"
            />

            <FormField
              label="Pension Date"
              name="pension_date"
              type="date"
              value={form.pension_date}
              onChange={handleChange}
            />

            <FormField
              label="Union Code"
              name="union_code"
              value={form.union_code}
              onChange={handleChange}
              placeholder="Union code"
            />
          </div>
        </section>

        {/* =========================
            OTHER INFORMATION
        ========================== */}

        <section className="employee-form-section">
          <div className="form-section-heading">
            <h2>Other Information</h2>

            <p>
              Additional employee information.
            </p>
          </div>

          <div className="form-grid">
            <FormField
              label="Complexion"
              name="complexion"
              value={form.complexion}
              onChange={handleChange}
              placeholder="Complexion"
            />

            <FormField
              label="Colour of Eyes"
              name="colour_of_eyes"
              value={form.colour_of_eyes}
              onChange={handleChange}
              placeholder="Colour of eyes"
            />

            <FormField
              label="Colour of Hair"
              name="colour_of_hair"
              value={form.colour_of_hair}
              onChange={handleChange}
              placeholder="Colour of hair"
            />

            <FormField
              label="Height"
              name="height"
              value={form.height}
              onChange={handleChange}
              placeholder="Height"
            />

            <FormField
              label="Periods Paid"
              name="periods_paid"
              type="number"
              value={form.periods_paid}
              onChange={handleChange}
              placeholder="0"
            />

            <FormField
              label="Leaving Detail"
              name="leaving_detail"
              value={form.leaving_detail}
              onChange={handleChange}
              placeholder="Leaving detail"
            />

            <FormField
              label="IPPIS Number"
              name="ippis_num"
              value={form.ippis_num}
              onChange={handleChange}
              placeholder="IPPIS number"
            />

            <FormField
              label="Conflict of Interest"
              name="conflict_of_interest"
              value={form.conflict_of_interest}
              onChange={handleChange}
              placeholder="Conflict of interest"
            />

            <FormField
              label="Mid Month Flag"
              name="m_midmflg"
              value={form.m_midmflg}
              onChange={handleChange}
              placeholder="Mid month flag"
            />

            <FormField
              label="Tax Indicator"
              name="m_tind"
              value={form.m_tind}
              onChange={handleChange}
              placeholder="Tax indicator"
            />

            <FormField
              label="Y Indicator"
              name="m_yind"
              value={form.m_yind}
              onChange={handleChange}
              placeholder="Y indicator"
            />

            <FormField
              label="H Indicator"
              name="m_hind"
              value={form.m_hind}
              onChange={handleChange}
              placeholder="H indicator"
            />

            <FormField
              label="Q Indicator"
              name="m_qind"
              value={form.m_qind}
              onChange={handleChange}
              placeholder="Q indicator"
            />
          </div>
        </section>

        {/* =========================
            ACTIONS
        ========================== */}

        <div className="employee-form-actions">
          <button
            type="button"
            className="cancel-button"
            onClick={() =>
              router.push("/admin/employees")
            }
          >
            Cancel
          </button>

          <button
            type="submit"
            className="save-employee-button"
            disabled={loading}
          >
            <Save size={16} />

            {loading
              ? "Saving..."
              : "Save Employee"}
          </button>
        </div>
      </form>
    </div>
  );
}

function FormField({
  label,
  name,
  type = "text",
  value,
  onChange,
  required = false,
  placeholder = "",
}) {
  return (
    <div className="form-field">
      <label htmlFor={name}>
        {label}

        {required && (
          <span>*</span>
        )}
      </label>

      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        placeholder={placeholder}
      />
    </div>
  );
}

function SelectField({
  label,
  name,
  value,
  onChange,
  options,
}) {
  return (
    <div className="form-field">
      <label htmlFor={name}>
        {label}
      </label>

      <select
        id={name}
        name={name}
        value={value}
        onChange={onChange}
      >
        <option value="">
          Select...
        </option>

        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
          >
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
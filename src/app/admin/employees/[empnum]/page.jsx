"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Pencil,
  Mail,
  Phone,
  MapPin,
  BriefcaseBusiness,
  CreditCard,
  Landmark,
  ShieldCheck,
} from "lucide-react";

import "./employee-details.css";

export default function EmployeeDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchEmployee();
  }, [params.empnum]);

  const fetchEmployee = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `/api/admin/employees/${params.empnum}`,
        {
          method: "GET",
          cache: "no-store",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            "Failed to fetch employee."
        );
      }

      setEmployee(data.employee);
    } catch (error) {
      console.error(
        "FETCH EMPLOYEE DETAILS ERROR:",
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

  const formatDate = (value) => {
    try {
      if (!value) return "—";

      const date = new Date(value);

      if (Number.isNaN(date.getTime())) {
        return "—";
      }

      return date.toLocaleDateString("en-NG", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch (error) {
      console.error(
        "FORMAT DATE ERROR:",
        error
      );

      return "—";
    }
  };

  const formatMoney = (value) => {
    try {
      if (
        value === null ||
        value === undefined ||
        value === ""
      ) {
        return "₦0.00";
      }

      return `₦${Number(value).toLocaleString(
        "en-NG",
        {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }
      )}`;
    } catch (error) {
      console.error(
        "FORMAT MONEY ERROR:",
        error
      );

      return "₦0.00";
    }
  };

  if (loading) {
    return (
      <div className="employee-details-page">
        <div className="employee-details-loading">
          <div className="details-spinner"></div>
          <p>Loading employee...</p>
        </div>
      </div>
    );
  }

  if (error || !employee) {
    return (
      <div className="employee-details-page">
        <button
          className="details-back-button"
          onClick={() =>
            router.push("/admin/employees")
          }
        >
          <ArrowLeft size={16} />
          Back to Employees
        </button>

        <div className="employee-details-error">
          <h2>Employee not found</h2>

          <p>
            {error ||
              "The requested employee could not be found."}
          </p>

          <button
            onClick={() =>
              router.push("/admin/employees")
            }
          >
            Return to Employees
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="employee-details-page">
      {/* HEADER */}

      <div className="employee-details-header">
        <div>
          <button
            className="details-back-button"
            onClick={() =>
              router.push("/admin/employees")
            }
          >
            <ArrowLeft size={16} />
            Back to Employees
          </button>

          <div className="employee-profile-heading">
            <div className="large-employee-avatar">
              {employee.empname
                ?.charAt(0)
                ?.toUpperCase() || "?"}
            </div>

            <div>
              <span className="details-eyebrow">
                EMPLOYEE RECORD
              </span>

              <h1>{employee.empname}</h1>

              <p>
                Employee #{employee.empnum}
              </p>
            </div>
          </div>
        </div>
        <div style={{display:"flex", height:"50px", gap:"10px", alignItems:"center"}}>


        <button
          className="edit-employee-button"
          onClick={() =>
            router.push(
              `/admin/employees/${employee.empnum}/edit`
            )
          }
        >
          <Pencil size={16} />
          Edit Employee
        </button>

        <button
  className="edit-employee-button"
  style={{background:"rgb(0,0,255)"}}
  onClick={() =>
    router.push(
      `/admin/employees/${employee.empnum}/payslip`
    )
  }
>
  View Payslip
</button>
  </div>
      </div>

      {/* QUICK INFORMATION */}

      <div className="employee-quick-grid">
        <div className="quick-card">
          <div className="quick-card-icon">
            <Mail size={18} />
          </div>

          <div>
            <span>Email</span>

            <strong>
              {employee.email_address ||
                "Not provided"}
            </strong>
          </div>
        </div>

        <div className="quick-card">
          <div className="quick-card-icon">
            <Phone size={18} />
          </div>

          <div>
            <span>Telephone</span>

            <strong>
              {employee.tel || "Not provided"}
            </strong>
          </div>
        </div>

        <div className="quick-card">
          <div className="quick-card-icon">
            <BriefcaseBusiness size={18} />
          </div>

          <div>
            <span>Department</span>

            <strong>
              {employee.dept || "—"}
            </strong>
          </div>
        </div>

        <div className="quick-card">
          <div className="quick-card-icon">
            <ShieldCheck size={18} />
          </div>

          <div>
            <span>Status</span>

            <strong>
              {employee.estatus || "—"}
            </strong>
          </div>
        </div>
      </div>

      {/* PERSONAL INFORMATION */}

      <section className="details-section">
        <div className="details-section-header">
          <div className="section-icon">
            <ShieldCheck size={18} />
          </div>

          <div>
            <h2>Personal Information</h2>
            <p>Basic employee information.</p>
          </div>
        </div>

        <div className="details-grid">
          <Detail
            label="Employee Number"
            value={employee.empnum}
          />

          <Detail
            label="Employee Name"
            value={employee.empname}
          />

          <Detail
            label="Maiden Name"
            value={employee.maiden_nam}
          />

          <Detail
            label="Sex"
            value={employee.sex}
          />

          <Detail
            label="Date of Birth"
            value={formatDate(employee.dbirth)}
          />

          <Detail
            label="Marital Status"
            value={employee.mstatus}
          />

          <Detail
            label="State"
            value={employee.state}
          />

          <Detail
            label="LGA"
            value={employee.lga}
          />

          <Detail
            label="Religion"
            value={employee.religion}
          />

          <Detail
            label="Nationality"
            value={employee.nation}
          />

          <Detail
            label="Home Town"
            value={employee.home_town}
          />

          <Detail
            label="Place of Birth"
            value={employee.place_of_birth}
          />
        </div>
      </section>

      {/* CONTACT */}

      <section className="details-section">
        <div className="details-section-header">
          <div className="section-icon">
            <MapPin size={18} />
          </div>

          <div>
            <h2>Contact & Address</h2>
            <p>
              Employee contact information.
            </p>
          </div>
        </div>

        <div className="details-grid">
          <Detail
            label="Email Address"
            value={employee.email_address}
          />

          <Detail
            label="Telephone"
            value={employee.tel}
          />

          <Detail
            label="Home Phone"
            value={employee.home_phone}
          />

          <Detail
            label="Residential Address 1"
            value={employee.radd1}
          />

          <Detail
            label="Residential Address 2"
            value={employee.radd2}
          />

          <Detail
            label="Postal Address 1"
            value={employee.padd1}
          />

          <Detail
            label="Postal Address 2"
            value={employee.padd2}
          />
        </div>
      </section>

      {/* EMPLOYMENT */}

      <section className="details-section">
        <div className="details-section-header">
          <div className="section-icon">
            <BriefcaseBusiness size={18} />
          </div>

          <div>
            <h2>Employment Information</h2>
            <p>
              Department, job and employment details.
            </p>
          </div>
        </div>

        <div className="details-grid">
          <Detail
            label="Department"
            value={employee.dept}
          />

          <Detail
            label="Grade"
            value={employee.grade}
          />

          <Detail
            label="Current Job"
            value={employee.pjob}
          />

          <Detail
            label="Previous Job"
            value={employee.jjob}
          />

          <Detail
            label="Employment Status"
            value={employee.estatus}
          />

          <Detail
            label="Staff Type"
            value={employee.staff_type}
          />

          <Detail
            label="Location"
            value={employee.m_location}
          />

          <Detail
            label="Level"
            value={employee.lev}
          />

          <Detail
            label="Resource Code"
            value={employee.rescode}
          />

          <Detail
            label="Employment Date"
            value={formatDate(employee.edate)}
          />

          <Detail
            label="First Appointment"
            value={formatDate(
              employee.f_appdate
            )}
          />

          <Detail
            label="Confirmation Date"
            value={formatDate(employee.cdate)}
          />
        </div>
      </section>

      {/* PAYROLL */}

      <section className="details-section">
        <div className="details-section-header">
          <div className="section-icon">
            <CreditCard size={18} />
          </div>

          <div>
            <h2>Payroll Information</h2>
            <p>
              Salary and payroll information.
            </p>
          </div>
        </div>

        <div className="details-grid">
          <Detail
            label="Pay Type"
            value={employee.m_pay_type}
          />

          <Detail
            label="Pay Rate"
            value={formatMoney(
              employee.m_pay_rate
            )}
          />

          <Detail
            label="Free Pay"
            value={formatMoney(
              employee.m_free_pay
            )}
          />

          <Detail
            label="Pay Frequency"
            value={employee.m_pay_freq}
          />

          <Detail
            label="Pay Point"
            value={employee.m_paypoint}
          />

          <Detail
            label="Tax Code"
            value={employee.m_taxcd}
          />

          <Detail
            label="Tax Type"
            value={employee.tax_type}
          />

          <Detail
            label="Tax Number"
            value={employee.tax_number}
          />

          <Detail
            label="Account Number"
            value={employee.m_acct_num}
          />

          <Detail
            label="Account Type"
            value={employee.account_type}
          />

          <Detail
            label="Last Basic"
            value={formatMoney(
              employee.last_basic
            )}
          />

          <Detail
            label="Notch"
            value={employee.m_notch}
          />
        </div>
      </section>

      {/* PENSION */}

      <section className="details-section">
        <div className="details-section-header">
          <div className="section-icon">
            <Landmark size={18} />
          </div>

          <div>
            <h2>Pension & Union</h2>
            <p>
              Pension and union information.
            </p>
          </div>
        </div>

        <div className="details-grid">
          <Detail
            label="Pension Fund Administrator"
            value={employee.pen_fund_admin}
          />

          <Detail
            label="Pension PIN"
            value={employee.pen_pin_code}
          />

          <Detail
            label="Pension Date"
            value={formatDate(
              employee.pension_date
            )}
          />

          <Detail
            label="Union Code"
            value={employee.union_code}
          />
        </div>
      </section>
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div className="detail-item">
      <span>{label}</span>

      <strong>
        {value !== null &&
        value !== undefined &&
        value !== ""
          ? String(value)
          : "—"}
      </strong>
    </div>
  );
}
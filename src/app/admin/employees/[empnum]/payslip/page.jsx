"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Printer,
  Mail,
  UserRound,
  Building2,
  Landmark,
  WalletCards,
} from "lucide-react";

import "./payslip.css";

export default function PayslipPage() {
  const params = useParams();
  const router = useRouter();

  const [payslip, setPayslip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (params.empnum) {
      fetchPayslip();
    }
  }, [params.empnum]);

  const fetchPayslip = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `/api/admin/employees/${params.empnum}/payslip`,
        {
          method: "GET",
          cache: "no-store",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to fetch payslip."
        );
      }

      setPayslip(data);
    } catch (error) {
      console.error("FETCH PAYSLIP ERROR:", error);

      setError(
        error.message || "Failed to load payslip."
      );
    } finally {
      setLoading(false);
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

      return `₦${Number(value).toLocaleString("en-NG", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;
    } catch (error) {
      console.error("FORMAT MONEY ERROR:", error);
      return "₦0.00";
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
      console.error("FORMAT DATE ERROR:", error);
      return "—";
    }
  };

  const handlePrint = () => {
    try {
      window.print();
    } catch (error) {
      console.error("PRINT PAYSLIP ERROR:", error);
    }
  };

  if (loading) {
    return (
      <div className="payslip-page">
        <div className="payslip-loading">
          <div className="payslip-spinner" />
          <p>Loading payslip...</p>
        </div>
      </div>
    );
  }

  if (error || !payslip) {
    return (
      <div className="payslip-page">
        <button
          className="payslip-back-button"
          onClick={() =>
            router.push(
              `/admin/employees/${params.empnum}`
            )
          }
        >
          <ArrowLeft size={16} />
          Back to Employee
        </button>

        <div className="payslip-error">
          <h2>Unable to load payslip</h2>
          <p>{error || "Payslip data was not found."}</p>

          <button onClick={fetchPayslip}>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const { employee, totals, items } = payslip;

  /*
   * We use p_group from your existing param table.
   * We don't invent a new database classification.
   *
   * The common payroll convention is:
   * E = Earnings
   * D = Deductions
   *
   * If your existing p_group uses different values,
   * the items will simply appear under Other Items.
   */

  const earnings = items.filter(
    (item) =>
      String(item.group || "").toUpperCase() === "E"
  );

  const deductions = items.filter(
    (item) =>
      String(item.group || "").toUpperCase() === "D"
  );

  const otherItems = items.filter((item) => {
    const group = String(
      item.group || ""
    ).toUpperCase();

    return group !== "E" && group !== "D";
  });

  return (
    <div className="payslip-page">
      {/* TOP BAR */}

      <div className="payslip-topbar no-print">
        <button
          className="payslip-back-button"
          onClick={() =>
            router.push(
              `/admin/employees/${employee.empnum}`
            )
          }
        >
          <ArrowLeft size={16} />
          Back to Employee
        </button>

        <div className="payslip-actions">
          <button
            className="payslip-action secondary"
            onClick={handlePrint}
          >
            <Printer size={16} />
            Print
          </button>

       <button
  className="payslip-action primary"
  onClick={async () => {
    try {
      const confirmed = window.confirm(
        `Send this payslip to ${employee.empname}?`
      );

      if (!confirmed) {
        return;
      }

      const response = await fetch(
        `/api/admin/employees/${employee.empnum}/send-payslip`,
        {
          method: "POST",
        }
      );

      const data = await response.json();

      // if (!response.ok || !data.success) {
      //   throw new Error(
      //     data.message ||
      //       "Failed to send payslip."
      //   );
      // }

      window.alert(data.message);
    } catch (error) {
      console.error(
        "SEND PAYSLIP BUTTON ERROR:",
        error
      );

      window.alert(
        error.message ||
          "Failed to send payslip."
      );
    }
  }}
>
  <Mail size={16} />
  Send Payslip
</button>
        </div>
      </div>

      {/* PAYSLIP DOCUMENT */}

      <div className="payslip-document">
        {/* COMPANY HEADER */}

        <div className="payslip-company-header">
          <div>
            <h1>PAYSLIP</h1>
            <p>Employee Payroll Statement</p>
          </div>

          <div className="payslip-document-meta">
            <span>Employee Number</span>
            <strong>{employee.empnum}</strong>
          </div>
        </div>

        {/* EMPLOYEE INFORMATION */}

        <div className="payslip-info-section">
          <div className="payslip-section-title">
            <UserRound size={17} />
            Employee Information
          </div>

          <div className="payslip-info-grid">
            <Info
              label="Employee Name"
              value={employee.empname}
            />

            <Info
              label="Employee Number"
              value={employee.empnum}
            />

            <Info
              label="Department"
              value={employee.department}
            />

            <Info
              label="Job"
              value={employee.job}
            />

            <Info
              label="Grade"
              value={employee.grade}
            />

            <Info
              label="Location"
              value={employee.location}
            />

            <Info
              label="IPPIS Number"
              value={employee.ippisNum}
            />

            <Info
              label="Appointment Date"
              value={formatDate(
                employee.appointmentDate
              )}
            />
          </div>
        </div>

        {/* PAYROLL INFORMATION */}

        <div className="payslip-info-section">
          <div className="payslip-section-title">
            <WalletCards size={17} />
            Payroll Information
          </div>

          <div className="payslip-info-grid">
            <Info
              label="Pay Rate"
              value={formatMoney(employee.payRate)}
            />

            <Info
              label="Notch"
              value={employee.notch}
            />

            <Info
              label="Bank"
              value={employee.bank}
            />

            <Info
              label="Account Number"
              value={employee.accountNumber}
            />

            <Info
              label="Tax Authority"
              value={employee.taxAuthority}
            />

            <Info
              label="Pension Administrator"
              value={employee.pensionAdmin}
            />

            <Info
              label="Pension PIN"
              value={employee.pensionPin}
            />

            <Info
              label="Union Code"
              value={employee.unionCode}
            />
          </div>
        </div>

        {/* PAYROLL ITEMS */}

        <div className="payslip-items-section">
          <div className="payslip-section-title">
            <Building2 size={17} />
            Payroll Details
          </div>

          {earnings.length > 0 && (
            <PayrollTable
              title="Earnings"
              items={earnings}
              formatMoney={formatMoney}
            />
          )}

          {deductions.length > 0 && (
            <PayrollTable
              title="Deductions"
              items={deductions}
              formatMoney={formatMoney}
            />
          )}

          {otherItems.length > 0 && (
            <PayrollTable
              title="Other Payroll Items"
              items={otherItems}
              formatMoney={formatMoney}
            />
          )}

          {items.length === 0 && (
            <div className="no-payroll-items">
              No payroll items were found.
            </div>
          )}
        </div>

        {/* TOTALS */}

        <div className="payslip-totals">
          <div className="payslip-total-card">
            <span>Gross</span>
            <strong>
              {formatMoney(totals.gross)}
            </strong>
          </div>

          <div className="payslip-total-card">
            <span>Gross YTD</span>
            <strong>
              {formatMoney(totals.grossYtd)}
            </strong>
          </div>

          <div className="payslip-total-card">
            <span>Tax YTD</span>
            <strong>
              {formatMoney(totals.taxYtd)}
            </strong>
          </div>

          <div className="payslip-total-card net">
            <span>Net Pay</span>
            <strong>
              {formatMoney(totals.netPay)}
            </strong>
          </div>
        </div>

        {/* YEAR TO DATE */}

        <div className="payslip-ytd-section">
          <div>
            <span>Free Pay YTD</span>
            <strong>
              {formatMoney(totals.freePayYtd)}
            </strong>
          </div>

          <div>
            <span>Balance Forward</span>
            <strong>
              {formatMoney(totals.bfwd)}
            </strong>
          </div>

          <div>
            <span>Carry Forward</span>
            <strong>
              {formatMoney(totals.cfwd)}
            </strong>
          </div>

          <div>
            <span>Total YTD</span>
            <strong>
              {formatMoney(totals.totalYtd)}
            </strong>
          </div>
        </div>

        {/* FOOTER */}

        <div className="payslip-footer">
          <div>
            <Landmark size={15} />
            Payroll Statement
          </div>

          <span>
            Generated from payroll records
          </span>
        </div>
      </div>
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div className="payslip-info-item">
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

function PayrollTable({
  title,
  items,
  formatMoney,
}) {
  return (
    <div className="payroll-group">
      <h3>{title}</h3>

      <div className="payroll-table-wrapper">
        <table className="payroll-table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Description</th>
              <th>Quantity</th>
              <th>Rate</th>
              <th>Amount</th>
              <th>Balance</th>
            </tr>
          </thead>

          <tbody>
            {items.map((item, index) => (
              <tr
                key={`${item.pCode}-${index}`}
              >
                <td>{item.pCode || "—"}</td>

                <td>
                  {item.pName || "—"}
                </td>

                <td>
                  {item.quantity ?? "—"}
                </td>

                <td>
                  {item.quantityRate !== null &&
                  item.quantityRate !== undefined
                    ? formatMoney(
                        item.quantityRate
                      )
                    : "—"}
                </td>

                <td className="amount-cell">
                  {formatMoney(item.amount)}
                </td>

                <td className="amount-cell">
                  {formatMoney(item.balance)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
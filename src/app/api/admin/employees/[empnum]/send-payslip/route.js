import { NextResponse } from "next/server";
import pool from "@/lib/db";
import transporter from "@/lib/mailer";

export async function POST(request, { params }) {
  try {
    const { empnum } = await params;

    if (!empnum) {
      return NextResponse.json(
        {
          success: false,
          message: "Employee number is required.",
        },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `
      SELECT
        empmst.empnum,
        empmst.empname,
        empmst.email_address,

        empmst.m_grs_tytd,
        empmst.m_tax_ytd,
        empmst.m_tfreeytd,
        empmst.m_cfwd,
        empmst.m_bfwd,
        empmst.m_net_pay,
        empmst.m_tot_ytd,
        empmst.m_grs,

        department.description AS department_name,

        paymst.p_switch,
        paymst.y_amt,
        paymst.p_code,
        paymst.balance,
        paymst.y_type,
        paymst.quantity,
        paymst.quantity_rate,
        paymst.quantity_value,
        paymst.m_monthno,
        paymst.period_start,
        paymst.period_end,

        param.p_name,
        param.p_group,

        bank.description AS bank_name,

        emp_grade.description AS grade_name,

        empmst.m_notch,
        empmst.m_pay_rate,
        empmst.m_acct_num,
        empmst.m_location,

        job.description AS job_name,

        pen_fund_admin.description AS pension_admin,

        empmst.pen_pin_code,

        tax_authority.description AS tax_authority,

        empmst.sex,
        empmst.dbirth,
        empmst.ippis_num,
        empmst.f_appdate,
        empmst.union_code

      FROM empmst

      LEFT JOIN bank
        ON empmst.m_pay_type = bank.code

      LEFT JOIN emp_grade
        ON empmst.grade = emp_grade.code

      INNER JOIN department
        ON empmst.dept = department.code

      INNER JOIN paymst
        ON empmst.empnum = paymst.empnum

      INNER JOIN param
        ON paymst.p_code = param.p_code

      INNER JOIN job
        ON empmst.pjob = job.code

      INNER JOIN pen_fund_admin
        ON empmst.pen_fund_admin = pen_fund_admin.code

      INNER JOIN tax_authority
        ON empmst.m_taxcd = tax_authority.code

      WHERE empmst.empnum = $1

      ORDER BY
        paymst.m_monthno ASC,
        paymst.sl_no ASC
      `,
      [empnum]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message:
            "No payroll information was found for this employee.",
        },
        { status: 404 }
      );
    }

    const row = result.rows[0];

    if (!row.email_address) {
      return NextResponse.json(
        {
          success: false,
          message:
            "This employee does not have an email address.",
        },
        { status: 400 }
      );
    }

    const employee = {
      empnum: row.empnum,
      empname: row.empname,
      email: row.email_address,
      department: row.department_name,
      grade: row.grade_name,
      job: row.job_name,
      location: row.m_location,
      ippisNum: row.ippis_num,
      appointmentDate: row.f_appdate,
      unionCode: row.union_code,
      bank: row.bank_name,
      accountNumber: row.m_acct_num,
      pensionAdmin: row.pension_admin,
      pensionPin: row.pen_pin_code,
      taxAuthority: row.tax_authority,
      payRate: row.m_pay_rate,
      notch: row.m_notch,
      sex: row.sex,
      dateOfBirth: row.dbirth,
    };

    const totals = {
      gross: row.m_grs,
      grossYtd: row.m_grs_tytd,
      taxYtd: row.m_tax_ytd,
      freePayYtd: row.m_tfreeytd,
      cfwd: row.m_cfwd,
      bfwd: row.m_bfwd,
      netPay: row.m_net_pay,
      totalYtd: row.m_tot_ytd,
    };

    const items = result.rows.map((item) => ({
      pCode: item.p_code,
      pName: item.p_name,
      amount: item.y_amt,
      balance: item.balance,
      type: item.y_type,
      group: item.p_group,
      quantity: item.quantity,
      quantityRate: item.quantity_rate,
      quantityValue: item.quantity_value,
      month: item.m_monthno,
      periodStart: item.period_start,
      periodEnd: item.period_end,
    }));

    const html = generatePayslipEmail(
      employee,
      totals,
      items
    );

    await transporter.sendMail({
      from:
        process.env.SMTP_FROM ||
        process.env.SMTP_USER,

      to: employee.email,

      subject: `Payslip - ${employee.empname} (${employee.empnum})`,

      text: `
Dear ${employee.empname},

Your payslip is available below in HTML format.

Employee Number: ${employee.empnum}

Regards,
Payroll Administration
      `.trim(),

      html,
    });

    return NextResponse.json({
      success: true,
      message: `Payslip successfully sent to ${employee.email}.`,
    });
  } catch (error) {
    console.error(
      "SEND PAYSLIP ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Failed to send payslip.",
        error: error.message,
        code: error.code || null,
      },
      { status: 500 }
    );
  }
}

function generatePayslipEmail(
  employee,
  totals,
  items
) {
  try {
    const money = (value) => {
      try {
        return `₦${Number(
          value || 0
        ).toLocaleString("en-NG", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}`;
      } catch (error) {
        console.error(
          "FORMAT MONEY ERROR:",
          error
        );

        return "₦0.00";
      }
    };

    const date = (value) => {
      try {
        if (!value) {
          return "—";
        }

        const result = new Date(value);

        if (Number.isNaN(result.getTime())) {
          return "—";
        }

        return result.toLocaleDateString(
          "en-NG",
          {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }
        );
      } catch (error) {
        console.error(
          "FORMAT DATE ERROR:",
          error
        );

        return "—";
      }
    };

    const escape = (value) => {
      try {
        return String(value ?? "")
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;")
          .replace(/'/g, "&#039;");
      } catch (error) {
        console.error(
          "ESCAPE HTML ERROR:",
          error
        );

        return "";
      }
    };

    const payrollRows = items
      .map(
        (item) => `
          <tr>
            <td>${escape(item.pCode)}</td>

            <td>${escape(item.pName)}</td>

            <td>
              ${escape(
                item.quantity ?? "—"
              )}
            </td>

            <td>
              ${
                item.quantityRate !== null &&
                item.quantityRate !== undefined
                  ? money(item.quantityRate)
                  : "—"
              }
            </td>

            <td>
              ${money(item.amount)}
            </td>

            <td>
              ${money(item.balance)}
            </td>
          </tr>
        `
      )
      .join("");

    return `
<!DOCTYPE html>

<html>
<head>

<meta charset="UTF-8">

<meta
  name="viewport"
  content="width=device-width, initial-scale=1.0"
/>

<title>
  Payslip - ${escape(employee.empnum)}
</title>

</head>

<body
  style="
    margin:0;
    padding:0;
    background:#f3f4f6;
    color:#111827;
    font-family:Arial,Helvetica,sans-serif;
  "
>

<table
  width="100%"
  cellpadding="0"
  cellspacing="0"
  border="0"
  style="background:#f3f4f6;padding:30px 15px;"
>

<tr>

<td align="center">

<table
  width="700"
  cellpadding="0"
  cellspacing="0"
  border="0"
  style="
    max-width:700px;
    width:100%;
    background:#ffffff;
    border:1px solid #e5e7eb;
  "
>

<!-- HEADER -->

<tr>

<td
  style="
    padding:30px;
    border-bottom:1px solid #e5e7eb;
  "
>

<table
  width="100%"
  cellpadding="0"
  cellspacing="0"
>

<tr>

<td>

<h1
  style="
    margin:0;
    font-size:24px;
    color:#111827;
  "
>
  PAYSLIP
</h1>

<p
  style="
    margin:6px 0 0;
    font-size:13px;
    color:#6b7280;
  "
>
  Employee Payroll Statement
</p>

</td>

<td
  align="right"
>

<p
  style="
    margin:0;
    font-size:11px;
    color:#6b7280;
  "
>
  Employee Number
</p>

<strong
  style="
    font-size:15px;
    color:#111827;
  "
>
  ${escape(employee.empnum)}
</strong>

</td>

</tr>

</table>

</td>

</tr>


<!-- EMPLOYEE INFORMATION -->

<tr>

<td style="padding:25px 30px 10px;">

<h2
  style="
    margin:0 0 15px;
    font-size:15px;
    color:#111827;
  "
>
  Employee Information
</h2>

<table
  width="100%"
  cellpadding="8"
  cellspacing="0"
>

<tr>

<td width="50%">

<span
  style="
    display:block;
    font-size:11px;
    color:#6b7280;
  "
>
  Employee Name
</span>

<strong>
  ${escape(employee.empname)}
</strong>

</td>

<td width="50%">

<span
  style="
    display:block;
    font-size:11px;
    color:#6b7280;
  "
>
  Department
</span>

<strong>
  ${escape(employee.department)}
</strong>

</td>

</tr>

<tr>

<td>

<span
  style="
    display:block;
    font-size:11px;
    color:#6b7280;
  "
>
  Job
</span>

<strong>
  ${escape(employee.job)}
</strong>

</td>

<td>

<span
  style="
    display:block;
    font-size:11px;
    color:#6b7280;
  "
>
  Grade
</span>

<strong>
  ${escape(employee.grade)}
</strong>

</td>

</tr>

<tr>

<td>

<span
  style="
    display:block;
    font-size:11px;
    color:#6b7280;
  "
>
  Location
</span>

<strong>
  ${escape(employee.location)}
</strong>

</td>

<td>

<span
  style="
    display:block;
    font-size:11px;
    color:#6b7280;
  "
>
  IPPIS Number
</span>

<strong>
  ${escape(employee.ippisNum)}
</strong>

</td>

</tr>

<tr>

<td>

<span
  style="
    display:block;
    font-size:11px;
    color:#6b7280;
  "
>
  Appointment Date
</span>

<strong>
  ${date(employee.appointmentDate)}
</strong>

</td>

<td>

<span
  style="
    display:block;
    font-size:11px;
    color:#6b7280;
  "
>
  Union Code
</span>

<strong>
  ${escape(employee.unionCode)}
</strong>

</td>

</tr>

</table>

</td>

</tr>


<!-- PAYROLL INFORMATION -->

<tr>

<td style="padding:20px 30px 10px;">

<h2
  style="
    margin:0 0 15px;
    font-size:15px;
    color:#111827;
  "
>
  Payroll Information
</h2>

<table
  width="100%"
  cellpadding="8"
  cellspacing="0"
>

<tr>

<td width="50%">

<span style="font-size:11px;color:#6b7280;">
  Bank
</span>

<br>

<strong>
  ${escape(employee.bank)}
</strong>

</td>

<td width="50%">

<span style="font-size:11px;color:#6b7280;">
  Account Number
</span>

<br>

<strong>
  ${escape(employee.accountNumber)}
</strong>

</td>

</tr>

<tr>

<td>

<span style="font-size:11px;color:#6b7280;">
  Pay Rate
</span>

<br>

<strong>
  ${money(employee.payRate)}
</strong>

</td>

<td>

<span style="font-size:11px;color:#6b7280;">
  Notch
</span>

<br>

<strong>
  ${escape(employee.notch)}
</strong>

</td>

</tr>

<tr>

<td>

<span style="font-size:11px;color:#6b7280;">
  Tax Authority
</span>

<br>

<strong>
  ${escape(employee.taxAuthority)}
</strong>

</td>

<td>

<span style="font-size:11px;color:#6b7280;">
  Pension Administrator
</span>

<br>

<strong>
  ${escape(employee.pensionAdmin)}
</strong>

</td>

</tr>

<tr>

<td>

<span style="font-size:11px;color:#6b7280;">
  Pension PIN
</span>

<br>

<strong>
  ${escape(employee.pensionPin)}
</strong>

</td>

<td>

<span style="font-size:11px;color:#6b7280;">
  Union Code
</span>

<br>

<strong>
  ${escape(employee.unionCode)}
</strong>

</td>

</tr>

</table>

</td>

</tr>


<!-- PAYROLL DETAILS -->

<tr>

<td style="padding:20px 30px;">

<h2
  style="
    margin:0 0 15px;
    font-size:15px;
    color:#111827;
  "
>
  Payroll Details
</h2>

<table
  width="100%"
  cellpadding="8"
  cellspacing="0"
  border="0"
  style="
    border-collapse:collapse;
    font-size:12px;
  "
>

<thead>

<tr style="background:#111827;color:#ffffff;">

<th align="left">
  Code
</th>

<th align="left">
  Description
</th>

<th align="right">
  Quantity
</th>

<th align="right">
  Rate
</th>

<th align="right">
  Amount
</th>

<th align="right">
  Balance
</th>

</tr>

</thead>

<tbody>

${payrollRows}

</tbody>

</table>

</td>

</tr>


<!-- TOTALS -->

<tr>

<td style="padding:10px 30px 30px;">

<h2
  style="
    margin:0 0 15px;
    font-size:15px;
  "
>
  Payroll Totals
</h2>

<table
  width="100%"
  cellpadding="10"
  cellspacing="0"
>

<tr>

<td>
  Gross
</td>

<td align="right">
  <strong>
    ${money(totals.gross)}
  </strong>
</td>

</tr>

<tr>

<td>
  Gross YTD
</td>

<td align="right">
  <strong>
    ${money(totals.grossYtd)}
  </strong>
</td>

</tr>

<tr>

<td>
  Tax YTD
</td>

<td align="right">
  <strong>
    ${money(totals.taxYtd)}
  </strong>
</td>

</tr>

<tr>

<td>
  Free Pay YTD
</td>

<td align="right">
  <strong>
    ${money(totals.freePayYtd)}
  </strong>
</td>

</tr>

<tr>

<td>
  Balance Forward
</td>

<td align="right">
  <strong>
    ${money(totals.bfwd)}
  </strong>
</td>

</tr>

<tr>

<td>
  Carry Forward
</td>

<td align="right">
  <strong>
    ${money(totals.cfwd)}
  </strong>
</td>

</tr>

<tr>

<td>
  Total YTD
</td>

<td align="right">
  <strong>
    ${money(totals.totalYtd)}
  </strong>
</td>

</tr>

<tr>

<td
  style="
    padding-top:18px;
    font-size:17px;
  "
>
  <strong>
    NET PAY
  </strong>
</td>

<td
  align="right"
  style="
    padding-top:18px;
    font-size:18px;
  "
>
  <strong>
    ${money(totals.netPay)}
  </strong>
</td>

</tr>

</table>

</td>

</tr>


<!-- FOOTER -->

<tr>

<td
  style="
    padding:20px 30px;
    background:#f9fafb;
    border-top:1px solid #e5e7eb;
    text-align:center;
    font-size:11px;
    color:#6b7280;
  "
>

Payroll Statement<br>

Generated from payroll records.

</td>

</tr>

</table>

</td>

</tr>

</table>

</body>

</html>
`;
  } catch (error) {
    console.error(
      "GENERATE PAYSLIP HTML ERROR:",
      error
    );

    throw error;
  }
}
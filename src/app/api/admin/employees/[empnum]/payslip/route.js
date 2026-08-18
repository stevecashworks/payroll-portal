import { NextResponse } from "next/server";
import pool from "@/lib/db";

export async function GET(request, { params }) {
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
            "No payslip data found for this employee.",
        },
        { status: 404 }
      );
    }

    const firstRow = result.rows[0];

    const employee = {
      empnum: firstRow.empnum,
      empname: firstRow.empname,
      department: firstRow.department_name,
      grade: firstRow.grade_name,
      job: firstRow.job_name,
      location: firstRow.m_location,
      sex: firstRow.sex,
      dateOfBirth: firstRow.dbirth,
      ippisNum: firstRow.ippis_num,
      appointmentDate: firstRow.f_appdate,
      unionCode: firstRow.union_code,
      bank: firstRow.bank_name,
      accountNumber: firstRow.m_acct_num,
      pensionAdmin: firstRow.pension_admin,
      pensionPin: firstRow.pen_pin_code,
      taxAuthority: firstRow.tax_authority,
      payRate: firstRow.m_pay_rate,
      notch: firstRow.m_notch,
    };

    const totals = {
      grossYtd: firstRow.m_grs_tytd,
      taxYtd: firstRow.m_tax_ytd,
      freePayYtd: firstRow.m_tfreeytd,
      cfwd: firstRow.m_cfwd,
      bfwd: firstRow.m_bfwd,
      netPay: firstRow.m_net_pay,
      totalYtd: firstRow.m_tot_ytd,
      gross: firstRow.m_grs,
    };

    const items = result.rows.map((row) => ({
      pCode: row.p_code,
      pName: row.p_name,
      amount: row.y_amt,
      balance: row.balance,
      type: row.y_type,
      group: row.p_group,
      switch: row.p_switch,
      quantity: row.quantity,
      quantityRate: row.quantity_rate,
      quantityValue: row.quantity_value,
      month: row.m_monthno,
      periodStart: row.period_start,
      periodEnd: row.period_end,
    }));

    return NextResponse.json({
      success: true,
      employee,
      totals,
      items,
    });
  } catch (error) {
    console.log(
      "GET PAYSLIP ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch payslip data.",
        error: error.message,
        code: error.code || null,
      },
      { status: 500 }
    );
  }
}
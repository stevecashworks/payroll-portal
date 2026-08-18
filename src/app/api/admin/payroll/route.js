import { NextResponse } from "next/server";
import pool from "@/lib/db";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search")?.trim() || "";
    const month = searchParams.get("month")?.trim() || "";

    const values = [];
    const conditions = [];

    if (search) {
      values.push(`%${search}%`);

      conditions.push(`
        (
          empmst.empnum ILIKE $${values.length}
          OR empmst.empname ILIKE $${values.length}
          OR param.p_code ILIKE $${values.length}
          OR param.p_name ILIKE $${values.length}
        )
      `);
    }

    if (month) {
      values.push(month);

      conditions.push(`
        paymst.m_monthno = $${values.length}
      `);
    }

    const whereClause =
      conditions.length > 0
        ? `WHERE ${conditions.join(" AND ")}`
        : "";

    const result = await pool.query(
      `
      SELECT
        paymst.empnum,
        empmst.empname,

        paymst.p_code,
        param.p_name,

        paymst.y_amt,
        paymst.p_switch,

        paymst.quantity,
        paymst.quantity_rate,
        paymst.quantity_value,

        paymst.y_type,
        paymst.y_fd_amt,

        paymst.m_monthno,
        paymst.sl_no,

        paymst.balance,

        paymst.dept,
        department.description AS department_name,

        paymst.grade,
        emp_grade.description AS grade_name,

        paymst.pjob,
        job.description AS job_name,

        paymst.union_code,

        paymst.period_start,
        paymst.period_end,

        param.p_group

      FROM paymst

      INNER JOIN empmst
        ON paymst.empnum = empmst.empnum

      LEFT JOIN department
        ON paymst.dept = department.code

      LEFT JOIN emp_grade
        ON paymst.grade = emp_grade.code

      LEFT JOIN job
        ON paymst.pjob = job.code

      INNER JOIN param
        ON paymst.p_code = param.p_code

      ${whereClause}

      ORDER BY
        empmst.empnum ASC,
        paymst.m_monthno DESC,
        paymst.sl_no ASC
      `,
      values
    );

    return NextResponse.json({
      success: true,
      payroll: result.rows,
    });
  } catch (error) {
    console.error("GET PAYROLL ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch payroll records.",
        error: error.message,
        code: error.code || null,
      },
      {
        status: 500,
      }
    );
  }
}
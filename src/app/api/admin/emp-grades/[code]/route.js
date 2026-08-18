import { NextResponse } from "next/server";
import pool from "@/lib/db";

export async function DELETE(request, context) {
  try {
    const { code } = await context.params;

    if (!code) {
      return NextResponse.json(
        {
          success: false,
          message: "Employee grade code is required.",
        },
        { status: 400 }
      );
    }

    const grade = await pool.query(
      `
        SELECT code
        FROM emp_grade
        WHERE code = $1
        LIMIT 1
      `,
      [code]
    );

    if (grade.rows.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Employee grade not found.",
        },
        { status: 404 }
      );
    }

    const employeeUsage = await pool.query(
      `
        SELECT COUNT(*)::integer AS count
        FROM empmst
        WHERE grade = $1
      `,
      [code]
    );

    const employeeCount =
      employeeUsage.rows[0]?.count || 0;

    if (employeeCount > 0) {
      return NextResponse.json(
        {
          success: false,
          message:
            "This employee grade cannot be deleted because employees are assigned to it.",
          count: employeeCount,
        },
        { status: 409 }
      );
    }

    const payrollUsage = await pool.query(
      `
        SELECT COUNT(*)::integer AS count
        FROM paymst
        WHERE grade = $1
      `,
      [code]
    );

    const payrollCount =
      payrollUsage.rows[0]?.count || 0;

    if (payrollCount > 0) {
      return NextResponse.json(
        {
          success: false,
          message:
            "This employee grade cannot be deleted because payroll records are assigned to it.",
          count: payrollCount,
        },
        { status: 409 }
      );
    }

    const result = await pool.query(
      `
        DELETE FROM emp_grade
        WHERE code = $1
        RETURNING
          code,
          description,
          grade_number,
          category
      `,
      [code]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Employee grade not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message:
        "Employee grade deleted successfully.",
      data: result.rows[0],
    });
  } catch (error) {
    console.error(
      "DELETE EMP GRADE ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Failed to delete employee grade.",
        error: error.message,
        code: error.code,
      },
      { status: 500 }
    );
  }
}
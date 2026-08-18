import { NextResponse } from "next/server";
import pool from "@/lib/db";

export async function GET(request, context) {
  try {
    const { code } = await context.params;

    if (!code) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Department code is required.",
        },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `
        SELECT
          code,
          description
        FROM department
        WHERE code = $1
        LIMIT 1
      `,
      [code]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Department not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: result.rows[0],
    });
  } catch (error) {
    console.error(
      "GET DEPARTMENT ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Failed to load department.",
        error: error.message,
      },
      { status: 500 }
    );
  }
}

export async function PUT(request, context) {
  try {
    const { code } = await context.params;

    if (!code) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Department code is required.",
        },
        { status: 400 }
      );
    }

    const body = await request.json();

    const description =
      body.description?.trim();

    if (!description) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Department description is required.",
        },
        { status: 400 }
      );
    }

    if (description.length > 50) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Department description cannot exceed 50 characters.",
        },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `
        UPDATE department
        SET description = $1
        WHERE code = $2
        RETURNING
          code,
          description
      `,
      [description, code]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Department not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message:
        "Department updated successfully.",
      data: result.rows[0],
    });
  } catch (error) {
    console.error(
      "UPDATE DEPARTMENT ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Failed to update department.",
        error: error.message,
        code: error.code,
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request, context) {
  try {
    const { code } = await context.params;

    if (!code) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Department code is required.",
        },
        { status: 400 }
      );
    }

    const department = await pool.query(
      `
        SELECT code
        FROM department
        WHERE code = $1
        LIMIT 1
      `,
      [code]
    );

    if (department.rows.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Department not found.",
        },
        { status: 404 }
      );
    }

    const employeeUsage = await pool.query(
      `
        SELECT COUNT(*)::integer AS count
        FROM empmst
        WHERE dept = $1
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
            "This department cannot be deleted because employees are assigned to it.",
          count: employeeCount,
        },
        { status: 409 }
      );
    }

    const payrollUsage = await pool.query(
      `
        SELECT COUNT(*)::integer AS count
        FROM paymst
        WHERE dept = $1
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
            "This department cannot be deleted because payroll records are assigned to it.",
          count: payrollCount,
        },
        { status: 409 }
      );
    }

    const result = await pool.query(
      `
        DELETE FROM department
        WHERE code = $1
        RETURNING
          code,
          description
      `,
      [code]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Department not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message:
        "Department deleted successfully.",
      data: result.rows[0],
    });
  } catch (error) {
    console.error(
      "DELETE DEPARTMENT ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Failed to delete department.",
        error: error.message,
        code: error.code,
      },
      { status: 500 }
    );
  }
}
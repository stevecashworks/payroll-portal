import { NextResponse } from "next/server";
import pool from "@/lib/db";

export async function GET() {
  try {
    const result = await pool.query(`
      SELECT
        code,
        description,
        grade_number,
        category
      FROM emp_grade
      ORDER BY grade_number ASC NULLS LAST, code ASC
    `);

    return NextResponse.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    console.error(
      "GET EMP GRADES ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Failed to load employee grades.",
        error: error.message,
        code: error.code,
      },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();

    const code = String(
      body.code ?? ""
    ).trim();

    const description = String(
      body.description ?? ""
    ).trim();

    const gradeNumberValue =
      body.grade_number;

    const category = String(
      body.category ?? ""
    ).trim();

    if (!code) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Grade code is required.",
        },
        { status: 400 }
      );
    }

    if (code.length > 5) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Grade code cannot exceed 5 characters.",
        },
        { status: 400 }
      );
    }

    if (description.length > 50) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Description cannot exceed 50 characters.",
        },
        { status: 400 }
      );
    }

    if (category.length > 5) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Category cannot exceed 5 characters.",
        },
        { status: 400 }
      );
    }

    let gradeNumber = null;

    if (
      gradeNumberValue !== null &&
      gradeNumberValue !== undefined &&
      String(gradeNumberValue).trim() !== ""
    ) {
      gradeNumber = Number(
        gradeNumberValue
      );

      if (
        !Number.isInteger(
          gradeNumber
        )
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Grade number must be an integer.",
          },
          { status: 400 }
        );
      }
    }

    const existing =
      await pool.query(
        `
          SELECT code
          FROM emp_grade
          WHERE code = $1
          LIMIT 1
        `,
        [code]
      );

    if (existing.rows.length > 0) {
      return NextResponse.json(
        {
          success: false,
          message:
            "A grade with this code already exists.",
        },
        { status: 409 }
      );
    }

    const result =
      await pool.query(
        `
          INSERT INTO emp_grade (
            code,
            description,
            grade_number,
            category
          )
          VALUES ($1, $2, $3, $4)
          RETURNING
            code,
            description,
            grade_number,
            category
        `,
        [
          code,
          description || null,
          gradeNumber,
          category || null,
        ]
      );

    return NextResponse.json(
      {
        success: true,
        message:
          "Employee grade created successfully.",
        data: result.rows[0],
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(
      "CREATE EMP GRADE ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Failed to create employee grade.",
        error: error.message,
        code: error.code,
      },
      { status: 500 }
    );
  }
}
import { NextResponse } from "next/server";
import pool from "@/lib/db";

export async function GET() {
  try {
    const result = await pool.query(`
      SELECT
        code,
        description
      FROM department
      ORDER BY code ASC
    `);

    return NextResponse.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    console.error(
      "GET DEPARTMENTS ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Failed to load departments.",
        error: error.message,
      },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();

    const code = body.code?.trim();
    const description =
      body.description?.trim();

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

    if (code.length > 5) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Department code cannot exceed 5 characters.",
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

    const existing = await pool.query(
      `
        SELECT code
        FROM department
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
            "A department with this code already exists.",
        },
        { status: 409 }
      );
    }

    const result = await pool.query(
      `
        INSERT INTO department (
          code,
          description
        )
        VALUES ($1, $2)
        RETURNING
          code,
          description
      `,
      [code, description]
    );

    return NextResponse.json(
      {
        success: true,
        message:
          "Department created successfully.",
        data: result.rows[0],
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(
      "CREATE DEPARTMENT ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Failed to create department.",
        error: error.message,
        code: error.code,
      },
      { status: 500 }
    );
  }
}
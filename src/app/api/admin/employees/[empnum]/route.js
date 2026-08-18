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
        SELECT *
        FROM empmst
        WHERE empnum = $1
      `,
      [empnum]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Employee not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      employee: result.rows[0],
    });
  } catch (error) {
    console.error(
      "GET EMPLOYEE DETAILS ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch employee.",
        error: error.message,
        code: error.code || null,
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  const client = await pool.connect();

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

    await client.query("BEGIN");

    // Delete payroll records belonging to the employee first
    await client.query(
      `
        DELETE FROM paymst
        WHERE empnum = $1
      `,
      [empnum]
    );

    // Delete the employee
    const result = await client.query(
      `
        DELETE FROM empmst
        WHERE empnum = $1
        RETURNING empnum, empname
      `,
      [empnum]
    );

    if (result.rowCount === 0) {
      await client.query("ROLLBACK");

      return NextResponse.json(
        {
          success: false,
          message: "Employee not found.",
        },
        { status: 404 }
      );
    }

    await client.query("COMMIT");

    return NextResponse.json({
      success: true,
      message: `${result.rows[0].empname} was deleted successfully.`,
      data: result.rows[0],
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("DELETE EMPLOYEE ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to delete employee.",
        error: error.message,
        code: error.code,
      },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}
export async function PUT(request, {params}){
  try{
    console.log(params)
    const client= await pool.connect()
  }
  catch(err){
    console.log(err)
  }
}
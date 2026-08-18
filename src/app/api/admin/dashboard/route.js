import pool from "@/lib/db";

export async function GET() {
  try {
    const employeeResult = await pool.query(`
      SELECT COUNT(*)::int AS total
      FROM empmst
    `);

    const payrollResult = await pool.query(`
      SELECT COUNT(*)::int AS total
      FROM paymst
    `);

    const payslipEmployeeResult = await pool.query(`
      SELECT COUNT(DISTINCT empnum)::int AS total
      FROM paymst
    `);

    return Response.json({
      success: true,
      data: {
        totalEmployees: employeeResult.rows[0].total,
        totalPayrollRecords: payrollResult.rows[0].total,
        totalPayslips: payslipEmployeeResult.rows[0].total,
      },
    });
  } catch (error) {
    console.error("DASHBOARD ERROR:", error);

    return Response.json(
      {
        success: false,
        message: "Failed to retrieve dashboard data",
        error: error.message,
        code: error.code,
      },
      { status: 500 }
    );
  }
}
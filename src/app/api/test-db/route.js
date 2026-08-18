import pool from "@/lib/db";

export async function GET() {
  try {
    const result = await pool.query(`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
      ORDER BY table_name;
    `);

    return Response.json({
      success: true,
      tables: result.rows,
    });
  } catch (error) {
    console.error("DATABASE ERROR:", error);

    return Response.json(
      {
        success: false,
        message: "Failed to retrieve database tables",
        error: error.message,
        code: error.code,
      },
      { status: 500 }
    );
  }
}
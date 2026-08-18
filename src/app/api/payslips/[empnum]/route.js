import pool from "@/lib/db";

export async function GET(request, { params }) {
  const client = await pool.connect();

  try {
    const { empnum } = await params;

    const result = await client.query(
      `
      SELECT
        empmst.empnum,
        empmst.empname,
        empmst.m_grs_tytd,
        empmst.m_tax_ytd,
        empmst.m_tfreeytd,
        empmst.m_cfwd,
        empmst.m_bfwd,

        department.description AS department,

        paymst.p_switch,
        paymst.y_amt,
        paymst.p_code,

        param.p_name,

        paymst.balance,
        param.p_group,

        bank.description AS bank,
        emp_grade.description AS grade,

        empmst.m_notch,
        paymst.y_type,
        empmst.m_pay_rate,
        empmst.m_acct_num,
        empmst.m_tot_ytd,
        paymst.quantity,
        empmst.m_location,

        job.description AS job,

        pen_fund_admin.description AS pension_fund_admin,
        empmst.pen_pin_code,

        tax_authority.description AS tax_authority,

        empmst.sex,
        empmst.dbirth,
        empmst.ippis_num,
        empmst.f_appdate,
        empmst.union_code,

        empmst.email_address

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

      ORDER BY paymst.sl_no;
      `,
      [empnum]
    );

    if (result.rows.length === 0) {
      return Response.json(
        {
          success: false,
          message: "Payslip not found",
        },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    console.error("PAYSLIP QUERY ERROR:", error);

    return Response.json(
      {
        success: false,
        message: "Failed to retrieve payslip",
        error: error.message,
        code: error.code,
      },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}
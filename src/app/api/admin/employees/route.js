import pool from "@/lib/db";

export async function GET() {
  try {
    const result = await pool.query(`
      SELECT
        e.empnum,
        e.empname,
        e.email_address,
        e.tel,
        e.dept,
        d.description AS department,
        e.grade,
        g.description AS grade_description,
        e.pjob,
        j.description AS job,
        e.estatus,
        e.m_pay_rate,
        e.m_location,
        e.sex,
        e.dbirth,
        e.m_acct_num,
        e.ippis_num
      FROM empmst e
      LEFT JOIN department d
        ON e.dept = d.code
      LEFT JOIN emp_grade g
        ON e.grade = g.code
      LEFT JOIN job j
        ON e.pjob = j.code
      ORDER BY e.empnum ASC
    `);

    return Response.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    console.error("GET EMPLOYEES ERROR:", error);

    return Response.json(
      {
        success: false,
        message: "Failed to retrieve employees.",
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

    const {
      empnum,
      empname,
      email_address,
      tel,
      dept,
      grade,
      pjob,
      sex,
      dbirth,
      state,
      lga,
      radd1,
      radd2,
      m_pay_type,
      m_acct_num,
      m_pay_rate,
      m_taxcd,
      tax_number,
      pen_fund_admin,
      pen_pin_code,
      union_code,
      m_location,
    } = body;

    if (!empnum || !empname || !email_address) {
      return Response.json(
        {
          success: false,
          message:
            "Employee number, employee name and email address are required.",
        },
        { status: 400 }
      );
    }

    const existingEmployee = await pool.query(
      `
        SELECT empnum
        FROM empmst
        WHERE empnum = $1
      `,
      [empnum]
    );

    if (existingEmployee.rows.length > 0) {
      return Response.json(
        {
          success: false,
          message: `Employee number ${empnum} already exists.`,
        },
        { status: 409 }
      );
    }

    const result = await pool.query(
      `
      INSERT INTO empmst (
        empnum,
        empname,
        maiden_nam,
        radd1,
        radd2,
        padd1,
        padd2,
        tel,
        dept,
        medate,
        estatus,
        grade,
        mstatus,
        sex,
        dbirth,
        state,
        lga,
        religion,
        edate,
        jjob,
        f_appdate,
        pjob,
        p_appdate,
        cdate,
        rescode,
        lev,
        m_notch,
        nation,
        m_location,
        m_pay_type,
        m_pay_rate,
        m_free_pay,
        m_taxcd,
        m_paypoint,
        m_acct_num,
        m_termdate,
        m_remuncd,
        m_grs_tytd,
        m_tax_ytd,
        m_tfreeytd,
        m_midmflg,
        m_net_pay,
        m_yind,
        m_hind,
        m_qind,
        m_pay_freq,
        m_cfwd,
        m_bfwd,
        m_grs,
        m_tot_ytd,
        done,
        selected,
        mid_month_pay,
        tax_type,
        last_basic,
        terminated,
        job_value,
        conflict_of_interest,
        staff_type,
        secondee_type,
        secondment_start,
        secondment_end,
        complexion,
        colour_of_eyes,
        colour_of_hair,
        height,
        expatriate,
        pension_date,
        home_phone,
        place_of_birth,
        leaving_detail,
        home_town,
        email_address,
        periods_paid,
        tax_number,
        account_type,
        m_tind,
        pay_start_date,
        last_pay_date,
        pen_fund_admin,
        pen_pin_code,
        union_code,
        ippis_num
      )
      VALUES (
        $1,
        $2,
        NULL,
        $3,
        $4,
        NULL,
        NULL,
        $5,
        $6,
        NULL,
        'A',
        $7,
        'S',
        $8,
        $9,
        $10,
        $11,
        NULL,
        CURRENT_TIMESTAMP,
        NULL,
        CURRENT_TIMESTAMP,
        $12,
        NULL,
        NULL,
        NULL,
        0,
        0,
        NULL,
        $13,
        $14,
        $15,
        0,
        $16,
        NULL,
        $17,
        NULL,
        0,
        0,
        0,
        0,
        NULL,
        0,
        NULL,
        NULL,
        NULL,
        'M',
        0,
        0,
        0,
        0,
        'N',
        'N',
        0,
        NULL,
        0,
        'N',
        NULL,
        NULL,
        NULL,
        NULL,
        NULL,
        NULL,
        NULL,
        NULL,
        NULL,
        NULL,
        NULL,
        NULL,
        NULL,
        NULL,
        NULL,
        NULL,
        $18,
        0,
        $19,
        NULL,
        NULL,
        NULL,
        NULL,
        $20,
        $21,
        $22,
        NULL
      )
      RETURNING
        empnum,
        empname,
        email_address
      `,
      [
        empnum,
        empname,
        radd1 || null,
        radd2 || null,
        tel || null,
        dept || null,
        grade || null,
        sex || null,
        dbirth || null,
        state || null,
        lga || null,
        pjob || null,
        m_location || null,
        m_pay_type || null,
        Number(m_pay_rate) || 0,
        m_taxcd || null,
        m_acct_num || null,
        email_address,
        tax_number || null,
        pen_fund_admin || null,
        pen_pin_code || null,
        union_code || null,
      ]
    );

    return Response.json(
      {
        success: true,
        message: "Employee created successfully.",
        data: result.rows[0],
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("CREATE EMPLOYEE ERROR:", error);

    return Response.json(
      {
        success: false,
        message: "Failed to create employee.",
        error: error.message,
        code: error.code,
      },
      { status: 500 }
    );
  }
}
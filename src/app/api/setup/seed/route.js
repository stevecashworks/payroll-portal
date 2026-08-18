import pool from "@/lib/db";

export async function GET() {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // --------------------------------------------------
    // Department
    // --------------------------------------------------
    await client.query(
      `
      INSERT INTO department (code, description)
      VALUES ($1, $2)
      ON CONFLICT (code) DO NOTHING
      `,
      ["D001", "Information Technology"]
    );

    // --------------------------------------------------
    // Employee Grade
    // --------------------------------------------------
    await client.query(
      `
      INSERT INTO emp_grade (
        code,
        description,
        grade_number,
        category
      )
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (code) DO NOTHING
      `,
      ["G001", "Senior Developer", 1, "TECH"]
    );

    // --------------------------------------------------
    // Job
    // --------------------------------------------------
    await client.query(
      `
      INSERT INTO job (
        code,
        description,
        reference_indicator,
        org_chart
      )
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (code) DO NOTHING
      `,
      [
        "J001",
        "Software Developer",
        "DEV",
        "Technology Department",
      ]
    );

    // --------------------------------------------------
    // Bank
    // --------------------------------------------------
    await client.query(
      `
      INSERT INTO bank (code, description)
      VALUES ($1, $2)
      ON CONFLICT (code) DO NOTHING
      `,
      ["B001", "Test Bank"]
    );

    // --------------------------------------------------
    // Pension Fund Administrator
    // --------------------------------------------------
    await client.query(
      `
      INSERT INTO pen_fund_admin (code, description)
      VALUES ($1, $2)
      ON CONFLICT (code) DO NOTHING
      `,
      ["P001", "Test Pension Administrator"]
    );

    // --------------------------------------------------
    // Tax Authority
    // --------------------------------------------------
    await client.query(
      `
      INSERT INTO tax_authority (
        code,
        description,
        account_code
      )
      VALUES ($1, $2, $3)
      ON CONFLICT (code) DO NOTHING
      `,
      ["T001", "Test Tax Authority", "TAX001"]
    );

    // --------------------------------------------------
    // Union
    // --------------------------------------------------
    await client.query(
      `
      INSERT INTO union_types (
        code,
        description,
        dues_amount,
        dues_percent,
        welfare_amount,
        welfare_percent
      )
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (code) DO NOTHING
      `,
      [
        "U001",
        "Test Workers Union",
        1000.00,
        1.00,
        500.00,
        0.50,
      ]
    );

    // --------------------------------------------------
    // Payroll Parameters
    // --------------------------------------------------

    const insertParam = async (
      code,
      name,
      type,
      taxable,
      group
    ) => {
      try {
        await client.query(
          `
          INSERT INTO param (
            p_code,
            p_name,
            p_pswitch,
            p_type,
            p_txble,

            p_val1,
            p_val2,
            p_val3,
            p_val4,
            p_val5,
            p_val6,
            p_val7,
            p_val8,
            p_val9,
            p_val10,
            p_val11,
            p_val12,
            p_val13,
            p_val14,
            p_val15,
            p_val16,
            p_val17,
            p_val18,
            p_val19,
            p_val20,

            p_glcode,
            p_maxval,
            p_minval,
            p_maxtax,
            p_maxval2,
            p_minval2,

            p_group,
            non_taxable,
            percent_on_payslip,
            mid_month_percent,

            employer_cr,
            employer_dr,

            frequency,
            auto_post,
            non_tax_basic,
            non_tax_constant,
            prorate,
            auto_post_category,
            p_definition
          )
          VALUES (
            $1, $2, $3, $4, $5,

            0, 0, 0, 0, 0,
            0, 0, 0, 0, 0,
            0, 0, 0, 0, 0,
            0, 0, 0, 0, 0,

            NULL,
            0,
            0,
            0,
            0,
            0,

            $6,
            0,
            100,
            100,

            NULL,
            NULL,

            12,
            NULL,
            NULL,
            0,
            NULL,
            NULL,
            NULL
          )
          ON CONFLICT (p_code) DO NOTHING
          `,
          [
            code,
            name,
            type,
            taxable,
            "Y",
            group,
          ]
        );
      } catch (error) {
        throw error;
      }
    };

    await insertParam(
      "P001",
      "Basic Salary",
      "E",
      "Y",
      "E"
    );

    await insertParam(
      "P002",
      "Housing Allowance",
      "E",
      "Y",
      "E"
    );

    await insertParam(
      "P003",
      "PAYE Tax",
      "D",
      "Y",
      "D"
    );

    // --------------------------------------------------
    // Employee
    // --------------------------------------------------
    await client.query(
      `
      INSERT INTO empmst (
        empnum,
        empname,
        dept,
        grade,
        sex,
        dbirth,
        edate,
        pjob,
        f_appdate,
        m_location,
        m_pay_type,
        m_pay_rate,
        m_free_pay,
        m_taxcd,
        m_acct_num,
        m_grs_tytd,
        m_tax_ytd,
        m_tfreeytd,
        m_net_pay,
        m_cfwd,
        m_bfwd,
        m_grs,
        m_tot_ytd,
        terminated,
        pen_fund_admin,
        pen_pin_code,
        union_code,
        ippis_num,
        email_address
      )
      VALUES (
        $1, $2, $3, $4, $5,
        $6, $7, $8, $9, $10,
        $11, $12, $13, $14, $15,
        $16, $17, $18, $19, $20,
        $21, $22, $23, $24, $25,
        $26, $27, $28, $29
      )
      ON CONFLICT (empnum) DO NOTHING
      `,
      [
        "00001",
        "Test Employee",
        "D001",
        "G001",
        "M",

        "1995-06-15",
        "2022-01-10",
        "J001",
        "2022-01-10",
        "LAGOS",

        "B001",
        500000.00,
        0.00,
        "T001",
        "1234567890",

        6000000.00,
        720000.00,
        0.00,
        5280000.00,
        0.00,

        0.00,
        6000000.00,
        6000000.00,
        "N",
        "P001",

        "PEN123456",
        "U001",
        "IPPIS001",
        "tfmbank1@gmail.com",
      ]
    );

    // --------------------------------------------------
    // Basic Salary Payroll Record
    // --------------------------------------------------
    await client.query(
      `
      INSERT INTO paymst (
        empnum,
        p_code,
        y_amt,
        p_switch,
        quantity,
        quantity_rate,
        quantity_value,
        y_type,
        y_fd_amt,
        m_monthno,
        sl_no,
        balance,
        dept,
        period_start,
        period_end,
        grade,
        gstep,
        pjob,
        union_code
      )
      VALUES (
        $1, $2, $3, $4, $5,
        $6, $7, $8, $9, $10,
        $11, $12, $13, $14, $15,
        $16, $17, $18, $19
      )
      `,
      [
        "00001",
        "P001",
        6000000.00,
        "A",
        1,
        500000.00,
        500000.00,
        "E",
        6000000.00,
        8,
        1,
        500000.00,
        "D001",
        "2026-08-01",
        "2026-08-31",
        "G001",
        1,
        "J001",
        "U001",
      ]
    );

    // --------------------------------------------------
    // Housing Allowance Payroll Record
    // --------------------------------------------------
    await client.query(
      `
      INSERT INTO paymst (
        empnum,
        p_code,
        y_amt,
        p_switch,
        quantity,
        quantity_rate,
        quantity_value,
        y_type,
        y_fd_amt,
        m_monthno,
        sl_no,
        balance,
        dept,
        period_start,
        period_end,
        grade,
        gstep,
        pjob,
        union_code
      )
      VALUES (
        $1, $2, $3, $4, $5,
        $6, $7, $8, $9, $10,
        $11, $12, $13, $14, $15,
        $16, $17, $18, $19
      )
      `,
      [
        "00001",
        "P002",
        1200000.00,
        "A",
        1,
        100000.00,
        100000.00,
        "E",
        1200000.00,
        8,
        2,
        100000.00,
        "D001",
        "2026-08-01",
        "2026-08-31",
        "G001",
        1,
        "J001",
        "U001",
      ]
    );

    // --------------------------------------------------
    // PAYE Tax Payroll Record
    // --------------------------------------------------
    await client.query(
      `
      INSERT INTO paymst (
        empnum,
        p_code,
        y_amt,
        p_switch,
        quantity,
        quantity_rate,
        quantity_value,
        y_type,
        y_fd_amt,
        m_monthno,
        sl_no,
        balance,
        dept,
        period_start,
        period_end,
        grade,
        gstep,
        pjob,
        union_code
      )
      VALUES (
        $1, $2, $3, $4, $5,
        $6, $7, $8, $9, $10,
        $11, $12, $13, $14, $15,
        $16, $17, $18, $19
      )
      `,
      [
        "00001",
        "P003",
        720000.00,
        "A",
        1,
        60000.00,
        60000.00,
        "D",
        720000.00,
        8,
        3,
        60000.00,
        "D001",
        "2026-08-01",
        "2026-08-31",
        "G001",
        1,
        "J001",
        "U001",
      ]
    );

    await client.query("COMMIT");

    return Response.json({
      success: true,
      message: "Dummy payroll data inserted successfully.",
      employee: {
        empnum: "00001",
        email: "tfmbank1@gmail.com",
      },
    });
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("SEED ERROR:", error);

    return Response.json(
      {
        success: false,
        message: "Failed to insert dummy payroll data.",
        error: error.message,
        code: error.code,
      },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}
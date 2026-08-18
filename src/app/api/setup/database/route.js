import pool from "@/lib/db";

export async function POST() {
  try {
    await pool.query("BEGIN");

    await pool.query(`
      CREATE TABLE IF NOT EXISTS empmst (
        empnum varchar(5) NOT NULL,
        empname varchar(60) NOT NULL,
        maiden_nam varchar(20),
        radd1 varchar(255),
        radd2 varchar(255),
        padd1 varchar(255),
        padd2 varchar(255),
        tel varchar(50),
        dept varchar(5),
        medate timestamp,
        estatus varchar(5),
        grade varchar(5),
        mstatus varchar(1),
        sex varchar(1),
        dbirth timestamp,
        state varchar(5),
        lga varchar(5),
        religion varchar(5),
        edate timestamp,
        jjob varchar(5),
        f_appdate timestamp,
        pjob varchar(5),
        p_appdate timestamp,
        cdate timestamp,
        rescode varchar(5),
        lev numeric(3,0),
        m_notch numeric(7,4),
        nation varchar(5),
        m_location varchar(5),
        m_pay_type varchar(5),
        m_pay_rate numeric(14,2) NOT NULL,
        m_free_pay numeric(14,2) NOT NULL,
        m_taxcd varchar(5),
        m_paypoint varchar(5),
        m_acct_num varchar(20),
        m_termdate timestamp,
        m_remuncd numeric(1,0),
        m_grs_tytd numeric(14,2) NOT NULL,
        m_tax_ytd numeric(14,2) NOT NULL,
        m_tfreeytd numeric(14,2) NOT NULL,
        m_midmflg varchar(1),
        m_net_pay numeric(14,2) NOT NULL,
        m_yind varchar(255),
        m_hind varchar(255),
        m_qind varchar(255),
        m_pay_freq varchar(1),
        m_cfwd numeric(14,2) NOT NULL,
        m_bfwd numeric(14,2) NOT NULL,
        m_grs numeric(14,2) NOT NULL,
        m_tot_ytd numeric(14,2) NOT NULL,
        done varchar(1),
        selected varchar(1),
        mid_month_pay numeric(14,2),
        tax_type varchar(5),
        last_basic numeric(14,2),
        terminated varchar(1) NOT NULL,
        job_value varchar(1),
        conflict_of_interest TEXT,
        staff_type varchar(5),
        secondee_type varchar(5),
        secondment_start timestamp,
        secondment_end timestamp,
        complexion varchar(15),
        colour_of_eyes varchar(15),
        colour_of_hair varchar(15),
        height varchar(10),
        expatriate varchar(1),
        pension_date timestamp,
        home_phone varchar(50),
        place_of_birth varchar(30),
        leaving_detail varchar(255),
        home_town varchar(30),
        email_address varchar(50),
        periods_paid integer,
        tax_number varchar(15),
        account_type varchar(1),
        m_tind varchar(255),
        pay_start_date timestamp,
        last_pay_date timestamp,
        pen_fund_admin varchar(5),
        pen_pin_code varchar(15),
        union_code varchar(5),
        ippis_num varchar(10),
        PRIMARY KEY (empnum)
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS department (
        code varchar(5) NOT NULL,
        description varchar(50) NOT NULL,
        PRIMARY KEY (code)
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS emp_grade (
        code varchar(5) NOT NULL,
        description varchar(50),
        grade_number integer,
        category varchar(5),
        PRIMARY KEY (code)
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS job (
        code varchar(5) NOT NULL,
        description varchar(50) NOT NULL,
        reference_indicator varchar(15),
        org_chart varchar(255),
        PRIMARY KEY (code)
      );
    `);
    await pool.query(`
       CREATE TABLE IF NOT EXISTS union_types (
    code varchar(5) NOT NULL,
    description varchar(50) NOT NULL,
    dues_amount numeric(15,2) NOT NULL,
    dues_percent numeric(5,2) NOT NULL,
    welfare_amount numeric(15,2) NOT NULL,
    welfare_percent numeric(5,2) NOT NULL,
    PRIMARY KEY (code)
); 
        `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS bank (
        code varchar(5) NOT NULL,
        description varchar(50),
        PRIMARY KEY (code)
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS param (
        p_code varchar(5) NOT NULL,
        p_name varchar(45) NOT NULL,
        p_pswitch varchar(1),
        p_type varchar(1) NOT NULL,
        p_txble varchar(1) NOT NULL,
        p_val1 numeric(14,3) NOT NULL,
        p_val2 numeric(14,3) NOT NULL,
        p_val3 numeric(14,3) NOT NULL,
        p_val4 numeric(14,3) NOT NULL,
        p_val5 numeric(14,3) NOT NULL,
        p_val6 numeric(14,3) NOT NULL,
        p_val7 numeric(14,3) NOT NULL,
        p_val8 numeric(14,3) NOT NULL,
        p_val9 numeric(14,3) NOT NULL,
        p_val10 numeric(14,3) NOT NULL,
        p_val11 numeric(14,3) NOT NULL,
        p_val12 numeric(14,3) NOT NULL,
        p_val13 numeric(14,3) NOT NULL,
        p_val14 numeric(14,3) NOT NULL,
        p_val15 numeric(14,3) NOT NULL,
        p_val16 numeric(14,3) NOT NULL,
        p_val17 numeric(14,3) NOT NULL,
        p_val18 numeric(14,3) NOT NULL,
        p_val19 numeric(14,3) NOT NULL,
        p_val20 numeric(14,3) NOT NULL,
        p_glcode varchar(15),
        p_maxval numeric(14,2) NOT NULL,
        p_minval numeric(14,2) NOT NULL,
        p_maxtax numeric(14,2) NOT NULL,
        p_maxval2 numeric(14,2) NOT NULL,
        p_minval2 numeric(14,2) NOT NULL,
        p_group varchar(1) NOT NULL,
        non_taxable numeric(5,2) NOT NULL,
        percent_on_payslip numeric(5,2) NOT NULL,
        mid_month_percent numeric(5,2) NOT NULL,
        employer_cr varchar(15),
        employer_dr varchar(15),
        frequency integer NOT NULL,
        auto_post integer,
        non_tax_basic varchar(1),
        non_tax_constant numeric(14,2) NOT NULL,
        prorate varchar(1),
        auto_post_category varchar(5),
        p_definition varchar(255),
        PRIMARY KEY (p_code)
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS pen_fund_admin (
        code varchar(5) NOT NULL,
        description varchar(40) NOT NULL,
        PRIMARY KEY (code)
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS tax_authority (
        code varchar(5) NOT NULL,
        description varchar(50) NOT NULL,
        account_code varchar(15),
        PRIMARY KEY (code)
      );
      
    `);
    await pool.query(`
        CREATE TABLE IF NOT EXISTS paymst (
    empnum varchar(5) NOT NULL,
    p_code varchar(5) NOT NULL,
    y_amt numeric(14,2) NOT NULL,
    p_switch varchar(1) NOT NULL,
    quantity numeric(14,2) NOT NULL,
    quantity_rate numeric(14,2) NOT NULL,
    quantity_value numeric(14,2) NOT NULL,
    y_type varchar(1) NOT NULL,
    y_fd_amt numeric(14,2) NOT NULL,
    m_monthno numeric(2,0) NOT NULL,
    sl_no integer NOT NULL,
    balance numeric(14,2) NOT NULL,
    dept varchar(5),
    period_start timestamp,
    period_end timestamp,
    grade varchar(5),
    gstep numeric(5,2),
    pjob varchar(5),
    union_code varchar(5),

    PRIMARY KEY (
        empnum,
        p_code,
        p_switch,
        m_monthno,
        sl_no
    ),

    FOREIGN KEY (dept)
        REFERENCES department
        ON DELETE RESTRICT,

    FOREIGN KEY (grade)
        REFERENCES emp_grade
        ON DELETE RESTRICT,

    FOREIGN KEY (p_code)
        REFERENCES param
        ON DELETE RESTRICT,

    FOREIGN KEY (pjob)
        REFERENCES job
        ON DELETE RESTRICT,

    FOREIGN KEY (union_code)
        REFERENCES union_types
        ON DELETE RESTRICT
);
        `)

    await pool.query("COMMIT");

    return Response.json({
      success: true,
      message: "Database tables created successfully.",
    });
  } catch (error) {
    await pool.query("ROLLBACK");

    console.error("DATABASE SETUP ERROR:", error);

    return Response.json(
      {
        success: false,
        message: "Failed to create database tables.",
        error: error.message,
        code: error.code,
      },
      { status: 500 }
    );
  }
}
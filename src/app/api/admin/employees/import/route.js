import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import pool from "@/lib/db";

export async function POST(request) {
  const client = await pool.connect();

  try {
    const formData = await request.formData();

    const file = formData.get("file");

    if (!file) {
      return NextResponse.json(
        {
          success: false,
          message: "No CSV or Excel file was provided.",
        },
        { status: 400 }
      );
    }

    const fileName = file.name || "";

    const extension = fileName
      .split(".")
      .pop()
      ?.toLowerCase();

    const allowedExtensions = [
      "csv",
      "xlsx",
      "xls",
    ];

    if (!allowedExtensions.includes(extension)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Only CSV, XLSX, and XLS files are supported.",
        },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();

    const buffer = Buffer.from(arrayBuffer);

    const workbook = XLSX.read(buffer, {
      type: "buffer",
      cellDates: true,
    });

    const sheetName = workbook.SheetNames[0];

    if (!sheetName) {
      return NextResponse.json(
        {
          success: false,
          message: "The uploaded file contains no worksheet.",
        },
        { status: 400 }
      );
    }

    const worksheet = workbook.Sheets[sheetName];

    const rows = XLSX.utils.sheet_to_json(
      worksheet,
      {
        defval: null,
        raw: true,
      }
    );

    if (!rows.length) {
      return NextResponse.json(
        {
          success: false,
          message: "The uploaded file contains no employee records.",
        },
        { status: 400 }
      );
    }

    /*
     * These are the actual columns in empmst.
     *
     * No additional fields are introduced here.
     */
    const columns = [
      "empnum",
      "empname",
      "maiden_nam",
      "radd1",
      "radd2",
      "padd1",
      "padd2",
      "tel",
      "dept",
      "medate",
      "estatus",
      "grade",
      "mstatus",
      "sex",
      "dbirth",
      "state",
      "lga",
      "religion",
      "edate",
      "jjob",
      "f_appdate",
      "pjob",
      "p_appdate",
      "cdate",
      "rescode",
      "lev",
      "m_notch",
      "nation",
      "m_location",
      "m_pay_type",
      "m_pay_rate",
      "m_free_pay",
      "m_taxcd",
      "m_paypoint",
      "m_acct_num",
      "m_termdate",
      "m_remuncd",
      "m_grs_tytd",
      "m_tax_ytd",
      "m_tfreeytd",
      "m_midmflg",
      "m_net_pay",
      "m_yind",
      "m_hind",
      "m_qind",
      "m_pay_freq",
      "m_cfwd",
      "m_bfwd",
      "m_grs",
      "m_tot_ytd",
      "done",
      "selected",
      "mid_month_pay",
      "tax_type",
      "last_basic",
      "terminated",
      "job_value",
      "conflict_of_interest",
      "staff_type",
      "secondee_type",
      "secondment_start",
      "secondment_end",
      "complexion",
      "colour_of_eyes",
      "colour_of_hair",
      "height",
      "expatriate",
      "pension_date",
      "home_phone",
      "place_of_birth",
      "leaving_detail",
      "home_town",
      "email_address",
      "periods_paid",
      "tax_number",
      "account_type",
      "m_tind",
      "pay_start_date",
      "last_pay_date",
      "pen_fund_admin",
      "pen_pin_code",
      "union_code",
      "ippis_num",
    ];

    /*
     * These are the NOT NULL columns from your
     * existing empmst table.
     */
    const requiredColumns = [
      "empnum",
      "empname",
      "m_pay_rate",
      "m_free_pay",
      "m_grs_tytd",
      "m_tax_ytd",
      "m_tfreeytd",
      "m_net_pay",
      "m_cfwd",
      "m_bfwd",
      "m_grs",
      "m_tot_ytd",
      "terminated",
    ];

    /*
     * Normalize spreadsheet headers.
     *
     * This allows headers such as:
     *
     * Employee Number
     * employee_number
     * EMPNUM
     *
     * to be matched to empnum where possible.
     */
    const normalizeHeader = (header) => {
      try {
        return String(header)
          .trim()
          .toLowerCase()
          .replace(/\s+/g, "_");
      } catch (error) {
        console.error(
          "NORMALIZE HEADER ERROR:",
          error
        );

        return "";
      }
    };

    const normalizedRows = rows.map((row) => {
      const normalized = {};

      Object.entries(row).forEach(
        ([key, value]) => {
          const normalizedKey =
            normalizeHeader(key);

          if (normalizedKey) {
            normalized[normalizedKey] = value;
          }
        }
      );

      return normalized;
    });

    /*
     * Validate required columns.
     */
    const firstRow = normalizedRows[0];

    const missingColumns =
      requiredColumns.filter(
        (column) =>
          !Object.prototype.hasOwnProperty.call(
            firstRow,
            column
          )
      );

    if (missingColumns.length > 0) {
      return NextResponse.json(
        {
          success: false,
          message:
            "The uploaded file is missing required empmst columns.",
          missingColumns,
        },
        { status: 400 }
      );
    }

    /*
     * Foreign-key/reference validation is performed
     * by PostgreSQL when the rows are inserted.
     *
     * This keeps the existing database structure
     * as the source of truth.
     */

    const getValue = (row, column) => {
      const value = row[column];

      if (
        value === undefined ||
        value === null ||
        value === ""
      ) {
        return null;
      }

      return value;
    };

    const requiredValue = (
      row,
      column,
      rowNumber
    ) => {
      const value = getValue(row, column);

      if (
        value === null ||
        String(value).trim() === ""
      ) {
        throw new Error(
          `Row ${rowNumber}: ${column} is required.`
        );
      }

      return value;
    };

    const parseNumber = (
      value,
      column,
      rowNumber
    ) => {
      if (
        value === null ||
        value === undefined ||
        value === ""
      ) {
        return null;
      }

      const parsed = Number(value);

      if (Number.isNaN(parsed)) {
        throw new Error(
          `Row ${rowNumber}: ${column} must be a number.`
        );
      }

      return parsed;
    };

    const parseDate = (
      value,
      column,
      rowNumber
    ) => {
      if (
        value === null ||
        value === undefined ||
        value === ""
      ) {
        return null;
      }

      if (value instanceof Date) {
        if (Number.isNaN(value.getTime())) {
          throw new Error(
            `Row ${rowNumber}: ${column} contains an invalid date.`
          );
        }

        return value;
      }

      const parsed = new Date(value);

      if (Number.isNaN(parsed.getTime())) {
        throw new Error(
          `Row ${rowNumber}: ${column} contains an invalid date.`
        );
      }

      return parsed;
    };

    /*
     * Build the rows before starting the transaction.
     */
    const preparedRows = normalizedRows.map(
      (row, index) => {
        const rowNumber = index + 2;

        return {
          empnum: requiredValue(
            row,
            "empnum",
            rowNumber
          ),

          empname: requiredValue(
            row,
            "empname",
            rowNumber
          ),

          maiden_nam: getValue(
            row,
            "maiden_nam"
          ),

          radd1: getValue(row, "radd1"),
          radd2: getValue(row, "radd2"),
          padd1: getValue(row, "padd1"),
          padd2: getValue(row, "padd2"),
          tel: getValue(row, "tel"),
          dept: getValue(row, "dept"),

          medate: parseDate(
            getValue(row, "medate"),
            "medate",
            rowNumber
          ),

          estatus: getValue(row, "estatus"),
          grade: getValue(row, "grade"),
          mstatus: getValue(row, "mstatus"),
          sex: getValue(row, "sex"),

          dbirth: parseDate(
            getValue(row, "dbirth"),
            "dbirth",
            rowNumber
          ),

          state: getValue(row, "state"),
          lga: getValue(row, "lga"),
          religion: getValue(row, "religion"),

          edate: parseDate(
            getValue(row, "edate"),
            "edate",
            rowNumber
          ),

          jjob: getValue(row, "jjob"),

          f_appdate: parseDate(
            getValue(row, "f_appdate"),
            "f_appdate",
            rowNumber
          ),

          pjob: getValue(row, "pjob"),

          p_appdate: parseDate(
            getValue(row, "p_appdate"),
            "p_appdate",
            rowNumber
          ),

          cdate: parseDate(
            getValue(row, "cdate"),
            "cdate",
            rowNumber
          ),

          rescode: getValue(row, "rescode"),

          lev: parseNumber(
            getValue(row, "lev"),
            "lev",
            rowNumber
          ),

          m_notch: parseNumber(
            getValue(row, "m_notch"),
            "m_notch",
            rowNumber
          ),

          nation: getValue(row, "nation"),
          m_location: getValue(
            row,
            "m_location"
          ),
          m_pay_type: getValue(
            row,
            "m_pay_type"
          ),

          m_pay_rate: parseNumber(
            requiredValue(
              row,
              "m_pay_rate",
              rowNumber
            ),
            "m_pay_rate",
            rowNumber
          ),

          m_free_pay: parseNumber(
            requiredValue(
              row,
              "m_free_pay",
              rowNumber
            ),
            "m_free_pay",
            rowNumber
          ),

          m_taxcd: getValue(row, "m_taxcd"),
          m_paypoint: getValue(
            row,
            "m_paypoint"
          ),
          m_acct_num: getValue(
            row,
            "m_acct_num"
          ),

          m_termdate: parseDate(
            getValue(row, "m_termdate"),
            "m_termdate",
            rowNumber
          ),

          m_remuncd: parseNumber(
            getValue(row, "m_remuncd"),
            "m_remuncd",
            rowNumber
          ),

          m_grs_tytd: parseNumber(
            requiredValue(
              row,
              "m_grs_tytd",
              rowNumber
            ),
            "m_grs_tytd",
            rowNumber
          ),

          m_tax_ytd: parseNumber(
            requiredValue(
              row,
              "m_tax_ytd",
              rowNumber
            ),
            "m_tax_ytd",
            rowNumber
          ),

          m_tfreeytd: parseNumber(
            requiredValue(
              row,
              "m_tfreeytd",
              rowNumber
            ),
            "m_tfreeytd",
            rowNumber
          ),

          m_midmflg: getValue(
            row,
            "m_midmflg"
          ),

          m_net_pay: parseNumber(
            requiredValue(
              row,
              "m_net_pay",
              rowNumber
            ),
            "m_net_pay",
            rowNumber
          ),

          m_yind: getValue(row, "m_yind"),
          m_hind: getValue(row, "m_hind"),
          m_qind: getValue(row, "m_qind"),
          m_pay_freq: getValue(
            row,
            "m_pay_freq"
          ),

          m_cfwd: parseNumber(
            requiredValue(
              row,
              "m_cfwd",
              rowNumber
            ),
            "m_cfwd",
            rowNumber
          ),

          m_bfwd: parseNumber(
            requiredValue(
              row,
              "m_bfwd",
              rowNumber
            ),
            "m_bfwd",
            rowNumber
          ),

          m_grs: parseNumber(
            requiredValue(
              row,
              "m_grs",
              rowNumber
            ),
            "m_grs",
            rowNumber
          ),

          m_tot_ytd: parseNumber(
            requiredValue(
              row,
              "m_tot_ytd",
              rowNumber
            ),
            "m_tot_ytd",
            rowNumber
          ),

          done: getValue(row, "done"),
          selected: getValue(
            row,
            "selected"
          ),

          mid_month_pay: parseNumber(
            getValue(
              row,
              "mid_month_pay"
            ),
            "mid_month_pay",
            rowNumber
          ),

          tax_type: getValue(
            row,
            "tax_type"
          ),

          last_basic: parseNumber(
            getValue(row, "last_basic"),
            "last_basic",
            rowNumber
          ),

          terminated: requiredValue(
            row,
            "terminated",
            rowNumber
          ),

          job_value: getValue(
            row,
            "job_value"
          ),

          conflict_of_interest:
            getValue(
              row,
              "conflict_of_interest"
            ),

          staff_type: getValue(
            row,
            "staff_type"
          ),

          secondee_type: getValue(
            row,
            "secondee_type"
          ),

          secondment_start: parseDate(
            getValue(
              row,
              "secondment_start"
            ),
            "secondment_start",
            rowNumber
          ),

          secondment_end: parseDate(
            getValue(
              row,
              "secondment_end"
            ),
            "secondment_end",
            rowNumber
          ),

          complexion: getValue(
            row,
            "complexion"
          ),

          colour_of_eyes: getValue(
            row,
            "colour_of_eyes"
          ),

          colour_of_hair: getValue(
            row,
            "colour_of_hair"
          ),

          height: getValue(row, "height"),
          expatriate: getValue(
            row,
            "expatriate"
          ),

          pension_date: parseDate(
            getValue(
              row,
              "pension_date"
            ),
            "pension_date",
            rowNumber
          ),

          home_phone: getValue(
            row,
            "home_phone"
          ),

          place_of_birth: getValue(
            row,
            "place_of_birth"
          ),

          leaving_detail: getValue(
            row,
            "leaving_detail"
          ),

          home_town: getValue(
            row,
            "home_town"
          ),

          email_address: getValue(
            row,
            "email_address"
          ),

          periods_paid: parseNumber(
            getValue(
              row,
              "periods_paid"
            ),
            "periods_paid",
            rowNumber
          ),

          tax_number: getValue(
            row,
            "tax_number"
          ),

          account_type: getValue(
            row,
            "account_type"
          ),

          m_tind: getValue(row, "m_tind"),

          pay_start_date: parseDate(
            getValue(
              row,
              "pay_start_date"
            ),
            "pay_start_date",
            rowNumber
          ),

          last_pay_date: parseDate(
            getValue(
              row,
              "last_pay_date"
            ),
            "last_pay_date",
            rowNumber
          ),

          pen_fund_admin: getValue(
            row,
            "pen_fund_admin"
          ),

          pen_pin_code: getValue(
            row,
            "pen_pin_code"
          ),

          union_code: getValue(
            row,
            "union_code"
          ),

          ippis_num: getValue(
            row,
            "ippis_num"
          ),
        };
      }
    );

    /*
     * Start transaction.
     *
     * If any employee fails, the entire import
     * is rolled back.
     */
    await client.query("BEGIN");

    const insertedEmployees = [];

    for (const employee of preparedRows) {
      const values = columns.map(
        (column) => employee[column]
      );

      const placeholders = columns.map(
        (_, index) => `$${index + 1}`
      );

      const result = await client.query(
        `
        INSERT INTO empmst (
          ${columns.join(", ")}
        )
        VALUES (
          ${placeholders.join(", ")}
        )
        RETURNING empnum, empname, email_address
        `,
        values
      );

      insertedEmployees.push(
        result.rows[0]
      );
    }

    await client.query("COMMIT");

    return NextResponse.json({
      success: true,
      message: `${insertedEmployees.length} employee(s) imported successfully.`,
      count: insertedEmployees.length,
      data: insertedEmployees,
    });
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch (rollbackError) {
      console.error(
        "IMPORT ROLLBACK ERROR:",
        rollbackError
      );
    }

    console.error(
      "IMPORT EMPLOYEES ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error.message ||
          "Failed to import employees.",
        code: error.code || null,
        detail: error.detail || null,
      },
      {
        status: 500,
      }
    );
  } finally {
    client.release();
  }
}
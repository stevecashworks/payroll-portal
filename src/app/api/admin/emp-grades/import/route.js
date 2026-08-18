import { NextResponse } from "next/server";
import pool from "@/lib/db";
import * as XLSX from "xlsx";

export async function POST(request) {
  try {
    console.log("=================================");
    console.log("EMPLOYEE GRADE IMPORT STARTED");
    console.log("=================================");

    // --------------------------------------------------
    // 1. Make sure the request is multipart/form-data
    // --------------------------------------------------

    const contentType =
      request.headers.get("content-type") || "";

    console.log("Content-Type:", contentType);

    if (!contentType.includes("multipart/form-data")) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Invalid request format. Expected multipart/form-data.",
          receivedContentType: contentType,
        },
        { status: 400 }
      );
    }

    // --------------------------------------------------
    // 2. Get the uploaded file
    // --------------------------------------------------

    const formData = await request.formData();

    const file = formData.get("file");

    if (!file) {
      return NextResponse.json(
        {
          success: false,
          message: "No file was uploaded.",
        },
        { status: 400 }
      );
    }

    // Make sure it is actually a file
    if (
      typeof file === "string" ||
      !file.arrayBuffer
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "The uploaded item is not a valid file.",
        },
        { status: 400 }
      );
    }

    console.log("File name:", file.name);
    console.log("File type:", file.type);
    console.log("File size:", file.size);

    // --------------------------------------------------
    // 3. Validate file extension
    // --------------------------------------------------

    const fileName =
      file.name || "";

    const extension =
      fileName
        .split(".")
        .pop()
        ?.toLowerCase();

    const allowedExtensions = [
      "csv",
      "xlsx",
      "xls",
    ];

    if (
      !extension ||
      !allowedExtensions.includes(
        extension
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Unsupported file type. Please upload a CSV, XLS, or XLSX file.",
          receivedExtension:
            extension || null,
          allowedExtensions,
        },
        { status: 400 }
      );
    }

    // --------------------------------------------------
    // 4. Read the file
    // --------------------------------------------------

    const buffer = Buffer.from(
      await file.arrayBuffer()
    );

    let workbook;

    try {
      workbook = XLSX.read(buffer, {
        type: "buffer",
      });
    } catch (error) {
      console.error(
        "XLSX PARSE ERROR:",
        error
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "The uploaded file could not be read.",
          error:
            error?.message ||
            "Invalid spreadsheet file.",
        },
        { status: 400 }
      );
    }

    // --------------------------------------------------
    // 5. Make sure the workbook contains a sheet
    // --------------------------------------------------

    if (
      !workbook.SheetNames ||
      workbook.SheetNames.length === 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "The uploaded file does not contain any worksheets.",
        },
        { status: 400 }
      );
    }

    const firstSheetName =
      workbook.SheetNames[0];

    const worksheet =
      workbook.Sheets[firstSheetName];

    if (!worksheet) {
      return NextResponse.json(
        {
          success: false,
          message:
            "The first worksheet could not be read.",
        },
        { status: 400 }
      );
    }

    // --------------------------------------------------
    // 6. Convert spreadsheet to JSON
    // --------------------------------------------------

    const rawRows =
      XLSX.utils.sheet_to_json(
        worksheet,
        {
          defval: "",
          raw: false,
        }
      );

    console.log(
      "Rows found:",
      rawRows.length
    );

    if (rawRows.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message:
            "The uploaded file contains no data rows.",
        },
        { status: 400 }
      );
    }

    // --------------------------------------------------
    // 7. Normalize column names
    // --------------------------------------------------

    const normalizeKey = (key) =>
      String(key)
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "_")
        .replace(/-/g, "_");

    const rows = rawRows.map(
      (row) => {
        const normalized = {};

        Object.entries(row).forEach(
          ([key, value]) => {
            normalized[
              normalizeKey(key)
            ] = value;
          }
        );

        return normalized;
      }
    );

    console.log(
      "First normalized row:",
      rows[0]
    );

    // --------------------------------------------------
    // 8. Validate required columns
    // --------------------------------------------------

    const firstRow = rows[0];

    const requiredColumns = [
      "code",
      "description",
      "grade_number",
      "category",
    ];

    const missingColumns =
      requiredColumns.filter(
        (column) =>
          !Object.prototype.hasOwnProperty.call(
            firstRow,
            column
          )
      );

    if (
      missingColumns.length > 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "The uploaded file is missing required columns.",
          missingColumns,
          requiredColumns,
          detectedColumns:
            Object.keys(firstRow),
        },
        { status: 400 }
      );
    }

    // --------------------------------------------------
    // 9. Validate rows
    // --------------------------------------------------

    const validRows = [];
    const skipped = [];

    rows.forEach(
      (row, index) => {
        const rowNumber =
          index + 2;

        const code = String(
          row.code ?? ""
        ).trim();

        const description =
          String(
            row.description ?? ""
          ).trim();

        const category =
          String(
            row.category ?? ""
          ).trim();

        const gradeNumberRaw =
          row.grade_number;

        // -----------------------------
        // Code
        // -----------------------------

        if (!code) {
          skipped.push({
            row: rowNumber,
            reason:
              "Grade code is required.",
            data: row,
          });

          return;
        }

        if (code.length > 5) {
          skipped.push({
            row: rowNumber,
            reason:
              "Grade code cannot exceed 5 characters.",
            value: code,
            data: row,
          });

          return;
        }

        // -----------------------------
        // Description
        // -----------------------------

        if (
          description.length > 50
        ) {
          skipped.push({
            row: rowNumber,
            reason:
              "Description cannot exceed 50 characters.",
            value: description,
            data: row,
          });

          return;
        }

        // -----------------------------
        // Category
        // -----------------------------

        if (
          category.length > 5
        ) {
          skipped.push({
            row: rowNumber,
            reason:
              "Category cannot exceed 5 characters.",
            value: category,
            data: row,
          });

          return;
        }

        // -----------------------------
        // Grade number
        // -----------------------------

        let gradeNumber = null;

        if (
          gradeNumberRaw !==
            null &&
          gradeNumberRaw !==
            undefined &&
          String(
            gradeNumberRaw
          ).trim() !== ""
        ) {
          gradeNumber =
            Number(
              gradeNumberRaw
            );

          if (
            !Number.isInteger(
              gradeNumber
            )
          ) {
            skipped.push({
              row: rowNumber,
              reason:
                "Grade number must be an integer.",
              value:
                gradeNumberRaw,
              data: row,
            });

            return;
          }
        }

        validRows.push({
          rowNumber,
          code,
          description:
            description || null,
          gradeNumber,
          category:
            category || null,
        });
      }
    );

    console.log(
      "Valid rows:",
      validRows.length
    );

    console.log(
      "Skipped rows:",
      skipped.length
    );

    // --------------------------------------------------
    // 10. If everything is invalid, stop
    // --------------------------------------------------

    if (
      validRows.length === 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "No valid employee grade records were found.",
          inserted: 0,
          updated: 0,
          skipped: skipped.length,
          errors: skipped,
        },
        { status: 400 }
      );
    }

    // --------------------------------------------------
    // 11. Insert / update records
    // --------------------------------------------------

    let inserted = 0;
    let updated = 0;

    const results = [];

    for (const row of validRows) {
      try {
        const existing =
          await pool.query(
            `
              SELECT code
              FROM emp_grade
              WHERE code = $1
              LIMIT 1
            `,
            [row.code]
          );

        if (
          existing.rows.length > 0
        ) {
          // ------------------------------------------
          // Existing grade -> UPDATE
          // ------------------------------------------

          const result =
            await pool.query(
              `
                UPDATE emp_grade
                SET
                  description = $1,
                  grade_number = $2,
                  category = $3
                WHERE code = $4
                RETURNING
                  code,
                  description,
                  grade_number,
                  category
              `,
              [
                row.description,
                row.gradeNumber,
                row.category,
                row.code,
              ]
            );

          updated++;

          results.push({
            row: row.rowNumber,
            action: "updated",
            data: result.rows[0],
          });
        } else {
          // ------------------------------------------
          // New grade -> INSERT
          // ------------------------------------------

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
                row.code,
                row.description,
                row.gradeNumber,
                row.category,
              ]
            );

          inserted++;

          results.push({
            row: row.rowNumber,
            action: "inserted",
            data: result.rows[0],
          });
        }
      } catch (error) {
        console.error(
          `IMPORT ERROR ON ROW ${row.rowNumber}:`,
          error
        );

        skipped.push({
          row: row.rowNumber,
          reason:
            error?.message ||
            "Database error while processing row.",
          code: row.code,
          databaseCode:
            error?.code || null,
          detail:
            error?.detail || null,
          constraint:
            error?.constraint || null,
        });
      }
    }

    // --------------------------------------------------
    // 12. Return import summary
    // --------------------------------------------------

    console.log(
      "================================="
    );
    console.log(
      "EMPLOYEE GRADE IMPORT COMPLETE"
    );
    console.log(
      "Inserted:",
      inserted
    );
    console.log(
      "Updated:",
      updated
    );
    console.log(
      "Skipped:",
      skipped.length
    );
    console.log(
      "================================="
    );

    return NextResponse.json({
      success: true,
      message:
        "Employee grade import completed.",
      inserted,
      updated,
      skipped: skipped.length,
      errors: skipped,
      results,
    });
  } catch (error) {
    console.error(
      "================================="
    );
    console.error(
      "EMPLOYEE GRADE IMPORT FATAL ERROR"
    );
    console.error(
      "================================="
    );

    console.error(
      "Message:",
      error?.message
    );

    console.error(
      "Code:",
      error?.code
    );

    console.error(
      "Detail:",
      error?.detail
    );

    console.error(
      "Hint:",
      error?.hint
    );

    console.error(
      "Constraint:",
      error?.constraint
    );

    console.error(
      "Table:",
      error?.table
    );

    console.error(
      "Column:",
      error?.column
    );

    console.error(
      "Stack:",
      error?.stack
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Employee grade import failed.",
        error:
          error?.message ||
          "Unknown error.",
        code:
          error?.code || null,
        detail:
          error?.detail || null,
        hint:
          error?.hint || null,
        constraint:
          error?.constraint || null,
        table:
          error?.table || null,
        column:
          error?.column || null,
      },
      { status: 500 }
    );
  }
}
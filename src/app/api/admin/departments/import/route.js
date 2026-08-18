import { NextResponse } from "next/server";
import pool from "@/lib/db";
import * as XLSX from "xlsx";

export async function POST(request) {
  try {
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

    const fileName =
      file.name?.toLowerCase() || "";

    const allowedExtensions = [
      ".csv",
      ".xlsx",
      ".xls",
    ];

    const validExtension =
      allowedExtensions.some((extension) =>
        fileName.endsWith(extension)
      );

    if (!validExtension) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Only CSV, XLSX and XLS files are supported.",
        },
        { status: 400 }
      );
    }

    const arrayBuffer =
      await file.arrayBuffer();

    const buffer = Buffer.from(arrayBuffer);

    const workbook = XLSX.read(buffer, {
      type: "buffer",
      cellDates: true,
    });

    const sheetName =
      workbook.SheetNames[0];

    if (!sheetName) {
      return NextResponse.json(
        {
          success: false,
          message:
            "The uploaded file does not contain a worksheet.",
        },
        { status: 400 }
      );
    }

    const worksheet =
      workbook.Sheets[sheetName];

    const rows = XLSX.utils.sheet_to_json(
      worksheet,
      {
        defval: "",
      }
    );

    if (!rows.length) {
      return NextResponse.json(
        {
          success: false,
          message:
            "The uploaded file is empty.",
        },
        { status: 400 }
      );
    }

    const normalizeKey = (key) =>
      String(key)
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "_");

    const normalizedRows = rows.map(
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

    const firstRow =
      normalizedRows[0];

    if (
      !Object.prototype.hasOwnProperty.call(
        firstRow,
        "code"
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            'The file must contain a "code" column.',
        },
        { status: 400 }
      );
    }

    if (
      !Object.prototype.hasOwnProperty.call(
        firstRow,
        "description"
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            'The file must contain a "description" column.',
        },
        { status: 400 }
      );
    }

    const client = await pool.connect();

    let inserted = 0;
    let updated = 0;
    let skipped = 0;

    const errors = [];

    try {
      await client.query("BEGIN");

      for (
        let index = 0;
        index < normalizedRows.length;
        index++
      ) {
        try {
          const row =
            normalizedRows[index];

          const code = String(
            row.code ?? ""
          ).trim();

          const description =
            String(
              row.description ?? ""
            ).trim();

          if (!code) {
            skipped++;

            errors.push(
              `Row ${
                index + 2
              }: Department code is required.`
            );

            continue;
          }

          if (!description) {
            skipped++;

            errors.push(
              `Row ${
                index + 2
              }: Department description is required.`
            );

            continue;
          }

          if (code.length > 5) {
            skipped++;

            errors.push(
              `Row ${
                index + 2
              }: Department code "${code}" exceeds 5 characters.`
            );

            continue;
          }

          if (description.length > 50) {
            skipped++;

            errors.push(
              `Row ${
                index + 2
              }: Department description exceeds 50 characters.`
            );

            continue;
          }

          const existing =
            await client.query(
              `
                SELECT code
                FROM department
                WHERE code = $1
                LIMIT 1
              `,
              [code]
            );

          if (existing.rows.length > 0) {
            await client.query(
              `
                UPDATE department
                SET description = $1
                WHERE code = $2
              `,
              [description, code]
            );

            updated++;
          } else {
            await client.query(
              `
                INSERT INTO department (
                  code,
                  description
                )
                VALUES ($1, $2)
              `,
              [code, description]
            );

            inserted++;
          }
        } catch (rowError) {
          skipped++;

          console.error(
            `IMPORT DEPARTMENT ROW ${
              index + 2
            } ERROR:`,
            rowError
          );

          errors.push(
            `Row ${
              index + 2
            }: ${
              rowError.message ||
              "Failed to process row."
            }`
          );
        }
      }

      await client.query("COMMIT");
    } catch (transactionError) {
      await client.query("ROLLBACK");

      throw transactionError;
    } finally {
      client.release();
    }

    return NextResponse.json({
      success: true,
      message:
        "Department import completed.",
      summary: {
        total: normalizedRows.length,
        inserted,
        updated,
        skipped,
      },
      errors,
    });
  } catch (error) {
    console.error(
      "IMPORT DEPARTMENTS ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Failed to import departments.",
        error: error.message,
        code: error.code,
      },
      { status: 500 }
    );
  }
}
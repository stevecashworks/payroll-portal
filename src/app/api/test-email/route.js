import { NextResponse } from "next/server";
import transporter from "@/lib/mailer";

export async function GET() {
  try {
    await transporter.verify();

    return NextResponse.json({
      success: true,
      message: "SMTP connection and authentication successful.",
    });
  } catch (error) {
    console.error("SMTP VERIFY ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "SMTP verification failed.",
        error: error.message,
        code: error.code || null,
        command: error.command || null,
      },
      { status: 500 }
    );
  }
}
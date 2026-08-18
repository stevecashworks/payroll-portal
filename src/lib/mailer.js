import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  requireTLS: true,

  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },

  pool: true,
  maxConnections: 1,
  maxMessages: 100,

  connectionTimeout: 30000,
  greetingTimeout: 30000,
  socketTimeout: 60000,

  logger: true,
  debug: true,
});

export default transporter;
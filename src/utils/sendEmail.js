const nodemailer = require('nodemailer');

module.exports = async ({ to, subject, text }) => {
  if (!process.env.SMTP_HOST) {
    // Dev fallback: no SMTP configured, print email to console
    console.log(`\n[EMAIL to ${to}] ${subject}\n${text}\n`);
    return;
  }
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  await transporter.sendMail({ from: process.env.MAIL_FROM, to, subject, text });
};

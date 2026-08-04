import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

export const sendEmail = async (to, subject, html) => {
  try {

    console.log(to, subject)
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
      tls: {
        rejectUnauthorized: false, // ⬅ allow self-signed SSL
      },
      logger: true, // show SMTP logs
      debug: true,
    });
    const info = await transporter.sendMail({
      from: `"MERCIALY" <${process.env.EMAIL_USER}>`,
      to: to,
      subject,
      html,
    });

    console.log("📧 Email sent:", info.messageId);
    return true;
  } catch (error) {
    console.error("❌ Email error:", error);
    return false;
  }
};





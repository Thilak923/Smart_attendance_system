import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL,
    pass: process.env.EMAIL_PASSWORD,
  },
  tls: {
    rejectUnauthorized: false, // Prevents TLS errors
  },
});

console.log("Email:", process.env.EMAIL);
console.log("Password:", process.env.EMAIL_PASSWORD ? "Loaded" : "Not Loaded");
export const sendWorkerEmail = (name, email, username, password) => {
  const mailOptions = {
    from: `"Anganwadi Attendance System" <${process.env.EMAIL}>`,
    replyTo: process.env.EMAIL,
    to: email,
    subject: "Welcome to Our System - Your Login Info",
    html: `
      <p>Hello <strong>${name}</strong>,</p>
      <p>Your account has been set up! Here are your login details:</p>
      <ul>
        <li><strong>Username:</strong> ${username}</li>
        <li><strong>Password:</strong> ${password}</li>
      </ul>
      <p>You can sign in at: <a href="https://yourwebsite.com/login">Login Page</a></p>
      <p>Thanks,<br>The Support Team</p>`,
  };

  return new Promise((resolve, reject) => {
    transporter.sendMail(mailOptions, (err, info) => {
      if (err) {
        console.error("Error sending email:", err);
        reject(err);
      }
      else{
        console.log("Email sent:", info.response);
        resolve(info);
      } 
    });
  });
};

export const sendParentEmail = (parentEmail, studentName, studentId, subject, message, link) => {
  const mailOptions = {
    from: `"Anganwadi Attendance System" <${process.env.EMAIL}>`,
    to: parentEmail,
    subject: subject || "ICDS Scheme Link for You",
    html: `
      <p>Dear Parent of <strong>${studentName}</strong> (Student ID: <strong>${studentId}</strong>),</p>
      <p>${message || "Please check the latest ICDS Scheme update available for you."}</p>
      <p><a href="${link}" target="_blank">Click here to view</a></p>
      <p>Best Regards,<br/>Anganwadi Team</p>
    `,
  };

  return new Promise((resolve, reject) => {
    transporter.sendMail(mailOptions, (err, info) => {
      if (err) {
        console.error("Error sending email to", parentEmail, ":", err);
        reject(err);
      } else {
        console.log("Email sent to", parentEmail, ":", info.response);
        resolve(info);
      }
    });
  });
};


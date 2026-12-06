import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import db from "../config/db.js";
import { sendWorkerEmail } from "../config/nodemailer.js";
import crypto from "crypto";

const router = express.Router();
const otpStore = {}; // Temporary store for OTPs
// Register Admin
router.post("/register", async (req, res) => {
  const { username, password } = req.body;
  
  try { 
    const hashedPassword = await bcrypt.hash(password, 10);
    const sql = "INSERT INTO admins (username, password) VALUES (?, ?)";

    db.query(sql, [username, hashedPassword], (err) => {
      if (err) return res.status(500).json({ message: "Database error" });
      res.status(200).json({ message: "Admin registered successfully" });
    });
  } catch (error) {
    res.status(500).json({ message: "Error registering admin" });
  }
});

// Login (Admin/Worker)
router.post("/login", (req, res) => {
  const { username, password } = req.body;

  // Check Admin
  db.query("SELECT * FROM admins WHERE username = ?", [username], async (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (result.length > 0) {
      const isPasswordValid = await bcrypt.compare(password, result[0].password);
      if (isPasswordValid) {
        const token = jwt.sign({ id: result[0].id, role: "admin" }, process.env.JWT_SECRET, { expiresIn: "1h" });
        return res.status(200).json({ token, role: "admin" });
      }
    }

    // Check Worker
    db.query("SELECT * FROM workers WHERE Username = ?", [username], async (workerErr, workerResult) => {
      if (workerErr) return res.status(500).json({ message: "Database error" });
      if (workerResult.length > 0) {
        const isPasswordValid = await bcrypt.compare(password, workerResult[0].PasswordHash);
        if (isPasswordValid) {
          const token = jwt.sign(
            { id: workerResult[0].id, username: workerResult[0].Username, role: "worker" },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
          );
          // If the worker has a default password or needs to reset it, ask them to change it
        if (workerResult[0].forcePasswordChange) {
          return res.status(200).json({ token, role: "worker", forcePasswordChange: true });
        }
        return res.status(200).json({ token, role: "worker", forcePasswordChange: false });
          // return res.status(200).json({ token, role: "worker" });
        }
      }
      res.status(401).json({ message: "Invalid credentials" });
    });
  });
});

// Change Password Route
router.post("/change-password", async (req, res) => {
  const { username, newPassword } = req.body;
  console.log(username);

  try {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const sql = "UPDATE workers SET PasswordHash = ?, forcePasswordChange = 0 WHERE username = ?";

    db.query(sql, [hashedPassword, username], (err) => {
      if (err) return res.status(500).json({ message: "Database error updating password" });

      // Send confirmation email
      db.query("SELECT Email, Username FROM workers WHERE Username = ?", [username], (emailErr, result) => {
        // if (emailErr || result.length === 0) return res.status(500).json({ message: "Error fetching email" });
        if (emailErr) {
          console.error("Database error fetching email:", emailErr);
          return res.status(500).json({ message: "Database error fetching email" });
        }
        if (result.length === 0) {
          console.warn("No user found for id:", usernmae);
          return res.status(404).json({ message: "User not found" });
        }
      
        console.log("Email fetched successfully:", result[0]);

        const { Email, Username } = result[0];
        sendWorkerEmail(Username, Email, Username, newPassword) // Sending new password to worker
          .then(() => res.status(200).json({ message: "Password changed successfully. Check your email." }))
          .catch(() => res.status(500).json({ message: "Password updated, but email failed" }));
      });
    });
  } catch (error) {
    res.status(500).json({ message: "Error changing password" });
  }
});

router.post("/forgot-password", (req, res) => {
  const { username } = req.body;

  db.query("SELECT Email FROM workers WHERE Username = ?", [username], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (result.length === 0) return res.status(404).json({ message: "User not found" });

    const email = result[0].Email;
    const otp = crypto.randomInt(100000, 999999).toString(); // Generate 6-digit OTP

    otpStore[username] = { otp, expiresAt: Date.now() + 5 * 60 * 1000 }; // Store OTP for 5 mins

    sendWorkerEmail(username, email, "Password Reset OTP", `Your OTP: ${otp}`)
      .then(() => res.status(200).json({ message: "OTP sent to email" }))
      .catch(() => res.status(500).json({ message: "Failed to send OTP" }));
  });
});

router.post("/reset-password", async (req, res) => {
  const { username, otp, newPassword } = req.body;

  if (!otpStore[username] || otpStore[username].otp !== otp) {
    return res.status(400).json({ message: "Invalid or expired OTP" });
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  const sql = "UPDATE workers SET PasswordHash = ? WHERE Username = ?";

  db.query(sql, [hashedPassword, username], (err) => {
    if (err) return res.status(500).json({ message: "Database error updating password" });

    delete otpStore[username]; // Remove OTP after successful reset

    db.query("SELECT Email FROM workers WHERE Username = ?", [username], (emailErr, result) => {
      if (emailErr || result.length === 0) return res.status(500).json({ message: "Error fetching email" });

      sendWorkerEmail(username, result[0].Email, "Password Changed", `Your new password: ${newPassword}`)
        .then(() => res.status(200).json({ message: "Password reset successfully" }))
        .catch(() => res.status(500).json({ message: "Password updated, but email failed" }));
    });
  });
});


export default router;

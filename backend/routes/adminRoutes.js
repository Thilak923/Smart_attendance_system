import express from "express";
import bcrypt from "bcrypt";
import db from "../config/db.js";
// import { sendWorkerEmail } from "../config/nodemailer.js";
import { sendWorkerEmail, sendParentEmail } from "../config/nodemailer.js";


const router = express.Router();

// Add Worker Route
router.post("/add-worker", async (req, res) => {
  const { name, email } = req.body;

  try {
    const year = new Date().getFullYear().toString().slice(-2);

    db.query("SELECT MAX(id) AS lastId FROM workers", async (err, result) => {
      if (err) return res.status(500).json({ message: "Database error" });

      const lastId = result[0].lastId || 0;
      const newId = lastId + 1;
      const formattedId = String(newId).padStart(4, "0");

      const username = `${year}A${formattedId}`;
      const password = Math.random().toString(36).slice(-8);
      const hashedPassword = await bcrypt.hash(password, 10);

      const sql =
        "INSERT INTO workers (WorkerName, Email, Username, PasswordHash, CreatedAt) VALUES (?, ?, ?, ?, NOW())";
      db.query(sql, [name, email, username, hashedPassword], async (err) => {
        if (err) return res.status(500).json({ message: "Database error" });

        try {
          await sendWorkerEmail(name, email, username, password); // Send email
          res.status(200).json({
            message: "Worker added and credentials sent to email",
            username,
          });
        } catch (emailErr) {
          res.status(500).json({ message: "Error sending email" });
        }
      });
    });
  } catch (error) {
    res.status(500).json({ message: "Error adding worker" });
  }
});

// Get all student emails
router.get("/students/emails", (req, res) => {
  db.query("SELECT email, name FROM students WHERE email IS NOT NULL", (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.status(200).json(results);
  });
});

router.post("/send-icds-link", async (req, res) => {
  const { subject, message, link } = req.body;

  try {
    db.query("SELECT name, email, student_id FROM students", async (err, results) => {
      if (err) {
        return res.status(500).json({ message: "Database error" });
      }
      
      // ✅ Insert a parent notification
      db.query(
        "INSERT INTO notifications (message, link, audience) VALUES (?, ?, ?)",
        [message, link, "parent"],
        (err) => {
          if (err) console.error("Error adding parent notification:", err);
        }
      );

      const emailPromises = results.map(({ name, email, student_id }) => {
        return sendParentEmail(email, name, student_id, subject, message, link); // pass subject, message, link
      });

      await Promise.all(emailPromises);

      res.status(200).json({ message: "ICDS scheme link sent to all parents successfully" });
    });
  } catch (error) {
    console.error("Error sending emails:", error);
    res.status(500).json({ message: "Failed to send ICDS links to parents" });
  }
});



export default router;

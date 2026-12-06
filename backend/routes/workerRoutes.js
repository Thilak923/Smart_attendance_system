import express from "express";
import db from "../config/db.js";
import jwt from "jsonwebtoken";

const router = express.Router();

// Middleware to authenticate token
const authenticateToken = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1]; // Extract token from "Authorization" header
  if (!token) return res.status(401).json({ message: "Access token required" });

  console.log("Token received:", token); // Debug log

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: "Invalid or expired token" });
    console.log("Decoded user:", user);
    req.user = user; // Attach the decoded user information to the request
    next();
  });
};

// Add Student Route
router.post("/add-student", authenticateToken, (req, res) => {
  console.log("username:", req.user?.username);
  const workerId = req.user?.username; // Example: "25A0001"
  const { studentName, age, className, contactNumber, address,email } = req.body;

  if (!studentName) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  // Get the latest student ID for this worker
  const sqlGetLastStudentId = "SELECT MAX(id) AS lastStudentId FROM students WHERE worker_id = ?";

  db.query(sqlGetLastStudentId, [workerId], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error", error: err.message });

    const lastStudentId = result[0].lastStudentId || 0;
    const newStudentId = lastStudentId + 1;
    const formattedStudentId = String(newStudentId).padStart(4, "0"); // Ensure 4-digit format
    
    // Construct student_id as 25A0001S0001
    const studentId = `${workerId}S${formattedStudentId}`;
    console.log("studentId:", studentId);

    // Insert into the database
    const sqlInsert = `
      INSERT INTO students 
      (student_id, worker_id, name, age, class, contact_number, address, email,created_at) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?,NOW())
    `;

    db.query(
      sqlInsert,
      [studentId, workerId, studentName, age, className, contactNumber, address,email],
      (err) => {
        if (err) return res.status(500).json({ message: "Database error", error: err.message });

        res.status(200).json({ message: "Student added successfully", studentId });
      }
    );
  });
});

export default router;

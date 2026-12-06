import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import "./config/dotenv.js";
import db from "./config/db.js";
// import nodemailer from "nodemailer";
// import { sendWorkerEmail } from "./config/nodemailer.js";
import schedule from "node-schedule";
import authRoutes from "./routes/authRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import workerRoutes from "./routes/workerRoutes.js";

const app=express();
// Environment variables

// Middleware
app.use(cors());
app.use(bodyParser.json());

const port=process.env.PORT||5000
app.listen(port,()=>{
    console.log(`Server at http://localhost:${port}`)
})
// Routes
app.use("/api/auth", authRoutes);
app.get("/",(req,res)=>{
  res.send("Server is ready");
})

app.use("/api/admin", adminRoutes); // Use admin routes
app.use("/api/worker", workerRoutes);



// Convert selected days array to decimal
function daysToDecimal(selectedDays) {
  let binaryString = Array(31).fill("0"); // Create 31-bit array filled with 0s

  selectedDays.forEach(day => {
    if (day >= 1 && day <= 31) {
      binaryString[day - 1] = "1"; // Set the respective day as 1
    }
  });
  console.log(binaryString);
  return parseInt(binaryString.join(""), 2); // Convert to decimal
}

// Convert decimal to an array of selected days
function decimalToDays(decimalValue) {
  let binaryString = decimalValue.toString(2).padStart(31, "0").split("");
  return binaryString
    .map((bit, index) => (bit === "1" ? index + 1 : null))
    .filter((day) => day !== null);
}


// Add or update working days
app.post("/add-working-days", (req, res) => {
  let { monthYear, selectedDays } = req.body;
  console.log("Received monthYear:", monthYear);
  monthYear = monthYear.replace("-", "_");

  const decimalValue = daysToDecimal(selectedDays);

  db.query("SELECT * FROM working_days WHERE month_year = ?", [monthYear], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });

    if (result.length > 0) {
      db.query(
        "UPDATE working_days SET working_days = ? WHERE month_year = ?",
        [decimalValue, monthYear],
        (updateErr) => {
          if (updateErr) return res.status(500).json({ message: "Error updating data" });
          return res.status(200).json({ message: "Working days updated successfully" });
        }
      );
    } else {
      db.query(
        "INSERT INTO working_days (month_year, working_days) VALUES (?, ?)",
        [monthYear, decimalValue],
        (insertErr) => {
          if (insertErr) return res.status(500).json({ message: "Error inserting data" });
          return res.status(200).json({ message: "Working days added successfully" });
        }
      );
    }
  });
});

// Get working days for a specific month
app.get("/get-working-days/:monthYear", (req, res) => {
  let { monthYear } = req.params;
  monthYear = monthYear.replace("-", "_");

  db.query("SELECT working_days FROM working_days WHERE month_year = ?", [monthYear], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });

    if (result.length > 0) {
      return res.status(200).json({ workingDays: decimalToDays(result[0].working_days) });
    } else {
      return res.status(200).json({ workingDays: [] });
    }
  });
});

const scheduleReminder = () => {
  const today = new Date();
  const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0); // Last day of the current month
  const reminderDate = new Date(lastDayOfMonth);
  reminderDate.setDate(reminderDate.getDate() - 5); // 5 days before the month's end

  // Schedule the job at 9 AM on the calculated day
  schedule.scheduleJob({ year: reminderDate.getFullYear(), month: reminderDate.getMonth(), date: reminderDate.getDate(), hour: 9, minute: 0 }, () => {
    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    const monthYear = nextMonth.toISOString().slice(0, 7);

    db.query("SELECT * FROM working_days WHERE month_year = ?", [monthYear], (err, result) => {
      if (err) return console.error("Database error:", err);

      if (result.length === 0) {
        console.log(`Reminder: Please add working days for ${monthYear}`);
        
        // db.query("INSERT INTO notifications (message, created_at) VALUES (?, NOW())", 
        //          [`Reminder: Please add working days for ${monthYear}`]);

        db.query(
          "INSERT INTO notifications (message, created_at, audience) VALUES (?, NOW(), 'admin')",
          [`Reminder: Please add working days for ${monthYear}`]
        );
      }
    });
  });

  console.log(`Notification scheduler set for: ${reminderDate}`);
};

// Run the scheduler function
scheduleReminder();

const testReminder = () => {
  console.log("Running test reminder...");

  const nextMonth = new Date();
  nextMonth.setMonth(nextMonth.getMonth() + 1);
  const monthYear = nextMonth.toISOString().slice(0, 7);

  db.query("SELECT * FROM working_days WHERE month_year = ?", [monthYear], (err, result) => {
    if (err) return console.error("Database error:", err);

    if (result.length === 0) {
      console.log(`Test Reminder: Please add working days for ${monthYear}`);
      
      db.query("INSERT INTO notifications (message, created_at,audience) VALUES (?, NOW(),'admin')", 
               [`Test Reminder: Please add working days for ${monthYear}`], 
               (err) => {
                 if (err) console.error("Database insert error:", err);
                 else console.log("Test notification inserted successfully!");
               });
    } else {
      console.log("Working days already exist for next month, no notification added.");
    }
  });
};

// Run the test function once to insert a notification
testReminder();
app.get("/get-notifications", (req, res) => {
  db.query("SELECT * FROM notifications WHERE is_read = FALSE AND audience='admin'", (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });

    return res.status(200).json(result);
  });
});

app.post("/mark-notification-read/:id", (req, res) => {
  const { id } = req.params;

  db.query("UPDATE notifications SET is_read = TRUE WHERE id = ?", [id], (err) => {
    if (err) return res.status(500).json({ message: "Database error" });

    return res.status(200).json({ message: "Notification marked as read" });
  });
});

app.get("/get-parent-notifications", (req, res) => {
  db.query(
    "SELECT * FROM notifications WHERE is_read = FALSE AND audience = 'parent'",
    (err, result) => {
      if (err) return res.status(500).json({ message: "Database error" });

      return res.status(200).json(result);
    }
  );
});









import React, { useState, useEffect } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import axios from "axios";
import "./WorkingDays.css";

const WorkingDays = () => {
  const today = new Date();

  const [selectedMonth, setSelectedMonth] = useState(today);
  const [monthYear, setMonthYear] = useState(formatMonthYear(today));
  const [selectedDates, setSelectedDates] = useState([]);
  const [showPopup, setShowPopup] = useState(false);

  const validMonths = [
    new Date(today.getFullYear(), today.getMonth() - 1),
    new Date(today.getFullYear(), today.getMonth()),
    new Date(today.getFullYear(), today.getMonth() + 1),
  ];

  function formatMonthYear(date) {
    return `${date.getFullYear()}_${String(date.getMonth() + 1).padStart(2, "0")}`;
  }

  useEffect(() => {
    const fetchWorkingDays = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/get-working-days/${monthYear}`);
        setSelectedDates(response.data.workingDays);
      } catch (error) {
        console.error("Error fetching working days:", error);
      }
    };

    fetchWorkingDays();
  }, [monthYear]);

  const handleMonthChange = (e) => {
    const selectedValue = e.target.value;
    if (!selectedValue) return;
    const [year, month] = selectedValue.split("_").map(Number);
    setSelectedMonth(new Date(year, month - 1));
    setMonthYear(selectedValue);
    setSelectedDates([]);
  };

  const handleDateChange = (date) => {
    const day = date.getDate();
    setSelectedDates((prevSelectedDates) =>
      prevSelectedDates.includes(day)
        ? prevSelectedDates.filter((d) => d !== day)
        : [...prevSelectedDates, day]
    );
  };

  const handleConfirm = async () => {
    try {
      await axios.post("http://localhost:5000/add-working-days", { monthYear, selectedDays: selectedDates });
      alert("Working days saved successfully!");
      setShowPopup(false);
    } catch (error) {
      console.error("Error saving working days:", error);
    }
  };

  return (
    <div className="working-days-container">
      <h2>Select Working Days</h2>

      <select className="month-selector" onChange={handleMonthChange} value={monthYear}>
        <option value="">Select Month</option>
        {validMonths.map((month, index) => (
          <option key={index} value={formatMonthYear(month)}>
            {month.toLocaleString("default", { month: "long", year: "numeric" })}
          </option>
        ))}
      </select>

      <DatePicker
        inline
        selected={selectedMonth}
        onChange={handleDateChange}
        highlightDates={selectedDates.map((day) =>
          new Date(selectedMonth.getFullYear(), selectedMonth.getMonth(), day)
        )}
        minDate={new Date(today.getFullYear(), today.getMonth() - 1, 1)}
        maxDate={new Date(today.getFullYear(), today.getMonth() + 1, 31)}
        dayClassName={(date) =>
          date.getMonth() === selectedMonth.getMonth()
            ? selectedDates.includes(date.getDate()) ? "selected-day" : ""
            : "disabled-day"
        }
      />

      <button className="action-button" onClick={() => setShowPopup(true)}>Confirm Selection</button>

      {showPopup && (
        <div className="popup">
          <h3>Selected Days</h3>
          <p>{selectedDates.length ? selectedDates.join(", ") : "No dates selected"}</p>
          <button className="confirm-btn" onClick={handleConfirm}>Confirm & Save</button>
          <button className="edit-btn" onClick={() => setShowPopup(false)}>Edit</button>
        </div>
      )}
    </div>
  );
};

export default WorkingDays;

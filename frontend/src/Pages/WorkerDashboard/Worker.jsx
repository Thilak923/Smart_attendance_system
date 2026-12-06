import React, { useState } from "react";
import axios from "axios";
import API_BASE_URL from "../api";

const WorkerDashboard = ({ workerId }) => {
    const [studentName, setStudentName] = useState("");
    const [age, setAge] = useState("");
    const [className, setClassName] = useState("");
    const [contactNumber, setContactNumber] = useState("");
    const [address, setAddress] = useState("");
    const [email,setEmail]=useState("");
  
    const handleAddStudent = async (e) => {
      e.preventDefault();
      try {
        const token = localStorage.getItem("token"); // Retrieve token from localStorage (or other storage)
        console.log(token);
        const response = await axios.post(`${API_BASE_URL}/worker/add-student`, {
          studentName,
          age,
          className,
          contactNumber,
          address,
          email,  
        },{
            headers: {
              Authorization: `Bearer ${token}`, // Include the token in the Authorization header
            },
          });
        alert(response.data.message);
      } catch (error) {
        alert(error.response?.data?.message || "Error adding student");
      }
    };
  
    return (
      <div>
        <h1>Worker Dashboard</h1>
        <h2>Add Student</h2>
        <form onSubmit={handleAddStudent}>
          <input
            type="text"
            placeholder="Student Name"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            required
          />
          <input
            type="number"
            placeholder="Age"
            value={age}
            onChange={(e) => setAge(e.target.value)}
          />
          <input
            type="text"
            placeholder="Class"
            value={className}
            onChange={(e) => setClassName(e.target.value)}
          />
          <input
            type="text"
            placeholder="Contact Number"
            value={contactNumber}
            onChange={(e) => setContactNumber(e.target.value)}
          />
          <textarea
            placeholder="Address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
          <input
             type="email"
             placeholder="Email"
             value={email}
             onChange={(e)=> setEmail(e.target.value)}
          />
          <button type="submit">Add Student</button>
        </form>
      </div>
    );
  };

export default WorkerDashboard;

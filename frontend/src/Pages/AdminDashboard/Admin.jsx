import React, { useState, useEffect } from "react";
import axios from "axios";
import Notifications from "../Notifications/Notifications.jsx";
import WorkingDays from "../WorkingDays/WorkingDays.jsx";
import "./Admin.css";
import API_BASE_URL from "../api";
import { FaUserCircle, FaBell, FaUserPlus, FaClock } from "react-icons/fa";

const AdminDashboard = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [activeTab, setActiveTab] = useState("notifications");
  const [notifications, setNotifications] = useState([]);
  const [time, setTime] = useState(new Date());
  const [schemeSubject, setSchemeSubject] = useState("");
  const [schemeMessage, setSchemeMessage] = useState("");
  const [schemeLink, setSchemeLink] = useState("");

  // Fetch Notifications Count
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await axios.get("http://localhost:5000/get-notifications");
        setNotifications(response.data);
      } catch (error) {
        console.error("Error fetching notifications", error);
      }
    };
    fetchNotifications();
  }, []);

  // Live Time Update
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleAddWorker = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(`${API_BASE_URL}/admin/add-worker`, { name, email });
      alert(response.data.message);
    } catch (error) {
      alert(error.response?.data?.message || "Error adding worker");
    }
  };


  const handleSendICDSLink = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(`${API_BASE_URL}/admin/send-icds-link`, {
        subject: schemeSubject,
        message: schemeMessage,
        link: schemeLink,
      });
      alert(response.data.message);
      setSchemeSubject("");
      setSchemeMessage("");
      setSchemeLink("");
    } catch (error) {
      alert(error.response?.data?.message || "Failed to send link");
    }
  };
  return (
    <div className="dashboard-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="profile-section">
          <FaUserCircle className="profile-icon" />
          <h3>Admin</h3>
        </div>
        <nav className="nav-menu">
          <button className={activeTab === "notifications" ? "active-tab" : ""} onClick={() => setActiveTab("notifications")}>
            <FaBell className="icon" />
            Notifications {notifications.length > 0 && <span className="badge">{notifications.length}</span>}
          </button>
          <button className={activeTab === "addWorker" ? "active-tab" : ""} onClick={() => setActiveTab("addWorker")}>
            <FaUserPlus className="icon" />
            Add Worker
          </button>
          <button className={activeTab === "workingDays" ? "active-tab" : ""} onClick={() => setActiveTab("workingDays")}>
            Add Working Days
          </button>
          <button className={activeTab === "sendLink" ? "active-tab" : ""} onClick={() => setActiveTab("sendLink")}>
            <FaBell className="icon" />
            Send ICDS Link
          </button>

        </nav>
      </aside>

      {/* Main Content */}
      <div className="dashboard-content">
        {/* Header */}
        <header className="dashboard-header">
          <h1>Admin Dashboard</h1>
          <div className="time">
            <FaClock /> {time.toLocaleTimeString()}
          </div>
        </header>

        {/* Render Components Based on Active Tab */}
        <div className="content-area">
          {activeTab === "addWorker" && (
            <div className="form-container">
              <h2>Add Worker</h2>
              <form onSubmit={handleAddWorker}>
                <input type="text" placeholder="Worker Name" value={name} onChange={(e) => setName(e.target.value)} />
                <input type="email" placeholder="Worker Email" value={email} onChange={(e) => setEmail(e.target.value)} />
                <button type="submit">Add Worker</button>
              </form>
            </div>
          )}

          {activeTab === "workingDays" && <WorkingDays />}

          {activeTab === "notifications" && <Notifications />}

          {activeTab === "sendLink" && (
  <div className="form-container">
    <h2>Send ICDS Scheme Link to Parents</h2>
    <form onSubmit={handleSendICDSLink}>
      <input
        type="text"
        placeholder="Email Subject"
        value={schemeSubject}
        onChange={(e) => setSchemeSubject(e.target.value)}
        required
      />
      <textarea
        placeholder="Message"
        value={schemeMessage}
        onChange={(e) => setSchemeMessage(e.target.value)}
        required
      />
      <input
        type="url"
        placeholder="ICDS Scheme Link"
        value={schemeLink}
        onChange={(e) => setSchemeLink(e.target.value)}
        required
      />
      <button type="submit">Send Link</button>
    </form>
  </div>
)}

        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

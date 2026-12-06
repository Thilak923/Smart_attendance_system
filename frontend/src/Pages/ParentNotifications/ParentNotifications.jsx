import React, { useState, useEffect } from "react";
import axios from "axios";
// import "./Notifications.css";

const ParentNotifications = () => {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    axios.get("http://localhost:5000/get-parent-notifications").then((res) => {
      setNotifications(res.data);
    });
  }, []);

  const markAsRead = (id) => {
    axios.post(`http://localhost:5000/mark-notification-read/${id}`).then(() => {
      setNotifications(notifications.filter((n) => n.id !== id));
    });
  };

  return (
    <div className="parent-dashboard">
      <h2>Welcome to Parent Dashboard</h2>

      <h3>Scheme Notifications</h3>
      {notifications.length === 0 ? (
        <p>No new notifications</p>
      ) : (
        notifications.map((n) => (
          <div key={n.id} className="notification-box">
            <p>{n.message}</p>
            {n.link && (
              <a href={n.link} target="_blank" rel="noopener noreferrer">
                View Scheme Link
              </a>
            )}
            <button onClick={() => markAsRead(n.id)}>Mark as Read</button>
          </div>
        ))
      )}
    </div>
  );
};

export default ParentNotifications;

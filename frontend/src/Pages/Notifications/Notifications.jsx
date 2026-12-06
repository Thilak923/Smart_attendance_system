import React, { useState, useEffect } from "react";
import axios from "axios";
import "./Notifications.css";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    axios.get("http://localhost:5000/get-notifications").then((res) => {
      setNotifications(res.data);
    });
  }, []);

  const markAsRead = (id) => {
    axios.post(`http://localhost:5000/mark-notification-read/${id}`).then(() => {
      setNotifications(notifications.filter((n) => n.id !== id));
    });
  };

  return (
    <div>
      {/* Notification Button with Badge */}
      <button className="notification-btn">
        Notifications
        {notifications.length > 0 && (
          <span className="notification-badge">{notifications.length}</span>
        )}
      </button>

      <div className="notifications">
        <h3>Notifications</h3>
        {notifications.length === 0 ? (
          <p>No new notifications</p>
        ) : (
          notifications.map((n) => (
            <div key={n.id} className="notification-box">
              <p>{n.message}</p>
              <button onClick={() => markAsRead(n.id)}>Mark as Read</button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Notifications;

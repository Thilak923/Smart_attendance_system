import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import API_BASE_URL from "../api";
import "./Login.css";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/login`, { username, password });
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("role", response.data.role);
      
      if (response.data.forcePasswordChange) {
        setShowChangePassword(true);
      } else {
        redirectUser(response.data.role);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Invalid credentials");
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE_URL}/auth/forgot-password`, { username });
      setOtpSent(true);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Error sending OTP");
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match!");
      return;
    }

    try {
      await axios.post(`${API_BASE_URL}/auth/reset-password`, { username, otp, newPassword });
      alert("Password changed successfully! Check your email.");
      setShowForgotPassword(false);
      setOtpSent(false);
      setUsername("");
    } catch (err) {
      setError(err.response?.data?.message || "Error resetting password");
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match!");
      return;
    }

    try {
      await axios.post(
        `${API_BASE_URL}/auth/change-password`,
        { username, newPassword },
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );
      alert("Password changed successfully!");
      setShowChangePassword(false);
      redirectUser(localStorage.getItem("role"));
    } catch (err) {
      setError(err.response?.data?.message || "Error changing password.");
    }
  };

  const redirectUser = (role) => {
    if (role === "admin") {
      navigate("/admin-dashboard");
    } else if (role === "worker") {
      navigate("/worker-dashboard");
    } else {
      navigate("/");
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h1>{showChangePassword ? "Change Password" : showForgotPassword ? (otpSent ? "Reset Password" : "Forgot Password") : "Login"}</h1>
        {error && <p className="error">{error}</p>}

        {showChangePassword ? (
          <form onSubmit={handleChangePassword}>
            <div className="input-group">
              <label>New Password</label>
              <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
            </div>
            <div className="input-group">
              <label>Confirm Password</label>
              <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
            </div>
            <button type="submit">✅ Set Password</button>
          </form>
        ) : showForgotPassword ? (
          otpSent ? (
            <form onSubmit={handleResetPassword}>
              <div className="input-group">
                <label>OTP</label>
                <input type="text" value={otp} onChange={(e) => setOtp(e.target.value)} required />
              </div>
              <div className="input-group">
                <label>New Password</label>
                <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
              </div>
              <div className="input-group">
                <label>Confirm Password</label>
                <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
              </div>
              <button type="submit">✅ Reset Password</button>
            </form>
          ) : (
            <form onSubmit={handleForgotPassword}>
              <div className="input-group">
                <label>Username</label>
                <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required />
              </div>
              <button type="submit">📩 Send OTP</button>
            </form>
          )
        ) : (
          <form onSubmit={handleLogin}>
            <div className="input-group">
              <label>Username</label>
              <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required />
            </div>
            <div className="input-group">
              <label>Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <button type="submit">🔐 Login</button>
            <p onClick={() => setShowForgotPassword(true)} className="forgot-password-link">Forgot Password?</p>
          </form>
        )}
      </div>
    </div>
  );
};

export default Login;

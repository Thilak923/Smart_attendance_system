import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import "./LandingPage.css";

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="landing-container">
      {/* Header Section */}
      <header className="header">
        <motion.div 
          className="nav"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1>Smart Growth & Engagement System</h1>
          <motion.button 
            className="login-btn"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate("/login")}
          >
            Login
          </motion.button>
        </motion.div>
      </header>

      {/* Hero Section */}
      <section className="hero-section">
        <motion.div 
          className="hero-content"
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h2>Empowering Anganwadi Centers in Tamil Nadu</h2>
          <p>Enhancing child growth, education, and engagement with digital solutions.</p>
          <motion.button 
            className="get-started-btn"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate("/login")}
          >
            Get Started
          </motion.button>
        </motion.div>
        <motion.img 
          src={`${process.env.PUBLIC_URL}/child_prodection.jpg`} 
          alt="Landing Page" 
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
        />
      </section>

      {/* About Section */}
      <motion.section 
        className="about-section"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 1 }}
      >
        <h2>About Our Initiative</h2>
        <p>
          The Smart Growth & Engagement System is designed to support Anganwadi centers 
          by improving child nutrition, health monitoring, and education management.
        </p>
      </motion.section>

      {/* Features Section */}
      <motion.section 
        className="features-section"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 1 }}
      >
        <h2>Key Features</h2>
        <div className="features">
          <motion.div 
            className="feature"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <h3>Health & Nutrition Tracking</h3>
            <p>Monitor children's health and nutritional growth efficiently.</p>
          </motion.div>
          <motion.div 
            className="feature"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <h3>Digital Attendance</h3>
            <p>Keep track of student attendance and engagement records.</p>
          </motion.div>
          <motion.div 
            className="feature"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <h3>Community Engagement</h3>
            <p>Improve communication between Anganwadi workers and parents.</p>
          </motion.div>
        </div>
      </motion.section>

      {/* Footer Section */}
      <footer className="footer">
        <p>© 2025 Smart Growth & Engagement System | Tamil Nadu Government</p>
      </footer>
    </div>
  );
};

export default LandingPage;

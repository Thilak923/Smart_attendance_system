
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import {Login,AdminDashboard,WorkerDashboard, LandingPage, ParentNotifications} from './Pages';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/worker-dashboard" element={<WorkerDashboard />} />
        <Route path="/parent-dashboard" element={<ParentNotifications/>}/>
      </Routes>
    </Router>
  );
}

export default App;


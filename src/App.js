// src/App.js
import { Link } from "react-router-dom";
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Register from "./pages/Register";
import Login from "./pages/Login";
import './styles.css'; 
import HostDashboard from './pages/HostDashboard';
import OrganizerDashboard from './pages/OrganizerDashboard';
import VendorDashboard from './pages/VendorDashboard';
import CreateEvent from './pages/CreateEvent';
//import AdminEventApproval from "./pages/AdminEventApproval";
//import Apply from './pages/Apply';
//import AdminDashboard from "./pages/AdminDashboard";
import ChatRoom from "./pages/ChatRoom"; 

function App() {
  return (
    <Router>
    <nav>
     <Link to="/">Home</Link> | 
     <Link to="/register">Register</Link> | 
     <Link to="/login">Login</Link> | 
    </nav>


      <Routes>
      <Route
  path="/"
  element={
    <div style={{ fontFamily: "Arial, sans-serif", backgroundColor: "#f9f9f9", minHeight: "100vh" }}>
      {/* Header Section */}
      <div style={{
        backgroundColor: "#4A90E2",
        color: "white",
        padding: "40px 20px",
        textAlign: "center",
        borderBottom: "5px solid #357ABD"
      }}>
        <h1 style={{ fontSize: "36px", marginBottom: "10px" }}>🎉 Event Management Platform</h1>
        <p style={{ fontSize: "18px", maxWidth: "700px", margin: "auto" }}>
          Plan, Organize, and Manage Your Events Effortlessly — Whether You're a Host, Organizer, or Vendor
        </p>
      </div>

      {/* Content Section */}
      <div style={{ padding: "40px 20px", maxWidth: "900px", margin: "auto" }}>

        {/* About Section */}
        <div style={{
          backgroundColor: "#fff",
          borderRadius: "8px",
          padding: "24px",
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
          marginBottom: "30px"
        }}>
          <h2>✨ Why Use Our Platform?</h2>
          <p style={{ lineHeight: "1.6", fontSize: "16px" }}>
            Our platform bridges the gap between event organizers and vendors by offering powerful tools for collaboration,
            live chat, and streamlined transactions. Whether you're planning a wedding, corporate event, or party — we’ve got you covered.
          </p>
        </div>

        {/* Vendor Section */}
        <div style={{
          backgroundColor: "#fff",
          borderLeft: "6px solid #28a745",
          borderRadius: "8px",
          padding: "24px",
          marginBottom: "30px",
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)"
        }}>
          <h3 style={{ color: "#28a745" }}>📢 Vendors — Join Us!</h3>
          <p style={{ fontSize: "16px", lineHeight: "1.6" }}>
            Are you a photographer, caterer, decorator, or entertainer? We’re excited to collaborate with skilled vendors like you.
            <br />
            📧 Send us your details or portfolio at:{" "}
            <a href="mailto:vendors@eventplatform.com">vendors@eventplatform.com</a>
          </p>
        </div>

        {/* Contact Section */}
        <div style={{
          backgroundColor: "#fff",
          borderLeft: "6px solid #007bff",
          borderRadius: "8px",
          padding: "24px",
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)"
        }}>
          <h3 style={{ color: "#007bff" }}>📞 Contact Us</h3>
          <p>Email: <a href="mailto:support@eventplatform.com">support@eventplatform.com</a></p>
          <p>Phone: +91-9876543210</p>
          <p>Address: 123 Event Street, Bengaluru, India</p>
        </div>

        <p style={{ textAlign: "center", marginTop: "30px" }}>
          <strong>New here?</strong> <Link to="/register">Create an account</Link> or <Link to="/login">log in</Link> to get started!
        </p>
      </div>
    </div>
  }
/>

        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        {/* other routes */}
        <Route path="/host-dashboard" element={<HostDashboard />} />
        <Route path="/organizer-dashboard" element={<OrganizerDashboard />} />
        <Route path="/vendor-dashboard" element={<VendorDashboard />} />
        <Route path="/create-event" element={<CreateEvent />} />
        <Route path="/chat/:chatId" element={<ChatRoom/>}/>
      </Routes>
    </Router>
  );
}

export default App;

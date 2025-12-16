
import React, { useEffect, useState } from "react";
import { db } from "../firebase";
import {
  collection,
  getDocs,
  updateDoc,
  doc} from "firebase/firestore";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";

function AdminDashboard() {
  const [applications, setApplications] = useState([]);
  const { currentUser, userData } = useAuth();
  const navigate = useNavigate();
  const fetchApplications = async () => {
    const querySnapshot = await getDocs(collection(db, "applications"));
    const apps = [];
    querySnapshot.forEach((docSnap) => {
      const data = docSnap.data();
      if (data.status === "pending") {
        apps.push({ id: docSnap.id, ...data });
      }
    });
    setApplications(apps);
  };

  useEffect(() => {
    const fetchApplications = async () => {
      const querySnapshot = await getDocs(collection(db, "applications"));
      const apps = [];
      querySnapshot.forEach((docSnap) => {
        const data = docSnap.data();
        if (data.status === "pending") {
          apps.push({ id: docSnap.id, ...data });
        }
      });
      setApplications(apps);
    };
  
    fetchApplications();
  }, []);
  
  useEffect(() => {
    if (!currentUser || !userData || userData.role!=="admin") {
      navigate("/login");
    }
  }, [currentUser,userData, navigate]);
  

  const handleApprove = async (application) => {
    const randomPassword = Math.random().toString(36).slice(-8);

    try {
      // Create a Firebase Auth user
      await createUserWithEmailAndPassword(auth, application.email, randomPassword);

      // Update application status in Firestore
      const appRef = doc(db, "applications", application.id);
      await updateDoc(appRef, {
        status: "approved",
        generatedPassword: randomPassword
      });

      alert(`Approved! Email: ${application.email}, Password: ${randomPassword}`);
      fetchApplications();
    } catch (err) {
      console.error("Error approving user:", err.message);
      alert("Failed to approve user. " + err.message);
    }
  };

  const handleReject = async (applicationId) => {
    try {
      const appRef = doc(db, "applications", applicationId);
      await updateDoc(appRef, {
        status: "rejected"
      });
      alert("Application rejected");
      fetchApplications();
    } catch (err) {
      console.error("Error rejecting user:", err.message);
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Pending Applications</h2>
      {applications.length === 0 ? (
        <p>No pending applications.</p>
      ) : (
        applications.map((app) => (
          <div key={app.id} style={{ border: "1px solid #ccc", padding: "10px", margin: "10px 0" }}>
            <p><strong>Name:</strong> {app.name}</p>
            <p><strong>Email:</strong> {app.email}</p>
            <p><strong>Phone:</strong> {app.phone}</p>
            <p><strong>Role:</strong> {app.role}</p>
            <p><strong>Experience:</strong> {app.experience}</p>
            <button onClick={() => handleApprove(app)} style={{ marginRight: "10px" }}>Approve</button>
            <button onClick={() => handleReject(app.id)} style={{ backgroundColor: "red", color: "white" }}>Reject</button>
          </div>
        ))
      )}
    </div>
  );
}

export default AdminDashboard;

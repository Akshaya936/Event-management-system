import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { db, auth } from "../firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import CreateEvents from './CreateEvent';

function HostDashboard() {
  const navigate = useNavigate();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [events, setEvents] = useState([]);

  const handleLogout = () => {
    signOut(auth).then(() => {
      navigate("/login");
    });
  };

  const fetchEvents = async () => {
    const q = query(collection(db, "events"), where("createdBy", "==", auth.currentUser.uid));
    const querySnapshot = await getDocs(q);
    const data = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    setEvents(data);
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  return (
    <div style={{ padding: "20px", fontFamily: "Arial, sans-serif" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2 style={{ margin: 0 }}>Host Dashboard</h2>
        <button
          onClick={handleLogout}
          style={{
            backgroundColor: "#e74c3c",
            color: "white",
            border: "none",
            padding: "5px 12px",
            fontSize: "14px",
            height: "34px",
            borderRadius: "4px",
            cursor: "pointer",
            width: "auto",
            maxWidth: "120px"
          }}
        >
          Logout
        </button>
      </div>

      <p>Welcome, Event Host!</p>
      <p>Here you can create and manage your events.</p>

      <div style={{ maxWidth: "600px", margin: "0 auto" }}>
        {events.map((event) => (
          <div key={event.id} style={{ border: "1px solid #ccc", padding: "10px", marginBottom: "15px" }}>
            <h3>{event.name}</h3>
            <p>{event.description}</p>
          </div>
        ))}
      </div>

      <div style={{ marginTop: "15px" }}>
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          style={{
            padding: '8px 16px',
            fontSize: '20px',
            fontWeight: 'bold',
            color: 'black',
            backgroundColor: 'white',
            border: '1px solid #ccc',
            borderRadius: '8px',
            cursor: 'pointer',
            marginBottom: '1rem'
          }}
        >
          + Create New Event
        </button>
      </div>

      {showCreateForm && (
        <div style={{
          width: "100%",
          maxWidth: "800px",
          padding: "20px",
          backgroundColor: "#fff",
          borderRadius: "8px",
          boxShadow: "0 0 10px rgba(0,0,0,0.1)",
          marginBottom: "30px"
        }}>
          <CreateEvents />
        </div>
      )}
    </div>
  );
}

export default HostDashboard;
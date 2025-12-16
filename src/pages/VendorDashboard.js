import React, { useEffect, useState } from "react";
import { db } from "../firebase";
import { collection, query, where, getDocs, doc, getDoc } from "firebase/firestore";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";

function VendorDashboard() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [vendorName, setVendorName] = useState("");
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchVendorName = async () => {
      if (!currentUser) return;
      try {
        const docRef = doc(db, "users", currentUser.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setVendorName(docSnap.data().name || currentUser.email);
        } else {
          setVendorName(currentUser.email);
        }
      } catch (error) {
        console.error("Error fetching vendor name:", error);
        setVendorName(currentUser.email);
      }
    };

    const fetchEvents = async () => {
      if (!currentUser) {
        setLoading(false);
        return;
      }

      try {
        const eventsRef = collection(db, "events");
        const q = query(eventsRef, where("vendorIds", "array-contains", currentUser.uid));
        const querySnapshot = await getDocs(q);
        const eventsData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setEvents(eventsData);
      } catch (error) {
        console.error("Failed to fetch events:", error);
      } finally {
        setLoading(false);
      }
    };

    if (currentUser) {
      fetchVendorName();
      fetchEvents();
    }
  }, [currentUser]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  if (loading) {
    return <p style={{ padding: "20px" }}>Loading...</p>;
  }

  return (
    <div style={{ padding: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h2 style={{ margin: 0 }}>Vendor Dashboard</h2>
          <h3 style={{ marginTop: "10px" }}>Welcome, {vendorName}!</h3>
        </div>
        <button
          onClick={handleLogout}
          style={{
            backgroundColor: "#e74c3c",
            color: "white",
            border: "none",
            padding: "5px 12px",
            fontSize: "14px",
            height: "36px",
            borderRadius: "4px",
            cursor: "pointer",
            width: "auto",
            maxWidth: "120 px",
          }}
        >
          Logout
        </button>
      </div>

      <h2 style={{ marginTop: "30px" }}>Assigned Events</h2>
      {events.length === 0 ? (
        <p>No events assigned.</p>
      ) : (
        events.map(event => (
          <div
            key={event.id}
            style={{
              border: "1px solid #ccc",
              borderRadius: "8px",
              padding: "15px",
              marginBottom: "20px",
              backgroundColor: "#f9f9f9",
            }}
          >
            <h3>{event.name}</h3>
            <p><strong>Description:</strong> {event.description}</p>
            <p><strong>Location:</strong> {event.location}</p>
            <p><strong>Date:</strong> {event.date?.seconds ? new Date(event.date.seconds * 1000).toLocaleDateString() : "N/A"}</p>
            <p><strong>Time:</strong> {event.time}</p>
            <p><strong>Budget:</strong> ₹{event.budget}</p>
            <p><strong>Guests:</strong> {event.guests}</p>
          </div>
        ))
      )}
    </div>
  );
}

export default VendorDashboard;
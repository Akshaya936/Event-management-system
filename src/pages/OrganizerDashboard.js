import React, { useEffect, useState, useCallback } from "react";
import { db } from "../firebase";
import {
  collection,
  query,
  where,
  getDocs,
  updateDoc,
  doc,
} from "firebase/firestore";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom"; // ✅ for navigation
//import { getDoc, setDoc } from "firebase/firestore";

function OrganizerDashboard() {
  const [events, setEvents] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [selectedVendors, setSelectedVendors] = useState({});
  const { currentUser, logout } = useAuth(); // ✅ get logout function
  const navigate = useNavigate(); // ✅ navigation

  const fetchEvents = useCallback(async () => {
    if (!currentUser) return;
    try {
      const q = query(
        collection(db, "events"),
        where("organizerId", "==", currentUser.uid)
      );
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setEvents(data);
    } catch (error) {
      console.error("Error fetching events:", error);
    }
  }, [currentUser]);

  const fetchVendors = useCallback(async () => {
    try {
      const q = query(collection(db, "users"), where("role", "==", "vendor"));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setVendors(data);
    } catch (error) {
      console.error("Error fetching vendors:", error);
    }
  }, []);

  useEffect(() => {
    if (!currentUser) return;
    fetchEvents();
    fetchVendors();
  }, [currentUser, fetchEvents, fetchVendors]);

  const handleStatusChange = async (eventId, status) => {
    try {
      const eventRef = doc(db, "events", eventId);
      await updateDoc(eventRef, { status });
      fetchEvents();
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  const handleVendorSelection = (eventId, vendorId) => {
    setSelectedVendors(prev => ({
      ...prev,
      [eventId]: prev[eventId]
        ? prev[eventId].includes(vendorId)
          ? prev[eventId].filter(id => id !== vendorId)
          : [...prev[eventId], vendorId]
        : [vendorId]
    }));
  };

  const handleAssignVendors = async (eventId) => {
    const vendorIds = selectedVendors[eventId] || [];
    try {
      await updateDoc(doc(db, "events", eventId), { vendorIds });
      alert("Vendors assigned!");
      fetchEvents();
    } catch (error) {
      console.error("Error assigning vendors:", error);
    }
  };

  
  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login"); // or your login route
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  if (!currentUser) return <p>Loading user info...</p>;

  return (
    <div style={{ padding: "20px" }}>
      <div style={{ textAlign: "right", marginBottom: "10px" }}>
      <h2 style={{ margin: 0 }}>Organizer Dashboard</h2>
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

      <h2>Assigned Events</h2>

      {events.length === 0 ? (
        <p>No events assigned.</p>
      ) : (
        events.map(event => (
          <div
            key={event.id}
            style={{
              border: "1px solid #ccc",
              margin: "10px",
              padding: "10px"
            }}
          >
            <h3>{event.name}</h3>
            <p>Status: {event.status}</p>
            <p>{event.description}</p>
            <p>{event.location}</p>
            <p>
              {event.date?.seconds
                ? new Date(event.date.seconds * 1000).toLocaleDateString()
                : "No Date"}
            </p>
            <p>{event.time}</p>
            <p>Budget: ₹{event.budget}</p>
            <p>Guests: {event.guests}</p>

            {event.status === "Pending" && (
              <div>
                <button onClick={() => handleStatusChange(event.id, "Accepted")}>
                  Accept
                </button>
                <button onClick={() => handleStatusChange(event.id, "Rejected")}>
                  Reject
                </button>
              </div>
            )}

            {event.status === "Accepted" && (
              <div>
                <h4>Assign Vendors:</h4>
                {vendors.map(vendor => (
                  <label key={vendor.id} style={{ display: "block" }}>
                    <input
                      type="checkbox"
                      checked={
                        selectedVendors[event.id]?.includes(vendor.id) || false
                      }
                      onChange={() => handleVendorSelection(event.id, vendor.id)}
                    />
                    {vendor.name} - {vendor.category || "No Category"}
                  </label>
                ))}
                <button onClick={() => handleAssignVendors(event.id)}>
                  Assign Vendors
                </button>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}

export default OrganizerDashboard;

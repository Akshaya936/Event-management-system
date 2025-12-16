import React, { useEffect, useState } from "react";
import { db } from "../firebase";
import {
  collection,
  getDocs,
  doc,
  updateDoc,
  query,
  where} from "firebase/firestore";

function AdminEventApproval() {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    const fetchPendingEvents = async () => {
      const q = query(collection(db, "events"), where("status", "==", "pending"));
      const querySnapshot = await getDocs(q);
      const eventData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setEvents(eventData);
    };

    fetchPendingEvents();
  }, []);

  const handleDecision = async (id, decision) => {
    const eventRef = doc(db, "events", id);

    if (decision === "approved") {
      // Get all organizers
      const organizerQuery = query(collection(db, "users"), where("role", "==", "organizer"));
      const organizerSnapshot = await getDocs(organizerQuery);
      const organizers = organizerSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      if (organizers.length === 0) {
        alert("No available organizers to assign.");
        return;
      }

      const randomIndex = Math.floor(Math.random() * organizers.length);
      const selectedOrganizer = organizers[randomIndex];

      await updateDoc(eventRef, {
        status: "approved",
        organizerId: selectedOrganizer.id
      });
    } else {
      await updateDoc(eventRef, { status: "rejected" });
    }

    // Refresh UI
    setEvents(events.filter(event => event.id !== id));
  };

  return (
    <div>
      <h2>Pending Event Requests</h2>
      {events.length === 0 ? (
        <p>No pending events.</p>
      ) : (
        <ul>
          {events.map(event => (
            <li key={event.id} style={{ marginBottom: "20px" }}>
              <h3>{event.name}</h3>
              <p>{event.description}</p>
              <p>{event.location}</p>
              <p>Date: {new Date(event.date.seconds * 1000).toLocaleDateString()}</p>
              <p>Time: {event.time}</p>
              <p>Budget: ₹{event.budget}</p>
              <p>Guests: {event.guests}</p>
              <button onClick={() => handleDecision(event.id, "approved")}>Approve</button>
              <button onClick={() => handleDecision(event.id, "rejected")}>Reject</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default AdminEventApproval;

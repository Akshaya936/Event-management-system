import React, { useState } from "react"; 
import { db } from "../firebase";
import { collection, addDoc, getDocs, query, where, Timestamp } from "firebase/firestore";

function CreateEvents() {
  const [form, setForm] = useState({
    name: "",
    category: "Birthday",
    description: "",
    location: "",
    date: "",
    time: "",
    budget: "",
    guests: ""
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Fetch organizers
      const organizersRef = collection(db, "users");
      const q = query(organizersRef, where("role", "==", "organizer"));
      const querySnapshot = await getDocs(q);
      const organizers = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      if (organizers.length === 0) {
        alert("No organizers available.");
        return;
      }

      // Pick random organizer
      const randomIndex = Math.floor(Math.random() * organizers.length);
      const selectedOrganizer = organizers[randomIndex];

      // Build event document
      const eventDoc = {
        ...form,
        date: Timestamp.fromDate(new Date(form.date)),
        organizerId: selectedOrganizer.id,
        status: "Pending",        // ✅ Initial status
        vendorIds: []             // ✅ Empty vendor list
      };

      await addDoc(collection(db, "events"), eventDoc);
      alert("🎉 Event created successfully and sent for approval!");

      // Reset form
      setForm({
        name: "",
        category: "Birthday",
        description: "",
        location: "",
        date: "",
        time: "",
        budget: "",
        guests: ""
      });

    } catch (err) {
      console.error("Error creating event:", err);
      alert("Something went wrong. Please try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: "grid", gap: "15px" }}>
      <input
        type="text"
        name="name"
        placeholder="Event Name"
        value={form.name}
        onChange={handleChange}
        required
      />

      <select name="category" value={form.category} onChange={handleChange} required>
        <option value="Birthday">Birthday</option>
        <option value="Wedding">Wedding</option>
        <option value="Corporate">Corporate</option>
        <option value="Festival">Festival</option>
        <option value="Other">Other</option>
      </select>

      <textarea
        name="description"
        placeholder="Event Description"
        value={form.description}
        onChange={handleChange}
        rows={3}
        required
      />

      <input
        type="text"
        name="location"
        placeholder="Location"
        value={form.location}
        onChange={handleChange}
        required
      />

      <input
        type="date"
        name="date"
        value={form.date}
        onChange={handleChange}
        required
      />

      <input
        type="time"
        name="time"
        value={form.time}
        onChange={handleChange}
        required
      />

      <input
        type="number"
        name="budget"
        placeholder="Budget (₹)"
        value={form.budget}
        onChange={handleChange}
        required
      />

      <input
        type="number"
        name="guests"
        placeholder="Number of Guests"
        value={form.guests}
        onChange={handleChange}
        required
      />

      <button
        type="submit"
        style={{
          padding: "10px",
          backgroundColor: "#2ecc71",
          color: "white",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
          fontWeight: "bold"
        }}
      >
        Submit Event
      </button>
    </form>
  );
}

export default CreateEvents;

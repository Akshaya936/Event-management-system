import React, { useState } from "react";
import { db } from "../firebase";
import { collection, addDoc } from "firebase/firestore";

const Apply = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    role: "organizer", // or "vendor"
    portfolio: "",
    experience: "",
    status: "pending" // default
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const collectionName = form.role === "organizer" ? "organizers" : "vendors";

    try {
      await addDoc(collection(db, collectionName), form);
      alert("Application submitted! Wait for admin approval.");
      setForm({
        name: "",
        email: "",
        phone: "",
        role: "organizer",
        portfolio: "",
        experience: "",
        status: "pending"
      });
    } catch (err) {
      console.error("Error submitting application:", err);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: "grid", gap: "10px", maxWidth: "400px", margin: "auto" }}>
      <h2>Apply as Organizer or Vendor</h2>

      <input name="name" value={form.name} onChange={handleChange} placeholder="Full Name" required />
      <input name="email" value={form.email} onChange={handleChange} placeholder="Email" type="email" required />
      <input name="phone" value={form.phone} onChange={handleChange} placeholder="Phone Number" required />
      
      <select name="role" value={form.role} onChange={handleChange}>
        <option value="organizer">Organizer</option>
        <option value="vendor">Vendor</option>
      </select>

      <input name="portfolio" value={form.portfolio} onChange={handleChange} placeholder="Portfolio URL" />
      <textarea name="experience" value={form.experience} onChange={handleChange} placeholder="Describe your experience" required />

      <button type="submit">Submit Application</button>
    </form>
  );
};

export default Apply;

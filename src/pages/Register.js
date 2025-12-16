import React, { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth,db } from "../firebase";
import { setDoc, doc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState('host');
  const [name, setName] = useState("");
  const [vendorCategory, setVendorCategory] = useState("");
  const [error, setError] = useState(""); 
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      const userData = {
        name,
        email,
        role,
      };

      // If user is a vendor, add the category
      if (role === "vendor") {
        userData.category = vendorCategory;
      }

      // Save user data to Firestore
      await setDoc(doc(db, "users", user.uid), userData);

      navigate("/login"); // Redirect after registration
    } catch (err) {
      setError(err.message);
    }
  };
  

  return (
    <div className="form-container">
      <h2>Register</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}  
      <form onSubmit={handleRegister}>
        <select value={role} onChange={(e) => setRole(e.target.value)} required>
           <option value="host">Event Host</option>
           <option value="organizer">Event Organizer</option>
           <option value="vendor">Vendor</option>
          </select>
          {role === "vendor" && (
          <input
            type="text"
            placeholder="Vendor Category (e.g. Catering, Decor, Photography)"
            value={vendorCategory}
            onChange={(e) => setVendorCategory(e.target.value)}
            required
          />
        )}
        <input
          type="text"
          placeholder="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit">Register</button>
      </form>
    </div>
  );
}

export default Register;

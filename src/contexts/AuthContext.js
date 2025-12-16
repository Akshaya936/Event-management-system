// src/contexts/AuthContext.js
import React, { useContext, useState, useEffect, createContext } from "react";
import { auth,db } from "../firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import { collection, getDocs, query, where } from "firebase/firestore";

export const AuthContext = createContext();
export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
      throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}

  
export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState(null);
  const signup = (email, password) => {
    return createUserWithEmailAndPassword(auth, email, password);
  };

  const login = (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
  };

  const logout = () => {
    return signOut(auth);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        console.log("Logged in user email:", user.email);
        setCurrentUser(user);
  
        const q = query(collection(db, "users"), where("email", "==", user.email));
        const snapshot = await getDocs(q);
        console.log("Snapshot size:", snapshot.size);
  
        if (!snapshot.empty) {
          const data = snapshot.docs[0].data();
          console.log("User data found:", data);
          setUserData(data);
        } else {
          console.error("User data not found in Firestore");
        }
      } else {
        setCurrentUser(null);
        setUserData(null);
      }
  
      setLoading(false);
    });
  
    return unsubscribe;
  }, []);
  

  const value = {
    currentUser,
    userData,
    signup,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

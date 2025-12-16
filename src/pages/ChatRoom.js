import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { db } from "../firebase";
import {
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  doc,
  getDoc,
  serverTimestamp,
} from "firebase/firestore";
import { useAuth } from "../contexts/AuthContext";
import jsPDF from "jspdf";

function ChatRoom() {
  const { chatId } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [participantsInfo, setParticipantsInfo] = useState({});
  const [summary, setSummary] = useState({ totalRequested: 0, totalPaid: 0 });
  const [error, setError] = useState(null);

  const messagesEndRef = useRef(null);

  const isOrganizerOrVendor = true; // Set role-based logic here if needed

  // Load chat messages in real-time
  useEffect(() => {
    if (!chatId) return setError("Invalid chat room.");

    const messagesRef = collection(db, "chats", chatId, "messages");
    const q = query(messagesRef, orderBy("createdAt", "asc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setMessages(msgs);
    });

    return () => unsubscribe();
  }, [chatId]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Load chat participants' names
  useEffect(() => {
    const fetchParticipants = async () => {
      try {
        const chatSnap = await getDoc(doc(db, "chats", chatId));
        if (!chatSnap.exists()) return setError("Chat not found.");

        const data = chatSnap.data();
        const ids = data?.participants || [];
        const userMap = {};

        await Promise.all(
          ids.map(async (uid) => {
            const userSnap = await getDoc(doc(db, "users", uid));
            if (userSnap.exists()) {
              userMap[uid] = userSnap.data().name || "Unknown";
            }
          })
        );

        setParticipantsInfo(userMap);
      } catch (err) {
        console.error(err);
        setError("Failed to load participant info.");
      }
    };

    if (chatId) fetchParticipants();
  }, [chatId]);

  // Compute transaction summary
  useEffect(() => {
    let totalRequested = 0;
    const paidMessageIds = new Set();

    messages.forEach((msg) => {
      if (msg.type === "paymentRequest") {
        totalRequested += parseFloat(msg.amount) || 0;
      } else if (msg.type === "paymentResponse" && msg.relatedTo) {
        paidMessageIds.add(msg.relatedTo);
      }
    });

    let totalPaid = 0;
    messages.forEach((msg) => {
      if (msg.type === "paymentRequest" && paidMessageIds.has(msg.id)) {
        totalPaid += parseFloat(msg.amount) || 0;
      }
    });

    setSummary({ totalRequested, totalPaid });
  }, [messages]);

  // Send message
  const handleSend = async () => {
    if (!newMessage.trim()) return;

    try {
      await addDoc(collection(db, "chats", chatId, "messages"), {
        text: newMessage,
        senderId: currentUser.uid,
        type: "text",
        createdAt: serverTimestamp(),
      });
      setNewMessage("");
    } catch (err) {
      console.error(err);
      setError("Failed to send message.");
    }
  };

  // Request payment
  const requestPayment = async (amount) => {
    if (isNaN(amount) || amount <= 0) return alert("Enter a valid amount.");

    try {
      await addDoc(collection(db, "chats", chatId, "messages"), {
        type: "paymentRequest",
        senderId: currentUser.uid,
        amount,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      console.error(err);
      setError("Failed to request payment.");
    }
  };

  // Confirm payment
  const handlePayment = async (messageId) => {
    try {
      await addDoc(collection(db, "chats", chatId, "messages"), {
        type: "paymentResponse",
        senderId: currentUser.uid,
        relatedTo: messageId,
        text: "Payment completed.",
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      console.error(err);
      setError("Failed to confirm payment.");
    }
  };

  // Export PDF of summary
  const exportBillPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Transaction Summary", 20, 20);
    doc.setFontSize(12);

    doc.text(`Total Requested: ₹${summary.totalRequested}`, 20, 40);
    doc.text(`Total Paid: ₹${summary.totalPaid}`, 20, 50);
    doc.text(`Outstanding: ₹${summary.totalRequested - summary.totalPaid}`, 20, 60);

    doc.save("transaction-summary.pdf");
  };

  return (
    <div style={{ padding: 20, maxWidth: 600, margin: "0 auto" }}>
      <button onClick={() => navigate(-1)} style={{ marginBottom: 10 }}>
        ← Back
      </button>

      {error && (
        <div style={{ color: "red", marginBottom: 10 }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* Summary Section */}
      <div style={{ padding: 10, backgroundColor: "#e9f5ff", borderRadius: 8, marginBottom: 10 }}>
        <h4 style={{ margin: 0 }}>💰 Transaction Summary</h4>
        <div>Total Requested: ₹{summary.totalRequested}</div>
        <div>Total Paid: ₹{summary.totalPaid}</div>
        <div>Outstanding: ₹{summary.totalRequested - summary.totalPaid}</div>
        <button
          onClick={exportBillPDF}
          style={{
            marginTop: 8,
            padding: "6px 12px",
            backgroundColor: "#007bff",
            color: "#fff",
            border: "none",
            borderRadius: 4,
            cursor: "pointer",
          }}
        >
          Export PDF
        </button>
      </div>

      {/* Chat Messages */}
      <div
        style={{
          border: "1px solid #ccc",
          borderRadius: 8,
          padding: 10,
          height: "60vh",
          overflowY: "auto",
          backgroundColor: "#f7f7f7",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {messages.map((msg) => {
          const isCurrentUser = msg.senderId === currentUser.uid;
          const alignStyle = { alignSelf: isCurrentUser ? "flex-end" : "flex-start" };
          const bubbleColor =
            msg.type === "paymentRequest"
              ? "#fff3cd"
              : isCurrentUser
              ? "#dcf8c6"
              : "#ffffff";

          const isPaid = msg.type === "paymentRequest" &&
            messages.some((m) => m.type === "paymentResponse" && m.relatedTo === msg.id);

          return (
            <div
              key={msg.id}
              style={{
                ...alignStyle,
                backgroundColor: bubbleColor,
                padding: "10px 14px",
                borderRadius: "10px",
                margin: "4px 0",
                maxWidth: "75%",
                boxShadow: "0 1px 1px rgba(0,0,0,0.1)",
              }}
            >
              <div style={{ fontSize: "0.75em", color: "#555" }}>
                {participantsInfo[msg.senderId] || "User"}
              </div>

              {msg.type === "paymentRequest" ? (
                <div style={{ border: "1px solid #f0ad4e", borderRadius: "8px", padding: "10px", backgroundColor: "#fffbe6", marginTop: "5px" }}>
                  <div style={{ fontWeight: "bold", marginBottom: 6 }}>🧾 Transaction Bill</div>
                  <div><strong>Amount:</strong> ₹{msg.amount}</div>
                  <div><strong>Requested by:</strong> {participantsInfo[msg.senderId]}</div>
                  <div style={{ marginTop: 6 }}>
                    <strong>Status:</strong>{" "}
                    <span style={{ color: isPaid ? "green" : "orange" }}>
                      {isPaid ? "Paid" : "Pending"}
                    </span>
                  </div>
                  {!isCurrentUser && !isPaid && (
                    <button
                      onClick={() => handlePayment(msg.id)}
                      style={{
                        marginTop: 10,
                        padding: "6px 12px",
                        backgroundColor: "#28a745",
                        color: "#fff",
                        border: "none",
                        borderRadius: 4,
                        cursor: "pointer",
                      }}
                    >
                      Pay Now
                    </button>
                  )}
                </div>
              ) : msg.type === "paymentResponse" ? (
                <div style={{ fontStyle: "italic", color: "#28a745", marginTop: 6 }}>
                  ✅ {participantsInfo[msg.senderId]} has completed the payment.
                </div>
              ) : (
                <div>{msg.text}</div>
              )}

              <div style={{ fontSize: "0.7em", textAlign: "right", marginTop: 4 }}>
                {msg.createdAt?.seconds &&
                  new Date(msg.createdAt.seconds * 1000).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div style={{ display: "flex", marginTop: 10, alignItems: "center" }}>
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type your message..."
          style={{
            flex: 1,
            padding: "10px",
            borderRadius: "6px",
            border: "1px solid #ccc",
            fontSize: "16px",
            outline: "none",
            height: "40px",
            marginRight: "8px"
          }}
        />
        <button
          onClick={handleSend}
          style={{
            width: "80px",
            marginLeft: 8,
            padding: "8px 0px",
            fontSize: "14px",
            borderRadius: "6px",
            border: "none",
            backgroundColor: "#4CAF50",
            color: "white",
            cursor: "pointer",
            height: "40px"
          }}
        >
          Send
        </button>
      </div>

      {/* Payment Request Button */}
      {isOrganizerOrVendor && (
        <div style={{ marginTop: 10 }}>
          <button
            onClick={() => {
              const input = prompt("Enter amount to request:");
              const amount = parseFloat(input);
              if (!isNaN(amount)) requestPayment(amount);
            }}
            style={{
              padding: "10px",
              fontSize: "14px",
              borderRadius: "6px",
              border: "1px solid #888",
              backgroundColor: "#ffc107",
              color: "#000",
              cursor: "pointer",
              width: "100%",
              marginTop: "8px",
            }}
          >
            Request Payment
          </button>
        </div>
      )}
    </div>
  );
}

export default ChatRoom;

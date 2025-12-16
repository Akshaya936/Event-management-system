// src/components/EventList.js
import React, { useState } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';

function EventList({ events = [], fetchEvents }) {
  const [editingEvent, setEditingEvent] = useState(null);
  const [formData, setFormData] = useState({});

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleUpdate = async (id) => {
    const updatedEvent = {
      ...formData,
      date: new Date(formData.date),
    };
    await updateDoc(doc(db, 'events', id), updatedEvent);
    setEditingEvent(null);
    fetchEvents();
  };

  return (
    <div>
      <h3>My Events</h3>
      {Array.isArray(events) && events.length === 0 ? (
        <p>No events found.</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {events.map((event) => (
            <li
              key={event.id}
              style={{
                border: '1px solid #ccc',
                padding: '10px',
                marginBottom: '10px',
                borderRadius: '6px',
                position: 'relative'
              }}
            >
              {editingEvent === event.id ? (
                <div>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Event Name"
                  />
                  <input
                    type="text"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    placeholder="Category"
                  />
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Description"
                  />
                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleInputChange}
                    placeholder="Location"
                  />
                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleInputChange}
                  />
                  <input
                    type="text"
                    name="time"
                    value={formData.time}
                    onChange={handleInputChange}
                    placeholder="Time"
                  />
                  <input
                    type="number"
                    name="budget"
                    value={formData.budget}
                    onChange={handleInputChange}
                    placeholder="Budget"
                  />
                  <input
                    type="number"
                    name="guests"
                    value={formData.guests}
                    onChange={handleInputChange}
                    placeholder="Number of Guests"
                  />
                  <button
                    onClick={() => handleUpdate(event.id)}
                    style={{
                      backgroundColor: "#2ecc71",
                      color: "white",
                      border: "none",
                      padding: "5px 10px",
                      borderRadius: "4px",
                      cursor: "pointer",
                      marginRight: "10px",
                    }}
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setEditingEvent(null)}
                    style={{
                      backgroundColor: "#95a5a6",
                      color: "white",
                      border: "none",
                      padding: "5px 10px",
                      borderRadius: "4px",
                      cursor: "pointer"
                    }}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <>
                  <h3>{event.name}</h3>
                  <p><strong>Category: </strong>{event.category}</p>
                  <p><strong>Description: </strong>{event.description}</p>
                  <p><strong>Location: </strong>{event.location}</p>
                  <p><strong>Date: </strong>{event.date instanceof Object && event.date.toDate
                    ? event.date.toDate().toLocaleDateString()
                    : event.date} 
                  </p>
                  <p><strong>Time: </strong>{event.time}</p>
                  <p><strong>Budget: ₹</strong>{event.budget}</p>
                  <p><strong>Guests: </strong>{event.guests}</p>
                  <p><strong>Status: </strong> {event.status}</p>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default EventList;

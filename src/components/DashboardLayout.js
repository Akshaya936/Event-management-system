import React from 'react';
import { Link } from 'react-router-dom';

function DashboardLayout({ title, children }) {
  return (
    <div style={{ padding: '10px' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
        <h1>{title}</h1>
        <nav>
          <Link to="/login">Logout</Link>
        </nav>
      </header>
      <main>{children}</main>
    </div>
  );
}

export default DashboardLayout;

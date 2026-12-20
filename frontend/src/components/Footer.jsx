import React from "react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="hh-footer">
      <div
        className="container"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div>
          <strong style={{ color: "#1e293b" }}>HomelyHub</strong> — Curated
          stays, date-safe bookings & AI-powered trip planning.
        </div>
        <div style={{ display: "flex", gap: 16 }}>
          <Link to="/">Explore Stays</Link>
          <Link to="/trip-genie">Trip Genie</Link>
          <Link to="/accommodation/new">List Property</Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

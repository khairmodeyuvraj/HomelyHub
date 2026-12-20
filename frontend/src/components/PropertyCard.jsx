import React from "react";
import { Link } from "react-router-dom";
import { Tag } from "antd";
import { MapPin, Users } from "lucide-react";
import { formatCityDisplay } from "../utils/cityCoordinates";

const PropertyCard = ({ property }) => {
  const coverImage =
    property?.images?.[0]?.url ||
    "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=900&q=80";

  const locationText = [
    property?.address?.area,
    formatCityDisplay(property?.address?.city),
    formatCityDisplay(property?.address?.state),
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <Link to={`/property/${property._id}`} className="hh-property-card">
      <div className="hh-property-thumb">
        <img src={coverImage} alt={property.propertyName} loading="lazy" />
        <Tag
          color="rgba(15, 23, 42, 0.78)"
          style={{
            position: "absolute",
            top: 12,
            left: 12,
            border: "none",
            borderRadius: 999,
            padding: "2px 10px",
            fontWeight: 600,
          }}
        >
          {property.propertyType || "Stay"}
        </Tag>
      </div>

      <div
        style={{
          padding: 16,
          display: "flex",
          flexDirection: "column",
          gap: 8,
          flex: 1,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 8,
          }}
        >
          <h3
            style={{
              margin: 0,
              fontSize: "1.02rem",
              fontWeight: 700,
              lineHeight: 1.3,
            }}
          >
            {property.propertyName}
          </h3>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            color: "#64748b",
            fontSize: "0.86rem",
          }}
        >
          <MapPin size={14} />
          <span
            style={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {locationText || "India"}
          </span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            color: "#475569",
            fontSize: "0.84rem",
          }}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
            <Users size={14} /> Up to {property.maximumGuest || 2} guests
          </span>
          <span>•</span>
          <span>{property.roomType || "Entire Home"}</span>
        </div>

        <div
          style={{
            marginTop: "auto",
            paddingTop: 10,
            borderTop: "1px solid #f1f5f9",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
          }}
        >
          <div>
            <span style={{ fontSize: "1.1rem", fontWeight: 800 }}>
              ₹{Number(property.price || 0).toLocaleString("en-IN")}
            </span>{" "}
            <span style={{ color: "#64748b", fontSize: "0.85rem" }}>
              / night
            </span>
          </div>
          <span
            style={{ color: "#ff385c", fontWeight: 600, fontSize: "0.86rem" }}
          >
            View details →
          </span>
        </div>
      </div>
    </Link>
  );
};

export default PropertyCard;

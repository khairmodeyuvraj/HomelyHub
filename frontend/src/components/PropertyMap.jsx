import React, { useMemo } from "react";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import L from "leaflet";
import {
  formatCityDisplay,
  getPropertyCoordinates,
} from "../utils/cityCoordinates";

const pinIcon = L.divIcon({
  className: "hh-map-pin",
  html: `<div style="width:28px;height:28px;border-radius:50% 50% 50% 0;background:#ff385c;border:3px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,0.35);transform:rotate(-45deg);"></div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 28],
  popupAnchor: [0, -28],
});

const PropertyMap = ({ property, height = 340 }) => {
  const position = useMemo(() => getPropertyCoordinates(property), [property]);

  const locationLabel = [
    property?.address?.area,
    formatCityDisplay(property?.address?.city),
    formatCityDisplay(property?.address?.state),
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div style={{ height, width: "100%", borderRadius: 14, overflow: "hidden" }}>
      <MapContainer
        key={`${position[0]}-${position[1]}`}
        center={position}
        zoom={12}
        scrollWheelZoom={false}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={position} icon={pinIcon}>
          <Popup>
            <strong>{property?.propertyName}</strong>
            <br />
            {locationLabel || "Property location"}
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
};

export default PropertyMap;

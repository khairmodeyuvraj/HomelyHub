const CITY_COORDINATES = {
  chennai: [13.0827, 80.2707],
  goa: [15.2993, 74.124],
  alleppey: [9.4981, 76.3388],
  jaipur: [26.9124, 75.7873],
  munnar: [10.0889, 77.0595],
  coorg: [12.3375, 75.8069],
  spiti: [32.2461, 78.0349],
  yercaud: [11.7753, 78.2093],
  chikmagalur: [13.3161, 75.772],
  pondicherry: [11.9416, 79.8083],
  bangalore: [12.9716, 77.5946],
  bengaluru: [12.9716, 77.5946],
  hampi: [15.335, 76.46],
  shimla: [31.1048, 77.1734],
  manali: [32.2432, 77.1892],
  ooty: [11.4102, 76.695],
  leh: [34.1526, 77.5771],
  wayanad: [11.6854, 76.132],
  kasol: [32.01, 77.315],
  kochi: [9.9312, 76.2673],
  kolkata: [22.5726, 88.3639],
  somnath: [20.888, 70.4012],
  kovalam: [8.4004, 76.9787],
  kodaikanal: [10.2381, 77.4892],
  kedarnath: [30.7346, 79.0669],
  bir: [32.0419, 76.723],
  pune: [18.5204, 73.8567],
  mumbai: [19.076, 72.8777],
  delhi: [28.6139, 77.209],
  newdelhi: [28.6139, 77.209],
  udaipur: [24.5854, 73.7125],
  rishikesh: [30.0869, 78.2676],
};

export const getPropertyCoordinates = (property) => {
  if (
    property?.coordinates &&
    typeof property.coordinates.lat === "number" &&
    typeof property.coordinates.lng === "number"
  ) {
    return [property.coordinates.lat, property.coordinates.lng];
  }

  const cityKey = (property?.address?.city || "")
    .toLowerCase()
    .replace(/\s+/g, "");
  if (CITY_COORDINATES[cityKey]) {
    return CITY_COORDINATES[cityKey];
  }

  const stateKey = (property?.address?.state || "")
    .toLowerCase()
    .replace(/\s+/g, "");
  if (CITY_COORDINATES[stateKey]) {
    return CITY_COORDINATES[stateKey];
  }

  return [20.5937, 78.9629];
};

export const formatCityDisplay = (value = "") => {
  if (!value) return "";
  return value.charAt(0).toUpperCase() + value.slice(1);
};

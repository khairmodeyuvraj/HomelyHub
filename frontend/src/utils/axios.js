import axios from "axios";

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export const getErrorMessage = (error, fallback = "Something went wrong") => {
  if (!error?.response) {
    return (
      "Unable to reach the HomelyHub backend server (network or CORS error). " +
      "Ensure the backend is running on port 8080."
    );
  }

  const data = error.response.data;
  if (typeof data === "object" && data !== null) {
    if (data.message) return data.message;
    if (data.error) return data.error;
  }

  if (error.response.status === 404) {
    return "Requested API endpoint was not found. Check your backend server URL or Vite proxy configuration.";
  }

  return error?.message || fallback;
};

export default axiosInstance;

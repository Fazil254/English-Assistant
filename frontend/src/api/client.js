import axios from "axios";

// In local dev, Vite's proxy forwards "/api" to the Django dev server (see
// vite.config.js), so the relative path works with no configuration.
//
// In production the frontend and backend are on two different domains
// (e.g. your-app.vercel.app and your-api.onrender.com), so there's no proxy —
// set VITE_API_BASE_URL to your backend's full URL, e.g.:
//   VITE_API_BASE_URL=https://your-api.onrender.com/api
const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  timeout: 65000, // AI calls can be slow, especially on a free-tier cold start
});

// Normalises errors so every page can just read err.message
client.interceptors.response.use(
  (res) => res,
  (err) => {
    const message =
      err.response?.data?.error ||
      (err.code === "ECONNABORTED"
        ? "The request took too long. Please try again."
        : "Unable to complete the request. Please try again.");
    return Promise.reject(new Error(message));
  }
);

export default client;

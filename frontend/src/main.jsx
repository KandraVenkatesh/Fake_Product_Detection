import React from "react";
import ReactDOM from "react-dom/client";
import "leaflet/dist/leaflet.css";
import { BrowserRouter } from "react-router-dom"; // 🔥 ADD THIS
import App from "./App";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <BrowserRouter>   {/* 🔥 VERY IMPORTANT */}
    <div className="bg-black min-h-screen">
      <App />
    </div>
  </BrowserRouter>
);
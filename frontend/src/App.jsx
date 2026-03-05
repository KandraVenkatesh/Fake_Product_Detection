import { Routes, Route, Link, Navigate, useLocation } from "react-router-dom";
import Admin from "./pages/Admin";
import Scanner from "./pages/Scanner";
import Login from "./pages/Login";

function App() {
  const isAdmin = localStorage.getItem("isAdmin");
  const location = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-slate-900 to-black text-white">

      {/* 🔥 NAVBAR */}
      <div className="w-full flex justify-between items-center px-8 py-4 bg-black/40 backdrop-blur-lg border-b border-slate-800 shadow-lg">

        {/* 🔹 LOGO */}
        <h1 className="text-xl font-bold text-sky-400 tracking-wide">
          🛡️ VerifyX
        </h1>

        {/* 🔹 NAV LINKS */}
        <div className="flex gap-8 items-center">

          <Link
            to="/"
            className={`transition font-semibold ${
              location.pathname === "/"
                ? "text-green-400"
                : "text-sky-400 hover:text-green-400"
            }`}
          >
            Scanner
          </Link>

          {isAdmin && (
            <Link
              to="/admin"
              className={`transition font-semibold ${
                location.pathname === "/admin"
                  ? "text-green-400"
                  : "text-sky-400 hover:text-green-400"
              }`}
            >
              Admin
            </Link>
          )}

          {/* 🔐 LOGIN / LOGOUT */}
          {!isAdmin ? (
            <Link
              to="/login"
              className="px-4 py-1 bg-sky-500 hover:bg-sky-600 rounded-lg text-sm font-bold transition"
            >
              Login
            </Link>
          ) : (
            <button
              onClick={() => {
                localStorage.removeItem("isAdmin");
                window.location.href = "/login";
              }}
              className="px-4 py-1 bg-red-500 hover:bg-red-600 rounded-lg text-sm font-bold transition"
            >
              Logout
            </button>
          )}
        </div>
      </div>

      {/* 🔥 PAGE CONTENT */}
      <div className="p-6">
        <Routes>
          <Route path="/" element={<Scanner />} />

          {/* 🔐 PROTECTED ROUTE */}
          <Route
            path="/admin"
            element={isAdmin ? <Admin /> : <Navigate to="/login" />}
          />

          <Route path="/login" element={<Login />} />
        </Routes>
      </div>
    </div>
  );
}

export default App;
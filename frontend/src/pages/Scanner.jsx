import { useState } from "react";
import axios from "axios";
import { Html5QrcodeScanner } from "html5-qrcode";

function Scanner() {
  const [result, setResult] = useState(null);
  const BACKEND_URL = "http://localhost:5001";

  const startScanner = () => {
    const scanner = new Html5QrcodeScanner("reader", {
      fps: 10,
      qrbox: 250,
    });

    scanner.render(
      (decodedText) => {
        console.log("✅ QR Scanned:", decodedText);

        // 📍 GET LOCATION
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            async (position) => {
              const lat = position.coords.latitude;
              const lng = position.coords.longitude;

              console.log("📍 Location:", lat, lng);

              try {
                const res = await axios.get(
                  `${BACKEND_URL}/verify/${decodedText}?lat=${lat}&lng=${lng}`
                );

                console.log("🔥 API Response:", res.data);
                setResult(res.data);
              } catch (err) {
                console.log("❌ API Error:", err);
                setResult({ status: "Fraud" });
              }
            },

            async (error) => {
              console.log("❌ Location denied:", error);

              // fallback (no location)
              const res = await axios.get(
                `${BACKEND_URL}/verify/${decodedText}`
              );
              setResult(res.data);
            }
          );
        }

        scanner.clear();
      },
      () => {}
    );
  };

  return (
    <div className="flex flex-col items-center justify-center mt-10">

      {/* TITLE */}
      <h1 className="text-4xl font-bold text-sky-400 mb-2">
        🔍 Product Verification
      </h1>

      <p className="text-gray-400 mb-6">
        Scan QR to check authenticity
      </p>

      {/* SCANNER CARD */}
      <div className="bg-white/10 backdrop-blur-xl p-6 rounded-xl shadow-lg w-[320px] border border-slate-700">
        <button
          onClick={startScanner}
          className="w-full py-2 bg-blue-500 hover:bg-blue-600 rounded-lg font-semibold transition"
        >
          Start Scan 📷
        </button>

        <div id="reader" className="mt-4"></div>
      </div>

      {/* RESULT */}
      {result && (
        <div className="bg-white/10 backdrop-blur-xl p-6 rounded-xl shadow-lg w-[320px] border border-slate-700 mt-6">

          <h2 className="text-xl font-bold mb-3">Verification Result</h2>

          {/* STATUS */}
          <div
            className={`p-2 rounded-lg font-bold text-center mb-3 ${
              result.status === "Authentic"
                ? "bg-green-500"
                : result.status === "Suspicious"
                ? "bg-yellow-500"
                : result.status === "Tampered ❌"
                ? "bg-purple-500"
                : "bg-red-500"
            }`}
          >
            {result.status}
          </div>

          {/* DETAILS */}
          {result.product && (
            <div className="text-sm text-left space-y-1">

              <p><b>Product:</b> {result.product.name}</p>
              <p><b>Manufacturer:</b> {result.product.manufacturer}</p>
              <p><b>ID:</b> {result.product.id}</p>
              <p><b>Scans:</b> {result.scanCount}</p>

              {/* ⚠️ Suspicious */}
              {result.status === "Suspicious" && (
                <p className="text-yellow-400 font-bold">
                  ⚠️ Multiple scans detected
                </p>
              )}

              {/* 📍 LOCATIONS */}
              {result.product.locations?.length > 0 && (
                <div className="mt-2">
                  <b>Scan Locations:</b>

                  {result.product.locations.map((loc, i) => (
                    <p key={i} className="text-xs text-gray-400">
                      📍 {loc.lat.toFixed(4)}, {loc.lng.toFixed(4)}
                    </p>
                  ))}
                </div>
              )}

              {/* IMAGE */}
              {result.product.image && (
                <img
                  src={result.product.image}
                  alt="Product"
                  className="w-full mt-3 rounded-lg"
                />
              )}
            </div>
          )}

          {/* FRAUD */}
          {result.status === "Fraud" && (
            <div className="text-red-400 font-bold mt-2 text-sm">
              🚨 Fake product detected
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Scanner;
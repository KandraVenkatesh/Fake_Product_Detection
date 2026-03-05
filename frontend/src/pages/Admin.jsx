import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function Admin() {
  const [name, setName] = useState("");
  const [manufacturer, setManufacturer] = useState("");
  const [image, setImage] = useState(null);
  const [qr, setQr] = useState(null);
  const [products, setProducts] = useState([]);

  const fileInputRef = useRef(null);
  const navigate = useNavigate();
  const BACKEND_URL = "http://localhost:5001";

  useEffect(() => {
    const isAdmin = localStorage.getItem("isAdmin");
    if (!isAdmin) navigate("/login");
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    const res = await axios.get(`${BACKEND_URL}/products`);
    setProducts(res.data);
  };

  const addProduct = async () => {
    const formData = new FormData();
    formData.append("name", name);
    formData.append("manufacturer", manufacturer);
    formData.append("image", image);

    const res = await axios.post(`${BACKEND_URL}/add-product`, formData);
    setQr(res.data.qrUrl);

    setName("");
    setManufacturer("");
    setImage(null);
    if (fileInputRef.current) fileInputRef.current.value = "";

    fetchProducts();
  };

  const deleteProduct = async (id) => {
    await axios.delete(`${BACKEND_URL}/product/${id}`);
    fetchProducts();
  };

  return (
    <div className="text-center mt-10">

      <h1 className="text-3xl font-bold text-sky-400 mb-6">
        🔐 Admin Dashboard
      </h1>

      {/* ADD PRODUCT */}
      <div className="bg-white/10 backdrop-blur-xl p-6 rounded-xl shadow-lg w-[320px] mx-auto border border-slate-700">

        <input
          className="w-full p-2 mb-2 rounded bg-slate-800"
          placeholder="Product Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          className="w-full p-2 mb-2 rounded bg-slate-800"
          placeholder="Manufacturer"
          value={manufacturer}
          onChange={(e) => setManufacturer(e.target.value)}
        />

        <input
          ref={fileInputRef}
          type="file"
          className="mb-2"
          onChange={(e) => setImage(e.target.files[0])}
        />

        <button
          onClick={addProduct}
          className="w-full py-2 bg-green-500 hover:bg-green-600 rounded-lg"
        >
          Generate QR 🚀
        </button>
      </div>

      {/* QR */}
      {qr && (
        <div className="mt-6">
          <img src={qr} className="w-40 mx-auto" />
        </div>
      )}

      {/* PRODUCTS GRID */}
      <div className="mt-12 max-w-6xl mx-auto grid sm:grid-cols-2 md:grid-cols-3 gap-6">

        {products.map((p) => (
          <div
            key={p.id}
            className="bg-white/10 backdrop-blur-xl p-5 rounded-xl shadow-lg border border-slate-700 hover:scale-105 transition"
          >
            <h3 className="font-bold text-lg">{p.name}</h3>
            <p className="text-gray-400">{p.manufacturer}</p>

            {p.image && (
              <img src={p.image} className="w-full mt-3 rounded-lg" />
            )}

            <button
              onClick={() => deleteProduct(p.id)}
              className="mt-3 w-full bg-red-500 hover:bg-red-600 py-2 rounded-lg"
            >
              Delete ❌
            </button>
          </div>
        ))}

      </div>
    </div>
  );
}

export default Admin;
const multer = require('multer');
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');
const QRCode = require('qrcode');
const fs = require('fs');
const path = require('path');

const app = express();

/* =======================
   🔹 MIDDLEWARE
======================= */
app.use(cors());
app.use(express.json());
app.use('/qrcodes', express.static('qrcodes'));
app.use('/uploads', express.static('uploads'));

/* =======================
   🔥 MONGODB CONNECTION
======================= */
const MONGO_URI = "mongodb+srv://hemanthkumarraju2006:Hk%402026%23SecureDB%21@cluster0.nzie0h1.mongodb.net/productDB?retryWrites=true&w=majority";

mongoose.connect(MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log("❌ MongoDB Error:", err));

/* =======================
   🔥 SCHEMA
======================= */
const productSchema = new mongoose.Schema({
  id: String,
  name: String,
  manufacturer: String,
  image: String,
  timestamp: String,
  scanCount: { type: Number, default: 0 },
  history: [String],

  // 🔗 BLOCKCHAIN
  previousHash: String,
  hash: String,

  // 📍 LOCATION TRACKING
  locations: [
    {
      lat: Number,
      lng: Number,
      time: String
    }
  ]
});

const Product = mongoose.model("Product", productSchema);

/* =======================
   🔐 HASH FUNCTION
======================= */
function generateHash(product) {
  const data =
    product.id +
    product.name +
    product.manufacturer +
    product.timestamp +
    product.previousHash;

  return crypto.createHash("sha256").update(data).digest("hex");
}

/* =======================
   🔥 MULTER
======================= */
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = 'uploads/';
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath);
    }
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage });

/* =======================
   ➕ ADD PRODUCT
======================= */
app.post('/add-product', upload.single('image'), async (req, res) => {
  try {
    const { name, manufacturer } = req.body;

    const lastProduct = await Product.findOne().sort({ _id: -1 });
    const previousHash = lastProduct ? lastProduct.hash : "GENESIS";

    const product = {
      id: uuidv4(),
      name,
      manufacturer,
      image: req.file
        ? `http://localhost:5001/uploads/${req.file.filename}`
        : null,
      timestamp: new Date().toISOString(),
      scanCount: 0,
      history: ["Manufactured 🏭", "Quality Checked ✅", "Shipped 🚚"],
      previousHash,
      locations: []
    };

    product.hash = generateHash(product);

    const newProduct = new Product(product);
    await newProduct.save();

    const qrDir = path.join(__dirname, 'qrcodes');
    if (!fs.existsSync(qrDir)) fs.mkdirSync(qrDir);

    const qrPath = path.join(qrDir, `${product.id}.png`);
    await QRCode.toFile(qrPath, product.id);

    res.json({
      product,
      qrUrl: `http://localhost:5001/qrcodes/${product.id}.png`
    });

  } catch (err) {
    res.status(500).json({ error: "Error adding product" });
  }
});

/* =======================
   🔍 VERIFY PRODUCT
======================= */
app.get('/verify/:id', async (req, res) => {
  try {
    const { lat, lng } = req.query;
    const product = await Product.findOne({ id: req.params.id });

    if (!product) {
      return res.json({ status: "Fraud" });
    }

    // 🔐 HASH CHECK
    const recalculatedHash = generateHash(product);
    if (recalculatedHash !== product.hash) {
      return res.json({ status: "Tampered ❌" });
    }

    // 📍 SAVE LOCATION
    if (lat && lng) {
      product.locations.push({
        lat: parseFloat(lat),
        lng: parseFloat(lng),
        time: new Date().toISOString()
      });
    }

    // 🔁 SCAN COUNT
    product.scanCount += 1;
    await product.save();

    let status = "Authentic";
    if (product.scanCount > 3) status = "Suspicious";

    res.json({
      status,
      product,
      scanCount: product.scanCount
    });

  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

/* =======================
   📦 PRODUCTS
======================= */
app.get('/products', async (req, res) => {
  const data = await Product.find();
  res.json(data);
});

/* =======================
   ❌ DELETE
======================= */
app.delete('/product/:id', async (req, res) => {
  await Product.deleteOne({ id: req.params.id });
  res.json({ message: "Deleted" });
});

/* =======================
   🚀 SERVER
======================= */
app.listen(5001, () => {
  console.log("🔥 Server running on http://localhost:5001");
});
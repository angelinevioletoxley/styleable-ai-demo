require("dotenv").config();

const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const multer = require("multer");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 5000;

const dataPath = path.join(__dirname, "data");
const outfitsPath = path.join(dataPath, "outfits.json");
const wardrobePath = path.join(dataPath, "wardrobe.json");
const uploadsPath = path.join(__dirname, "uploads");

fs.mkdirSync(dataPath, { recursive: true });
fs.mkdirSync(uploadsPath, { recursive: true });

if (!fs.existsSync(outfitsPath)) fs.writeFileSync(outfitsPath, "[]", "utf8");
if (!fs.existsSync(wardrobePath)) fs.writeFileSync(wardrobePath, "[]", "utf8");

app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:5175"]
}));

app.use(express.json());
app.use("/uploads", express.static(uploadsPath));

function readJson(filePath) {
  const raw = fs.readFileSync(filePath, "utf8");
  return JSON.parse(raw.replace(/^\uFEFF/, ""));
}

function writeJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
}

// IMAGE UPLOAD
const storage = multer.diskStorage({
  destination: (req, file, callback) => callback(null, uploadsPath),
  filename: (req, file, callback) => {
    const ext = path.extname(file.originalname).toLowerCase();
    callback(null, `${crypto.randomUUID()}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.mimetype)) {
      return callback(new Error("Only JPG, PNG, and WEBP images are allowed."));
    }
    callback(null, true);
  }
});

// ROOT AND HEALTH
app.get("/", (req, res) => {
  res.json({ message: "StyleAble AI Backend is running!" });
});

app.get("/api/health", (req, res) => {
  res.json({ status: "OK", project: "StyleAble AI", service: "Backend API" });
});

// OUTFITS
app.get("/api/outfits", (req, res) => {
  try {
    const items = readJson(outfitsPath);
    res.json({ count: items.length, items });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Unable to retrieve outfits." });
  }
});

app.get("/api/outfits/:outfit_id", (req, res) => {
  try {
    const items = readJson(outfitsPath);
    const item = items.find(entry => entry.id === req.params.outfit_id);
    if (!item) return res.status(404).json({ error: "Outfit not found." });
    res.json(item);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Unable to retrieve outfit." });
  }
});

// WARDROBE: LIST
app.get("/api/wardrobe", (req, res) => {
  try {
    const items = readJson(wardrobePath);
    res.json({ count: items.length, items });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Unable to retrieve wardrobe." });
  }
});

// WARDROBE: DETAIL
app.get("/api/wardrobe/:item_id", (req, res) => {
  try {
    const items = readJson(wardrobePath);
    const item = items.find(entry => entry.id === req.params.item_id);
    if (!item) return res.status(404).json({ error: "Wardrobe item not found." });
    res.json(item);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Unable to retrieve wardrobe item." });
  }
});

// WARDROBE: ADD
app.post("/api/wardrobe", upload.single("image"), (req, res) => {
  let savedFile = req.file?.path;
  try {
    const { name, category } = req.body;

    if (typeof name !== "string" || !name.trim() ||
        typeof category !== "string" || !category.trim() || !req.file) {
      if (savedFile && fs.existsSync(savedFile)) fs.unlinkSync(savedFile);
      return res.status(400).json({
        error: "Name, category, and image are required."
      });
    }

    const items = readJson(wardrobePath);
    const item = {
      id: crypto.randomUUID(),
      name: name.trim(),
      category: category.trim().toLowerCase(),
      image: `/uploads/${req.file.filename}`,
      createdAt: new Date().toISOString()
    };

    items.push(item);
    writeJson(wardrobePath, items);
    res.status(201).json({ message: "Wardrobe item added successfully.", item });
  } catch (error) {
    console.error(error);
    if (savedFile && fs.existsSync(savedFile)) fs.unlinkSync(savedFile);
    res.status(500).json({ error: "Unable to add wardrobe item." });
  }
});

// WARDROBE: DELETE
app.delete("/api/wardrobe/:item_id", (req, res) => {
  try {
    const items = readJson(wardrobePath);
    const index = items.findIndex(entry => entry.id === req.params.item_id);
    if (index === -1) {
      return res.status(404).json({ error: "Wardrobe item not found." });
    }

    const [deleted] = items.splice(index, 1);
    writeJson(wardrobePath, items);

    const imagePath = path.join(uploadsPath, path.basename(deleted.image));
    if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);

    res.json({ message: "Wardrobe item deleted successfully.", id: deleted.id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Unable to delete wardrobe item." });
  }
});

// UPLOAD ERROR HANDLING
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    const status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    return res.status(status).json({
      error: error.code === "LIMIT_FILE_SIZE"
        ? "Image must not exceed 2 MB."
        : error.message
    });
  }

  if (error) return res.status(400).json({ error: error.message });
  next();
});

app.listen(PORT, () => {
  console.log(`StyleAble AI Backend running at http://localhost:${PORT}`);
});

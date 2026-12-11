// Load the API's local .env file before importing routes/configuration.
// This keeps the project self-contained and does not require an extra package.
const fs = require("node:fs");
const path = require("node:path");
const envFile = path.join(__dirname, ".env");

const envFileExists = fs.existsSync(envFile);
if (envFileExists) {
  const envText = fs.readFileSync(envFile, "utf8").replace(/^\uFEFF/, "");
  for (const rawLine of envText.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;

    const assignment = line.startsWith("export ") ? line.slice(7).trim() : line;
    const separator = assignment.indexOf("=");
    if (separator <= 0) continue;

    const key = assignment.slice(0, separator).trim();
    let value = assignment.slice(separator + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    } else {
      value = value.replace(/\s+#.*$/, "").trim();
    }

    if (key && (!process.env[key] || !process.env[key].trim())) {
      process.env[key] = value;
    }
  }
}

console.log(`[config] .env file: ${envFileExists ? "FOUND" : "NOT FOUND"} (${envFile})`);
console.log(`[config] FIREBASE_WEB_API_KEY: ${process.env.FIREBASE_WEB_API_KEY && process.env.FIREBASE_WEB_API_KEY.trim() ? "LOADED" : "MISSING"}`);

const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const movieRoutes = require("./routes/movieRoutes");
const genreRoutes = require("./routes/genreRoutes");
const actorRoutes = require("./routes/actorRoutes");
const directorRoutes = require("./routes/directorRoutes");
const movieActorRoutes = require("./routes/movieActorRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const { db } = require("./configuration/firebaseConfig");

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(cors({
  origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(",") : true,
}));
app.use(express.json({ limit: "1mb" }));

app.get("/", (_req, res) => res.json({
  message: "Castillo Movies API is running",
  status: "Online",
}));

app.get("/health", async (_req, res) => {
  try {
    await db.listCollections();
    res.json({ status: "ok", database: "connected" });
  } catch (error) {
    res.status(503).json({ status: "error", database: "unavailable", message: error.message });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/movies", movieRoutes);
app.use("/api/genres", genreRoutes);
app.use("/api/actors", actorRoutes);
app.use("/api/directors", directorRoutes);
app.use("/api/movie-actors", movieActorRoutes);
app.use("/api/reviews", reviewRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Castillo Movies API running at http://localhost:${PORT}`);
});

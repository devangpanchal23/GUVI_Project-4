
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connection = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const cartRoutes = require("./routes/cartRoutes");
const orderRoutes = require("./routes/orderRoutes");

const app = express();
const PORT = process.env.PORT || 8000;

// Allow local and production frontend URLs.
const allowedOrigins = [
    "http://localhost:5173",
    "http://localhost:3000",
    "https://guvi-project-4-frontend.vercel.app",
    process.env.FRONTEND_URL
].filter(Boolean);

// Configure CORS before registering API routes.
app.use(cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    optionsSuccessStatus: 204
}));

app.use(express.json());

// Connect to MongoDB.
connection();

// Backend health check.
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "E-Commerce Backend is running successfully"
    });
});

// Register API routes.
app.use(authRoutes);
app.use(productRoutes);
app.use(cartRoutes);
app.use(orderRoutes);

// Handle invalid routes.
app.use((req, res) => {
    res.status(404).json({
        message: "Route not found"
    });
});

// Start local development server.
if (!process.env.VERCEL) {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

module.exports = app;

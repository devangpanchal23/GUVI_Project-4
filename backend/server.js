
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

// Allow local and deployed frontend applications.
const allowedOrigins = [
    "http://localhost:5173",
    "http://localhost:3000",
    process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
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

// Application API routes.
app.use(authRoutes);
app.use(productRoutes);
app.use(cartRoutes);
app.use(orderRoutes);

// Handle invalid API routes.
app.use((req, res) => {
    res.status(404).json({
        message: "Route not found"
    });
});

// Start the server during local development.
if (!process.env.VERCEL) {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

// Export Express application for Vercel.
module.exports = app;

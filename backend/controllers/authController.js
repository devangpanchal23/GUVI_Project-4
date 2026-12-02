const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User.js");

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Matches an email even if an older account stored different capital letters.
function emailLookup(email) {
    const escaped = email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return { $regex: `^${escaped}$`, $options: "i" };
}

const registerUser = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!username?.trim() || !email?.trim() || !password) {
            return res.status(400).json({
                message: "All fields (username, email, and password) are required.",
            });
        }

        const cleanEmail = email.trim().toLowerCase();
        const cleanUsername = username.trim();

        if (!isValidEmail(cleanEmail)) {
            return res.status(400).json({
                message: "Please enter a valid email address.",
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must be at least 6 characters.",
            });
        }

        const existingEmail = await User.findOne({ email: emailLookup(cleanEmail) });
        if (existingEmail) {
            return res.status(400).json({
                message: "Email already registered.",
            });
        }

        const existingUsername = await User.findOne({ username: cleanUsername });
        if (existingUsername) {
            return res.status(400).json({
                message: "Username already taken.",
            });
        }

        // Store a hash, never the original password.
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await User.create({
            username: cleanUsername,
            email: cleanEmail,
            password: hashedPassword,
        });

        res.status(201).json({
            message: "User registered successfully",
            user: {
                id: newUser._id,
                username: newUser.username,
                email: newUser.email,
            },
        });
    } catch (error) {
        if (error.code === 11000) {
            const field = Object.keys(error.keyPattern || {})[0] || "Field";
            return res.status(400).json({
                message: `${field.charAt(0).toUpperCase() + field.slice(1)} already exists.`,
            });
        }
        res.status(500).json({
            message: "Registration failed. Please try again.",
        });
    }
};

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email?.trim() || !password) {
            return res.status(400).json({
                message: "Email and password are required.",
            });
        }

        if (!process.env.JWT_Secret_Key) {
            return res.status(500).json({
                message: "Server authentication is not configured.",
            });
        }

        const user = await User.findOne({ email: emailLookup(email.trim().toLowerCase()) });
        const isMatch = user ? await bcrypt.compare(password, user.password) : false;

        // Same message for a missing user and a wrong password.
        if (!user || !isMatch) {
            return res.status(401).json({
                message: "Invalid email or password.",
            });
        }

        const token = jwt.sign({ id: user._id }, process.env.JWT_Secret_Key, {
            expiresIn: "7d",
        });

        res.status(200).json({
            message: "Login successful",
            token,
            user: {
                username: user.username,
                email: user.email,
            },
        });
    } catch (error) {
        res.status(500).json({
            message: "Login failed. Please try again.",
        });
    }
};

module.exports = { registerUser, loginUser };

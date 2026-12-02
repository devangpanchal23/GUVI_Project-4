const mongoose = require("mongoose");

const connection = async () => {
    if (!process.env.MONGOURL) {
        console.log("MongoDB connection string is missing. Set MONGOURL in backend/.env");
        return;
    }

    try {
        await mongoose.connect(process.env.MONGOURL);
        console.log("MongoDB connected successfully, E-Commerce Application Running...");
    } catch (error) {
        console.log("Error Found, connection failed...", error.message);
    }
};

module.exports = connection;

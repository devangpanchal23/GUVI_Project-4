const jwt = require("jsonwebtoken");

// Reads the Bearer token and attaches the logged-in user id to the request.
const authMiddleware = (req, res, next) => {
    try {
        if (!process.env.JWT_Secret_Key) {
            return res.status(500).send({
                message: "Server authentication is not configured.",
            });
        }

        const authHeader = req.header("Authorization");
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).send({
                message: "Access Denied!!",
            });
        }

        const token = authHeader.split(" ")[1];
        if (!token) {
            return res.status(401).send({
                message: "Access Denied!!",
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_Secret_Key);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).send({
            message: "Invalid Token",
        });
    }
};

module.exports = authMiddleware;

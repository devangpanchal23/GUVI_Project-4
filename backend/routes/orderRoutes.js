const express = require("express");
const authMiddleware = require("../middlewares/authMiddleware");
const {
    placeOrder,
    getMyOrders,
    getOrderById,
    cancelOrder,
} = require("../controllers/orderController");

const router = express.Router();

router.post("/orders", authMiddleware, placeOrder);
router.get("/orders", authMiddleware, getMyOrders);
router.get("/orders/:id", authMiddleware, getOrderById);
router.put("/orders/:id/cancel", authMiddleware, cancelOrder);

module.exports = router;

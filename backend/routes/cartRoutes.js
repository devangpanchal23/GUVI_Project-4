const express = require("express");
const authMiddleware = require("../middlewares/authMiddleware");
const {
    getCart,
    addToCart,
    updateCartItem,
    removeCartItem,
} = require("../controllers/cartController");

const router = express.Router();

router.get("/cart", authMiddleware, getCart);
router.post("/cart", authMiddleware, addToCart);
router.put("/cart/:productId", authMiddleware, updateCartItem);
router.delete("/cart/:productId", authMiddleware, removeCartItem);

module.exports = router;

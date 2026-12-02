const express = require("express");
const router = express.Router();
const {
    addProducts,
    getProductsById,
    getProducts,
    updateProducts,
    deleteProducts,
} = require("../controllers/productController");
const authMiddleware = require("../middlewares/authMiddleware");

router.post("/products", authMiddleware, addProducts);
router.get("/products", authMiddleware, getProducts);
router.get("/products/:id", authMiddleware, getProductsById);
router.put("/products/:id", authMiddleware, updateProducts);
router.delete("/products/:id", authMiddleware, deleteProducts);

module.exports = router;

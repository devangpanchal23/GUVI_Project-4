const mongoose = require("mongoose");
const Product = require("../models/productModel");

function isValidPrice(price) {
    return price !== undefined && price !== null && price !== "" && !isNaN(price) && Number(price) > 0;
}

// Create
const addProducts = async (req, res) => {
    try {
        const { name, description, price } = req.body;

        if (!name?.trim() || !description?.trim() || !isValidPrice(price)) {
            return res.status(400).send({
                message: "name, description, and a price greater than 0 are required.",
            });
        }

        const product = new Product({
            name: name.trim(),
            description: description.trim(),
            price: Number(price),
        });
        await product.save();

        res.status(201).send({
            message: "Product added successfully.",
            loggedInUser: req.user.id,
            product,
        });
    } catch (error) {
        res.status(500).send({
            message: error.message,
        });
    }
};

// Read all products
const getProducts = async (req, res) => {
    try {
        const products = await Product.find().sort({ _id: -1 });
        res.status(200).send({
            message: "All products fetched successfully",
            loggedInUser: req.user.id,
            products,
        });
    } catch (error) {
        res.status(500).send({
            message: error.message,
        });
    }
};

// Read one product
const getProductsById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).send({
                message: "Invalid product ID format",
            });
        }

        const product = await Product.findById(id);
        if (!product) {
            return res.status(404).send({
                message: "Product not found",
            });
        }

        res.status(200).send({
            message: "Product fetched successfully",
            loggedInUser: req.user?.id,
            product,
        });
    } catch (error) {
        res.status(500).send({
            message: error.message,
        });
    }
};

// Update only the fields this store actually uses.
const updateProducts = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, price } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).send({
                message: "Invalid product ID format",
            });
        }

        if (!req.body || Object.keys(req.body).length === 0) {
            return res.status(400).send({
                message: "Update data must be provided",
            });
        }

        const updates = {};
        if (name !== undefined) updates.name = String(name).trim();
        if (description !== undefined) updates.description = String(description).trim();
        if (price !== undefined) updates.price = Number(price);

        if (updates.name === "" || updates.description === "") {
            return res.status(400).send({
                message: "Name and description cannot be empty.",
            });
        }

        if (price !== undefined && !isValidPrice(price)) {
            return res.status(400).send({
                message: "Price must be a number greater than 0.",
            });
        }

        const product = await Product.findByIdAndUpdate(id, updates, {
            new: true,
            runValidators: true,
        });

        if (!product) {
            return res.status(404).send({
                message: "Product not found",
            });
        }

        res.status(200).send({
            message: "Product updated successfully",
            loggedInUser: req.user?.id,
            product,
        });
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).send({
                message: error.message,
            });
        }
        res.status(500).send({
            message: error.message,
        });
    }
};

// Delete
const deleteProducts = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).send({
                message: "Invalid product ID format",
            });
        }

        const product = await Product.findByIdAndDelete(id);
        if (!product) {
            return res.status(404).send({
                message: "Product not found",
            });
        }

        res.status(200).send({
            message: "Product deleted successfully",
            loggedInUser: req.user?.id,
            product,
        });
    } catch (error) {
        res.status(500).send({
            message: error.message,
        });
    }
};

module.exports = {
    getProducts,
    addProducts,
    getProductsById,
    updateProducts,
    deleteProducts,
};

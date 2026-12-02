const mongoose = require("mongoose");
const Cart = require("../models/cartModel");
const Product = require("../models/productModel");

const MAX_QUANTITY = 20;

// Quantity must be a whole number in the allowed range.
function readQuantity(value, { required = true } = {}) {
    if (value === undefined || value === null || value === "") {
        return required ? null : 1;
    }

    const quantity = Number(value);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
        return null;
    }
    return quantity;
}

async function getUserCart(userId) {
    let cart = await Cart.findOne({ user: userId });
    if (!cart) {
        cart = await Cart.create({ user: userId, items: [] });
    }
    return cart;
}

// Drop cart lines whose product was deleted, then return a simple JSON shape.
async function buildCartResponse(cart) {
    await cart.populate("items.product");

    const availableItems = cart.items.filter((item) => item.product);
    if (availableItems.length !== cart.items.length) {
        cart.items = availableItems;
        await cart.save();
    }

    const items = cart.items.map((item) => ({
        product: {
            _id: item.product._id,
            name: item.product.name,
            description: item.product.description,
            price: item.product.price,
        },
        quantity: item.quantity,
        lineTotal: item.product.price * item.quantity,
    }));

    const totalAmount = items.reduce((sum, item) => sum + item.lineTotal, 0);
    return { items, totalAmount };
}

const getCart = async (req, res) => {
    try {
        const cart = await getUserCart(req.user.id);
        const formattedCart = await buildCartResponse(cart);
        res.status(200).json({
            message: "Cart fetched successfully",
            ...formattedCart,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const addToCart = async (req, res) => {
    try {
        const { productId } = req.body;
        const quantity = readQuantity(req.body.quantity, { required: false });

        if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({ message: "A valid product is required." });
        }

        if (!quantity) {
            return res.status(400).json({
                message: `Quantity must be a whole number between 1 and ${MAX_QUANTITY}.`,
            });
        }

        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ message: "Product not found." });
        }

        const cart = await getUserCart(req.user.id);
        const existingItem = cart.items.find(
            (item) => item.product.toString() === productId
        );

        // Adding the same product again increases its quantity instead of creating a duplicate line.
        if (existingItem) {
            const nextQuantity = existingItem.quantity + quantity;
            if (nextQuantity > MAX_QUANTITY) {
                return res.status(400).json({
                    message: `You can add at most ${MAX_QUANTITY} of the same product.`,
                });
            }
            existingItem.quantity = nextQuantity;
        } else {
            cart.items.push({ product: productId, quantity });
        }

        await cart.save();
        const formattedCart = await buildCartResponse(cart);
        res.status(200).json({
            message: "Product added to cart",
            ...formattedCart,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateCartItem = async (req, res) => {
    try {
        const { productId } = req.params;
        const quantity = readQuantity(req.body.quantity);

        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({ message: "Invalid product ID format." });
        }

        if (!quantity) {
            return res.status(400).json({
                message: `Quantity must be a whole number between 1 and ${MAX_QUANTITY}.`,
            });
        }

        const cart = await getUserCart(req.user.id);
        const cartItem = cart.items.find(
            (item) => item.product.toString() === productId
        );

        if (!cartItem) {
            return res.status(404).json({ message: "Product is not in your cart." });
        }

        cartItem.quantity = quantity;
        await cart.save();
        const formattedCart = await buildCartResponse(cart);
        res.status(200).json({
            message: "Cart updated successfully",
            ...formattedCart,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const removeCartItem = async (req, res) => {
    try {
        const { productId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({ message: "Invalid product ID format." });
        }

        const cart = await getUserCart(req.user.id);
        const previousLength = cart.items.length;
        cart.items = cart.items.filter(
            (item) => item.product.toString() !== productId
        );

        if (cart.items.length === previousLength) {
            return res.status(404).json({ message: "Product is not in your cart." });
        }

        await cart.save();
        const formattedCart = await buildCartResponse(cart);
        res.status(200).json({
            message: "Product removed from cart",
            ...formattedCart,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getCart,
    addToCart,
    updateCartItem,
    removeCartItem,
};

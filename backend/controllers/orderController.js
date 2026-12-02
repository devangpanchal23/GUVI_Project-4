const mongoose = require("mongoose");
const Cart = require("../models/cartModel");
const Order = require("../models/orderModel");

function readShippingDetails(body) {
    const fullName = body.fullName?.trim();
    const address = body.address?.trim();
    const city = body.city?.trim();
    const phone = body.phone?.trim();

    if (!fullName || !address || !city || !phone) {
        return { error: "Full name, address, city, and phone are required." };
    }

    if (!/^[0-9]{10}$/.test(phone)) {
        return { error: "Phone number must be 10 digits." };
    }

    return {
        shipping: { fullName, address, city, phone },
    };
}

const placeOrder = async (req, res) => {
    try {
        const { error, shipping } = readShippingDetails(req.body);
        if (error) {
            return res.status(400).json({ message: error });
        }

        const cart = await Cart.findOne({ user: req.user.id }).populate("items.product");
        if (!cart || cart.items.length === 0) {
            return res.status(400).json({ message: "Your cart is empty." });
        }

        const hasMissingProduct = cart.items.some((item) => !item.product);
        if (hasMissingProduct) {
            cart.items = cart.items.filter((item) => item.product);
            await cart.save();
            return res.status(400).json({
                message: "Some products are no longer available. Please review your cart.",
            });
        }

        const items = cart.items.map((item) => ({
            product: item.product._id,
            name: item.product.name,
            price: item.product.price,
            quantity: item.quantity,
        }));

        const totalAmount = items.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
        );

        const order = await Order.create({
            user: req.user.id,
            items,
            totalAmount,
            shipping,
            status: "Placed",
        });

        // Checkout empties the cart so the same items are not ordered twice.
        cart.items = [];
        await cart.save();

        res.status(201).json({
            message: "Order placed successfully",
            order,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });
        res.status(200).json({
            message: "Orders fetched successfully",
            orders,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getOrderById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid order ID format." });
        }

        // Users can only read their own orders.
        const order = await Order.findOne({ _id: id, user: req.user.id });
        if (!order) {
            return res.status(404).json({ message: "Order not found." });
        }

        res.status(200).json({
            message: "Order fetched successfully",
            order,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const cancelOrder = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid order ID format." });
        }

        const order = await Order.findOne({ _id: id, user: req.user.id });
        if (!order) {
            return res.status(404).json({ message: "Order not found." });
        }

        if (order.status === "Cancelled") {
            return res.status(400).json({ message: "This order is already cancelled." });
        }

        order.status = "Cancelled";
        await order.save();

        res.status(200).json({
            message: "Order cancelled successfully",
            order,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    placeOrder,
    getMyOrders,
    getOrderById,
    cancelOrder,
};

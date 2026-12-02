const mongoose = require("mongoose");

// Item name and price are copied at checkout so later product edits
// do not change an order that was already placed.
const orderItemSchema = new mongoose.Schema(
    {
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true,
        },
        name: {
            type: String,
            required: true,
        },
        price: {
            type: Number,
            required: true,
            min: 0,
        },
        quantity: {
            type: Number,
            required: true,
            min: 1,
        },
    },
    { _id: false }
);

const orderSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
            required: true,
        },
        items: {
            type: [orderItemSchema],
            required: true,
        },
        totalAmount: {
            type: Number,
            required: true,
            min: 0,
        },
        shipping: {
            fullName: { type: String, required: true, trim: true },
            address: { type: String, required: true, trim: true },
            city: { type: String, required: true, trim: true },
            phone: { type: String, required: true, trim: true },
        },
        status: {
            type: String,
            enum: ["Placed", "Cancelled"],
            default: "Placed",
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);

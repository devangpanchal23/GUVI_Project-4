import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";

function formatPrice(amount) {
    return `₹${Number(amount).toLocaleString("en-IN")}`;
}

function Cart() {
    const navigate = useNavigate();
    const { items, totalAmount, loading, error: cartError, updateQuantity, removeFromCart, placeOrder } = useCart();
    const [shipping, setShipping] = useState({
        fullName: "",
        address: "",
        city: "",
        phone: "",
    });
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleShippingChange = (event) => {
        const { name, value } = event.target;
        setShipping((current) => ({ ...current, [name]: value }));
        if (error) setError("");
    };

    const handleQuantityChange = async (productId, quantity) => {
        setError("");
        try {
            await updateQuantity(productId, Number(quantity));
        } catch (err) {
            setError(err.response?.data?.message || "Could not update quantity.");
        }
    };

    const handleRemove = async (productId) => {
        setError("");
        try {
            await removeFromCart(productId);
        } catch (err) {
            setError(err.response?.data?.message || "Could not remove the product.");
        }
    };

    const handleCheckout = async (event) => {
        event.preventDefault();
        setError("");
        setSuccess("");

        if (!shipping.fullName.trim() || !shipping.address.trim() || !shipping.city.trim()) {
            setError("Full name, address, and city are required.");
            return;
        }

        if (!/^[0-9]{10}$/.test(shipping.phone.trim())) {
            setError("Phone number must be 10 digits.");
            return;
        }

        setSubmitting(true);
        try {
            const response = await placeOrder({
                fullName: shipping.fullName.trim(),
                address: shipping.address.trim(),
                city: shipping.city.trim(),
                phone: shipping.phone.trim(),
            });
            setSuccess(response.message || "Order placed successfully");
            setTimeout(() => navigate("/orders"), 800);
        } catch (err) {
            setError(err.response?.data?.message || "Could not place the order.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 px-4 py-10">
            <div className="mx-auto max-w-5xl">
                <h1 className="text-3xl font-bold text-slate-900">Your Cart</h1>
                <p className="mt-1 text-slate-500">Review items, then place your order.</p>

                {cartError && !error && (
                    <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        {cartError}
                    </div>
                )}
                {error && (
                    <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        {error}
                    </div>
                )}
                {success && (
                    <div className="mt-6 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                        {success} Redirecting to your orders...
                    </div>
                )}

                {loading && items.length === 0 ? (
                    <p className="mt-8 text-slate-500">Loading cart...</p>
                ) : items.length === 0 ? (
                    <div className="mx-auto mt-10 max-w-md rounded-2xl border bg-white p-10 text-center shadow-sm">
                        <h2 className="text-xl font-semibold text-slate-800">Your cart is empty</h2>
                        <p className="mt-2 text-slate-500">Add a product from the catalog to get started.</p>
                        <Link
                            to="/products"
                            className="mt-6 inline-block rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white hover:bg-indigo-700"
                        >
                            Browse Products
                        </Link>
                    </div>
                ) : (
                    <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
                        <div className="space-y-4">
                            {items.map((item) => (
                                <article
                                    key={item.product._id}
                                    className="rounded-2xl border bg-white p-5 shadow-sm"
                                >
                                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                        <div>
                                            <h2 className="text-lg font-semibold text-slate-900">{item.product.name}</h2>
                                            <p className="mt-1 text-sm text-slate-500">{item.product.description}</p>
                                            <p className="mt-3 font-semibold text-indigo-600">
                                                {formatPrice(item.product.price)}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <label className="text-sm text-slate-600" htmlFor={`qty-${item.product._id}`}>
                                                Qty
                                            </label>
                                            <select
                                                id={`qty-${item.product._id}`}
                                                value={item.quantity}
                                                onChange={(event) =>
                                                    handleQuantityChange(item.product._id, event.target.value)
                                                }
                                                className="rounded-lg border border-slate-300 px-3 py-2"
                                            >
                                                {Array.from({ length: 20 }, (_, index) => index + 1).map((value) => (
                                                    <option key={value} value={value}>
                                                        {value}
                                                    </option>
                                                ))}
                                            </select>
                                            <button
                                                type="button"
                                                onClick={() => handleRemove(item.product._id)}
                                                className="rounded-lg bg-red-500 px-3 py-2 text-sm font-medium text-white hover:bg-red-600"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                    <p className="mt-4 text-sm text-slate-600">
                                        Line total: <span className="font-semibold">{formatPrice(item.lineTotal)}</span>
                                    </p>
                                </article>
                            ))}
                        </div>

                        <form onSubmit={handleCheckout} className="h-fit rounded-2xl border bg-white p-6 shadow-sm">
                            <h2 className="text-xl font-semibold text-slate-900">Checkout</h2>
                            <p className="mt-1 text-sm text-slate-500">Delivery details for this order.</p>

                            <div className="mt-5 space-y-4">
                                <input
                                    name="fullName"
                                    value={shipping.fullName}
                                    onChange={handleShippingChange}
                                    placeholder="Full name"
                                    required
                                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                                <textarea
                                    name="address"
                                    value={shipping.address}
                                    onChange={handleShippingChange}
                                    placeholder="Address"
                                    required
                                    rows={3}
                                    className="w-full resize-none rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                                <input
                                    name="city"
                                    value={shipping.city}
                                    onChange={handleShippingChange}
                                    placeholder="City"
                                    required
                                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                                <input
                                    name="phone"
                                    value={shipping.phone}
                                    onChange={handleShippingChange}
                                    placeholder="10-digit phone"
                                    required
                                    inputMode="numeric"
                                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>

                            <div className="mt-6 flex items-center justify-between border-t pt-4">
                                <span className="text-slate-600">Total</span>
                                <span className="text-xl font-bold text-slate-900">{formatPrice(totalAmount)}</span>
                            </div>

                            <button
                                type="submit"
                                disabled={submitting}
                                className="mt-5 w-full rounded-lg bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {submitting ? "Placing Order..." : "Place Order"}
                            </button>
                        </form>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Cart;

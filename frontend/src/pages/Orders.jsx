import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function formatPrice(amount) {
    return `₹${Number(amount).toLocaleString("en-IN")}`;
}

function formatDate(value) {
    return new Date(value).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
    });
}

function Orders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [cancellingId, setCancellingId] = useState("");

    const loadOrders = async () => {
        const response = await api.get("/orders");
        setOrders(response.data.orders || []);
    };

    useEffect(() => {
        let isMounted = true;

        Promise.resolve()
            .then(loadOrders)
            .catch((err) => {
                if (isMounted) {
                    setError(err.response?.data?.message || "Could not load orders.");
                }
            })
            .finally(() => {
                if (isMounted) setLoading(false);
            });

        return () => {
            isMounted = false;
        };
    }, []);

    const handleCancel = async (orderId) => {
        const confirmed = window.confirm("Cancel this order?");
        if (!confirmed) return;

        setError("");
        setSuccess("");
        setCancellingId(orderId);
        try {
            const response = await api.put(`/orders/${orderId}/cancel`);
            setOrders((current) =>
                current.map((order) => (order._id === orderId ? response.data.order : order))
            );
            setSuccess(response.data.message || "Order cancelled successfully");
        } catch (err) {
            setError(err.response?.data?.message || "Could not cancel the order.");
        } finally {
            setCancellingId("");
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 px-4 py-10">
            <div className="mx-auto max-w-4xl">
                <h1 className="text-3xl font-bold text-slate-900">My Orders</h1>
                <p className="mt-1 text-slate-500">Orders you have placed in this store.</p>

                {error && (
                    <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        {error}
                    </div>
                )}
                {success && (
                    <div className="mt-6 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                        {success}
                    </div>
                )}

                {loading ? (
                    <p className="mt-8 text-slate-500">Loading orders...</p>
                ) : orders.length === 0 ? (
                    <div className="mx-auto mt-10 max-w-md rounded-2xl border bg-white p-10 text-center shadow-sm">
                        <h2 className="text-xl font-semibold text-slate-800">No orders yet</h2>
                        <p className="mt-2 text-slate-500">When you check out, the order will appear here.</p>
                        <Link
                            to="/products"
                            className="mt-6 inline-block rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white hover:bg-indigo-700"
                        >
                            Browse Products
                        </Link>
                    </div>
                ) : (
                    <div className="mt-8 space-y-5">
                        {orders.map((order) => (
                            <article key={order._id} className="rounded-2xl border bg-white p-6 shadow-sm">
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                    <div>
                                        <p className="text-sm text-slate-500">Order {order._id.slice(-6).toUpperCase()}</p>
                                        <p className="mt-1 text-sm text-slate-500">{formatDate(order.createdAt)}</p>
                                    </div>
                                    <span
                                        className={`w-fit rounded-full px-3 py-1 text-sm font-medium ${
                                            order.status === "Cancelled"
                                                ? "bg-red-50 text-red-700"
                                                : "bg-emerald-50 text-emerald-700"
                                        }`}
                                    >
                                        {order.status}
                                    </span>
                                </div>

                                <ul className="mt-4 space-y-2">
                                    {order.items.map((item) => (
                                        <li key={`${order._id}-${item.product}`} className="flex justify-between text-sm text-slate-700">
                                            <span>
                                                {item.name} × {item.quantity}
                                            </span>
                                            <span>{formatPrice(item.price * item.quantity)}</span>
                                        </li>
                                    ))}
                                </ul>

                                <div className="mt-4 border-t pt-4 text-sm text-slate-600">
                                    <p>
                                        {order.shipping.fullName}, {order.shipping.address}, {order.shipping.city}
                                    </p>
                                    <p className="mt-1">Phone: {order.shipping.phone}</p>
                                    <p className="mt-3 text-base font-semibold text-slate-900">
                                        Total {formatPrice(order.totalAmount)}
                                    </p>
                                </div>

                                {order.status === "Placed" && (
                                    <button
                                        type="button"
                                        onClick={() => handleCancel(order._id)}
                                        disabled={cancellingId === order._id}
                                        className="mt-4 rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-60"
                                    >
                                        {cancellingId === order._id ? "Cancelling..." : "Cancel Order"}
                                    </button>
                                )}
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Orders;

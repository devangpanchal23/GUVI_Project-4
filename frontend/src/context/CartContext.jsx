/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);

export function CartProvider({ children }) {
    const { token } = useAuth();
    const [items, setItems] = useState([]);
    const [totalAmount, setTotalAmount] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const applyCart = (data) => {
        setItems(data.items || []);
        setTotalAmount(data.totalAmount || 0);
    };

    const loadCart = async () => {
        if (!token) {
            setItems([]);
            setTotalAmount(0);
            return;
        }

        setLoading(true);
        setError("");
        try {
            const response = await api.get("/cart");
            applyCart(response.data);
        } catch (err) {
            setItems([]);
            setTotalAmount(0);
            setError(err.response?.data?.message || "Could not load cart.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // Defer state updates until after the effect callback has returned.
        void Promise.resolve().then(loadCart);
        // Reload whenever the logged-in user changes.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token]);

    const addToCart = async (productId, quantity = 1) => {
        const response = await api.post("/cart", { productId, quantity });
        applyCart(response.data);
        return response.data;
    };

    const updateQuantity = async (productId, quantity) => {
        const response = await api.put(`/cart/${productId}`, { quantity });
        applyCart(response.data);
        return response.data;
    };

    const removeFromCart = async (productId) => {
        const response = await api.delete(`/cart/${productId}`);
        applyCart(response.data);
        return response.data;
    };

    const placeOrder = async (shipping) => {
        const response = await api.post("/orders", shipping);
        setItems([]);
        setTotalAmount(0);
        return response.data;
    };

    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

    return (
        <CartContext.Provider
            value={{
                items,
                totalAmount,
                itemCount,
                loading,
                error,
                addToCart,
                updateQuantity,
                removeFromCart,
                placeOrder,
                loadCart,
            }}
        >
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error("useCart must be used within a CartProvider");
    }
    return context;
}

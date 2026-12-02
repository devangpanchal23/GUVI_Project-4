import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

function formatPrice(amount) {
    return `₹${Number(amount).toLocaleString("en-IN")}`;
}

function ProductCard({ product, onDelete }) {
    const { addToCart } = useCart();
    const [adding, setAdding] = useState(false);
    const [notice, setNotice] = useState("");
    const [noticeType, setNoticeType] = useState("success");

    const handleAddToCart = async () => {
        setAdding(true);
        setNotice("");
        try {
            await addToCart(product._id, 1);
            setNoticeType("success");
            setNotice("Added to cart");
        } catch (error) {
            setNoticeType("error");
            setNotice(error.response?.data?.message || "Could not add this product.");
        } finally {
            setAdding(false);
        }
    };

    return (
        <article className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="mb-4 h-2 w-16 rounded-full bg-indigo-500"></div>
            <h2 className="text-lg font-semibold text-slate-900">{product.name}</h2>
            <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">{product.description}</p>
            <p className="mt-4 text-xl font-bold text-indigo-600">{formatPrice(product.price)}</p>

            {notice && (
                <p className={`mt-3 text-sm ${noticeType === "error" ? "text-red-600" : "text-emerald-600"}`}>
                    {notice}
                </p>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
                <button
                    type="button"
                    onClick={handleAddToCart}
                    disabled={adding}
                    className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                    {adding ? "Adding..." : "Add to Cart"}
                </button>
                <Link
                    to={`/edit-product/${product._id}`}
                    className="rounded-lg bg-amber-500 px-3 py-2 text-sm font-medium text-white hover:bg-amber-600"
                >
                    Edit
                </Link>
                <button
                    type="button"
                    onClick={() => onDelete(product._id)}
                    className="rounded-lg bg-red-500 px-3 py-2 text-sm font-medium text-white hover:bg-red-600"
                >
                    Delete
                </button>
            </div>
        </article>
    );
}

export default ProductCard;

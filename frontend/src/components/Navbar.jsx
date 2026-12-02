import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { appMode } from "../services/api";

function Navbar() {
    const { isAuthenticated, user, logout } = useAuth();
    const { itemCount } = useCart();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        setMenuOpen(false);
        navigate("/");
    };

    const closeMenu = () => setMenuOpen(false);

    const links = isAuthenticated ? (
        <>
            <Link to="/products" onClick={closeMenu} className="text-slate-700 hover:text-indigo-600">
                Products
            </Link>
            <Link to="/cart" onClick={closeMenu} className="text-slate-700 hover:text-indigo-600">
                Cart{itemCount > 0 ? ` (${itemCount})` : ""}
            </Link>
            <Link to="/orders" onClick={closeMenu} className="text-slate-700 hover:text-indigo-600">
                Orders
            </Link>
            <button
                type="button"
                onClick={handleLogout}
                className="text-left font-medium text-slate-700 hover:text-indigo-600"
            >
                Logout
            </button>
        </>
    ) : (
        <>
            <Link to="/login" onClick={closeMenu} className="text-slate-700 hover:text-indigo-600">
                Login
            </Link>
            <Link
                to="/register"
                onClick={closeMenu}
                className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700"
            >
                Register
            </Link>
        </>
    );

    return (
        <nav className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
                <Link to="/" className="text-2xl font-bold text-indigo-600" onClick={closeMenu}>
                    E-Commerce
                </Link>

                {appMode === "demo" && (
                    <span className="ml-auto mr-3 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 md:ml-3 md:mr-0">
                        <span className="sm:hidden">Demo</span>
                        <span className="hidden sm:inline">Demo mode · browser storage</span>
                    </span>
                )}

                <button
                    type="button"
                    className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 md:hidden"
                    onClick={() => setMenuOpen((open) => !open)}
                    aria-expanded={menuOpen}
                    aria-label="Toggle navigation"
                >
                    Menu
                </button>

                <div className="hidden items-center gap-6 md:flex">
                    <Link to="/" className="text-slate-700 hover:text-indigo-600">
                        Home
                    </Link>
                    {links}
                    {isAuthenticated && user?.username && (
                        <span className="text-sm text-slate-500">Hi, {user.username}</span>
                    )}
                </div>
            </div>

            {menuOpen && (
                <div className="flex flex-col gap-4 border-t border-slate-100 px-4 py-4 md:hidden">
                    <Link to="/" onClick={closeMenu} className="text-slate-700 hover:text-indigo-600">
                        Home
                    </Link>
                    {links}
                    {isAuthenticated && user?.username && (
                        <span className="text-sm text-slate-500">Hi, {user.username}</span>
                    )}
                </div>
            )}
        </nav>
    );
}

export default Navbar;

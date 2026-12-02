import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Home() {
    const { isAuthenticated } = useAuth();

    return (
        <div className="min-h-screen bg-slate-50">
            <section className="mx-auto flex max-w-5xl flex-col items-center px-4 py-20 text-center">
                <p className="rounded-full bg-indigo-50 px-4 py-1 text-sm font-medium text-indigo-700">
                    MERN shopping store
                </p>
                <h1 className="mt-5 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
                    E-Commerce Store
                </h1>
                <p className="mt-4 max-w-2xl text-lg text-slate-600">
                    Browse products, keep a cart, and place orders from one account.
                </p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                    {isAuthenticated ? (
                        <Link
                            to="/products"
                            className="rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700"
                        >
                            View Products
                        </Link>
                    ) : (
                        <>
                            <Link
                                to="/register"
                                className="rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700"
                            >
                                Create Account
                            </Link>
                            <Link
                                to="/login"
                                className="rounded-lg border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-700 hover:bg-slate-100"
                            >
                                Login
                            </Link>
                        </>
                    )}
                </div>
            </section>

            <section className="mx-auto grid max-w-5xl gap-4 px-4 pb-16 sm:grid-cols-3">
                {[
                    ["1. Register", "Create an account with your username, email, and password."],
                    ["2. Shop", "Add products to the catalog, then save the ones you want in your cart."],
                    ["3. Order", "Check out with a delivery address and review or cancel the order later."],
                ].map(([title, text]) => (
                    <article key={title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <h2 className="font-semibold text-slate-900">{title}</h2>
                        <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
                    </article>
                ))}
            </section>
        </div>
    );
}

export default Home;

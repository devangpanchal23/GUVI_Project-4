// Demo data is intentionally stored in this browser only. It is not a secure
// account system and must never be used for real credentials or real orders.
const KEYS = {
    products: "guvi-project-04:demo:products:v1",
    users: "guvi-project-04:demo:users:v1",
    session: "guvi-project-04:demo:session:v1",
    cartPrefix: "guvi-project-04:demo:cart:v1:",
    ordersPrefix: "guvi-project-04:demo:orders:v1:",
};

const sampleProducts = [
    { _id: "demo-product-headphones", name: "Wireless Headphones", description: "Comfortable wireless headphones for everyday listening.", price: 2499 },
    { _id: "demo-product-watch", name: "Smart Watch", description: "A lightweight watch with useful everyday features.", price: 3999 },
    { _id: "demo-product-backpack", name: "Everyday Backpack", description: "A durable backpack with room for your daily essentials.", price: 1599 },
    { _id: "demo-product-speaker", name: "Bluetooth Speaker", description: "A compact speaker for music at home or on the go.", price: 1999 },
];

function readArray(key, fallback = []) {
    try {
        const raw = localStorage.getItem(key);
        if (raw === null) return fallback;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
        localStorage.setItem(key, JSON.stringify(fallback));
        return fallback;
    } catch {
        // Recover from malformed JSON or storage access problems gracefully.
        try { localStorage.setItem(key, JSON.stringify(fallback)); } catch { /* storage may be disabled */ }
        return fallback;
    }
}

function write(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch {
        throw createError("Browser storage is unavailable or full. Please free some storage and try again.", 507);
    }
}

function createError(message, status = 400) {
    const error = new Error(message);
    error.response = { status, data: { message } };
    return error;
}

function id() {
    return globalThis.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

function getProducts() {
    try {
        const raw = localStorage.getItem(KEYS.products);
        if (raw === null) {
            write(KEYS.products, sampleProducts);
            return [...sampleProducts];
        }
    } catch {
        return [...sampleProducts];
    }
    return readArray(KEYS.products, sampleProducts);
}

function getSession() {
    try {
        const session = JSON.parse(localStorage.getItem(KEYS.session) || "null");
        return session?.token && session?.userId ? session : null;
    } catch {
        localStorage.removeItem(KEYS.session);
        return null;
    }
}

function currentUser() {
    const session = getSession();
    return session ? readArray(KEYS.users).find((user) => user.id === session.userId) : null;
}

async function hashPassword(password, salt) {
    // Only a salted PBKDF2 verifier is persisted. The plaintext password is never stored.
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: encoder.encode(salt), iterations: 100000, hash: "SHA-256" }, key, 256);
    return Array.from(new Uint8Array(bits), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function requireUser() {
    const user = currentUser();
    if (!user) throw createError("Access denied. Please log in to continue.", 401);
    return user;
}

function cartKey(userId) { return `${KEYS.cartPrefix}${userId}`; }
function ordersKey(userId) { return `${KEYS.ordersPrefix}${userId}`; }

function getCart(userId) {
    const products = getProducts();
    const cart = readArray(cartKey(userId));
    const items = cart.map(({ productId, quantity }) => {
        const product = products.find((entry) => entry._id === productId);
        return product ? { product, quantity, lineTotal: product.price * quantity } : null;
    }).filter(Boolean);
    return { items, totalAmount: items.reduce((total, item) => total + item.lineTotal, 0) };
}

function response(data) { return { data }; }

async function request(method, url, body = {}) {
    const path = url.split("?")[0].replace(/\/$/, "") || "/";
    const parts = path.split("/").filter(Boolean);

    if (method === "POST" && path === "/register") {
        const username = body.username?.trim();
        const email = body.email?.trim().toLowerCase();
        if (!username || !email || !body.password) throw createError("All fields are required.");
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw createError("Please enter a valid email address.");
        if (body.password.length < 6) throw createError("Password must be at least 6 characters.");
        const users = readArray(KEYS.users);
        if (users.some((user) => user.email.toLowerCase() === email)) throw createError("Email already registered.");
        if (users.some((user) => user.username.toLowerCase() === username.toLowerCase())) throw createError("Username already taken.");
        const salt = id();
        const user = { id: id(), username, email, passwordSalt: salt, passwordHash: await hashPassword(body.password, salt) };
        write(KEYS.users, [...users, user]);
        return response({ message: "Demo account created. Please log in.", user: { id: user.id, username, email } });
    }

    if (method === "POST" && path === "/login") {
        if (!body.email?.trim() || !body.password) throw createError("Email and password are required.");
        const email = body.email.trim().toLowerCase();
        const user = readArray(KEYS.users).find((entry) => entry.email.toLowerCase() === email);
        if (!user || await hashPassword(body.password, user.passwordSalt) !== user.passwordHash) {
            throw createError("Invalid email or password.", 401);
        }
        const token = `demo-session-${id()}`;
        const safeUser = { id: user.id, username: user.username, email: user.email };
        write(KEYS.session, { token, userId: user.id, user: safeUser });
        return response({ message: "Demo login successful", token, user: safeUser });
    }

    if (method === "POST" && path === "/logout") {
        localStorage.removeItem(KEYS.session);
        return response({ message: "Logged out" });
    }

    const user = requireUser();
    if (parts[0] === "products") {
        const products = getProducts();
        if (parts.length === 1 && method === "GET") return response({ message: "All products fetched successfully", loggedInUser: user.id, products });
        if (parts.length === 1 && method === "POST") {
            const { name, description, price } = body;
            if (!name?.trim() || !description?.trim() || !Number.isFinite(Number(price)) || Number(price) <= 0) throw createError("name, description, and a price greater than 0 are required.");
            const product = { _id: id(), name: name.trim(), description: description.trim(), price: Number(price) };
            write(KEYS.products, [product, ...products]);
            return response({ message: "Product added successfully.", loggedInUser: user.id, product });
        }
        const product = products.find((entry) => entry._id === parts[1]);
        if (!product) throw createError("Product not found", 404);
        if (method === "GET") return response({ message: "Product fetched successfully", loggedInUser: user.id, product });
        if (method === "PUT") {
            const updated = { ...product, ...body, name: body.name?.trim() ?? product.name, description: body.description?.trim() ?? product.description, price: body.price === undefined ? product.price : Number(body.price) };
            if (!updated.name || !updated.description || !Number.isFinite(updated.price) || updated.price <= 0) throw createError("Name, description, and a price greater than 0 are required.");
            write(KEYS.products, products.map((entry) => entry._id === product._id ? updated : entry));
            return response({ message: "Product updated successfully", loggedInUser: user.id, product: updated });
        }
        if (method === "DELETE") {
            write(KEYS.products, products.filter((entry) => entry._id !== product._id));
            return response({ message: "Product deleted successfully", loggedInUser: user.id, product });
        }
    }

    if (parts[0] === "cart") {
        let cart = readArray(cartKey(user.id));
        if (method === "GET") return response({ message: "Cart fetched successfully", ...getCart(user.id) });
        const productId = parts[1] || body.productId;
        if (method === "POST") {
            if (!getProducts().some((product) => product._id === productId)) throw createError("Product not found.", 404);
            const quantity = Number(body.quantity ?? 1);
            if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) throw createError("Quantity must be between 1 and 20.");
            const existing = cart.find((entry) => entry.productId === productId);
            if (existing) existing.quantity = Math.min(20, existing.quantity + quantity);
            else cart.push({ productId, quantity });
        } else if (method === "PUT") {
            const quantity = Number(body.quantity);
            if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) throw createError("Quantity must be between 1 and 20.");
            const item = cart.find((entry) => entry.productId === productId);
            if (!item) throw createError("Product is not in your cart.", 404);
            item.quantity = quantity;
        } else if (method === "DELETE") {
            const remaining = cart.filter((entry) => entry.productId !== productId);
            if (remaining.length === cart.length) throw createError("Product is not in your cart.", 404);
            cart = remaining;
        }
        write(cartKey(user.id), cart);
        return response({ message: method === "DELETE" ? "Product removed from cart" : "Cart updated successfully", ...getCart(user.id) });
    }

    if (parts[0] === "orders") {
        const orders = readArray(ordersKey(user.id));
        if (method === "GET" && parts.length === 1) return response({ message: "Orders fetched successfully", orders });
        if (method === "POST" && parts.length === 1) {
            const { fullName, address, city, phone } = body;
            if (![fullName, address, city, phone].every((value) => value?.trim())) throw createError("Full name, address, city, and phone are required.");
            if (!/^[0-9]{10}$/.test(phone.trim())) throw createError("Phone number must be 10 digits.");
            const cart = getCart(user.id);
            if (!cart.items.length) throw createError("Your cart is empty.");
            const order = { _id: id(), user: user.id, items: cart.items.map(({ product, quantity }) => ({ product: product._id, name: product.name, price: product.price, quantity })), totalAmount: cart.totalAmount, shipping: { fullName: fullName.trim(), address: address.trim(), city: city.trim(), phone: phone.trim() }, status: "Placed", createdAt: new Date().toISOString() };
            write(ordersKey(user.id), [order, ...orders]);
            write(cartKey(user.id), []);
            return response({ message: "Order placed successfully", order });
        }
        const order = orders.find((entry) => entry._id === parts[1]);
        if (!order) throw createError("Order not found.", 404);
        if (method === "GET") return response({ message: "Order fetched successfully", order });
        if (method === "PUT" && parts[2] === "cancel") {
            if (order.status === "Cancelled") throw createError("This order is already cancelled.");
            const updated = { ...order, status: "Cancelled" };
            write(ordersKey(user.id), orders.map((entry) => entry._id === order._id ? updated : entry));
            return response({ message: "Order cancelled successfully", order: updated });
        }
    }
    throw createError("Route not found", 404);
}

const demoApi = {
    get: (url) => request("GET", url),
    post: (url, body) => request("POST", url, body),
    put: (url, body) => request("PUT", url, body),
    delete: (url) => request("DELETE", url),
};

export default demoApi;

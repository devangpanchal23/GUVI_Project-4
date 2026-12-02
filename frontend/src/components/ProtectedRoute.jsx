import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Sends guests to the login page before they can open a private screen.
const ProtectedRoute = ({ children }) => {
    const { isAuthenticated } = useAuth();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }
    return children;
};

export default ProtectedRoute;
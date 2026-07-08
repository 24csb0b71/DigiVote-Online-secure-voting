// src/components/ProtectedRoute.jsx
import { Navigate } from "react-router-dom";
import { getStudentId, getIsAdmin } from "./utils/auth";

function ProtectedRoute({ children, adminOnly }) {
    const studentId = getStudentId();
    const isAdmin = getIsAdmin();

    if (!studentId) {
        return <Navigate to="/" replace />;  // redirect to login
    }

    if (adminOnly && !isAdmin) {
        return <Navigate to="/dashboard" replace />; // redirect to dashboard if not admin
    }

    return children;
}

export default ProtectedRoute;
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  // Wait until authentication state is restored
  if (loading) {
    return <div>Loading...</div>;
  }

  // If user is not logged in, go to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

// Redirects to /login when there is no logged-in user.
export default function ProtectedRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

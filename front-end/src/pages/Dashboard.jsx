import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Dashboard() {
  const { role } = useAuth();

  if (role === "farmer") {
    return <Navigate to="/farmer-dashboard" replace />;
  }

  if (role === "labourer") {
    return <Navigate to="/labourer-dashboard" replace />;
  }

  return <h2>Invalid user role</h2>;
}

export default Dashboard;
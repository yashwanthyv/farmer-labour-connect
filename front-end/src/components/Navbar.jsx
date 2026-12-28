import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const navigate = useNavigate();

  const {
  username,
  role,
  isAuthenticated,
  loading,
  logout,
} = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="navbar">
      <h2 className="logo">Farmer–Labour Connect</h2>

      <nav>
        <Link to="/">Home</Link>
        <Link to="/#workers">Find Workers</Link>
        <Link to="/#jobs">Find Jobs</Link>
        <Link to="/#equipment">Equipment</Link>

        {isAuthenticated && <Link to="/dashboard">Dashboard</Link>}
      </nav>

     <div className="nav-auth">

  {loading ? (
    <span>Loading...</span>
  ) : isAuthenticated ? (
    <>
      <div className="nav-user-info">

        <span className="nav-username">
          Welcome, {username}
        </span>

        <span className="nav-role">
          {role === "farmer" ? "Farmer" : "Labourer"}
        </span>

      </div>

      <button
        className="logout-btn"
        onClick={handleLogout}
      >
        Logout
      </button>
    </>
  ) : (
    <Link to="/login" className="login-btn">
      Login
    </Link>
  )}

</div>
    </header>
  );
}

export default Navbar;

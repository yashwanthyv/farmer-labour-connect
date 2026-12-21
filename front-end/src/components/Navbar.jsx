import { Link } from "react-router-dom";

function Navbar() {
  return (
    <header className="navbar">
      <h2 className="logo">Farmer–Labour Connect</h2>

      <nav>
        <Link to="/">Home</Link>
        <Link to="/#workers">Find Workers</Link>
        <Link to="/#jobs">Find Jobs</Link>
        <Link to="/#equipment">Equipment</Link>
      </nav>

      <Link to="/login" className="login-btn">
        Login
      </Link>
    </header>
  );
}

export default Navbar;
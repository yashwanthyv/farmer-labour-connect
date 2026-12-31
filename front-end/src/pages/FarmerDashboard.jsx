import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/Dashboard.css";

function FarmerDashboard() {
  const { user } = useAuth();

  return (
    <section className="dashboard-container">

      <h1>Farmer Dashboard</h1>

      <p>Welcome, {user?.username}</p>
      <p>Location: {user?.location}</p>

      <div className="dashboard-grid">

        <Link to="/post-job" className="dashboard-card-link">
          <div className="dashboard-card">
            <h3>Post a Job</h3>
            <p>Create agricultural job opportunities.</p>
          </div>
        </Link>

        <Link to="/my-jobs" className="dashboard-card-link">
          <div className="dashboard-card">
            <h3>My Jobs</h3>
            <p>Manage your posted jobs.</p>
          </div>
        </Link>

        <div className="dashboard-card">
          <h3>Received Applications</h3>
          <p>Accept or reject worker applications.</p>
        </div>

        <div className="dashboard-card">
          <h3>Find Workers</h3>
          <p>Find suitable agricultural workers.</p>
        </div>

        <Link to="/find-jobs" className="dashboard-card-link">
          <div className="dashboard-card">
            <h3>Find Jobs</h3>
            <p>Explore available agricultural jobs.</p>
          </div>
        </Link>

        <div className="dashboard-card">
          <h3>My Applications</h3>
          <p>Track your submitted applications.</p>
        </div>

        <div className="dashboard-card">
          <h3>My Profile</h3>
          <p>View and manage your profile.</p>
        </div>

      </div>

    </section>
  );
}

export default FarmerDashboard;
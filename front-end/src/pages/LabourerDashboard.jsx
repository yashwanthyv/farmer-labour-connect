import { useAuth } from "../context/AuthContext";
import "../styles/Dashboard.css";

function LabourerDashboard() {
  const { user } = useAuth();

  return (
    <section className="dashboard-container">

      <h1>Labourer Dashboard</h1>

      <p>Welcome, {user?.username}</p>
      <p>Location: {user?.location}</p>

      <div className="dashboard-grid">

        <div className="dashboard-card">
          <h3>Find Jobs</h3>
          <p>Explore available agricultural jobs.</p>
        </div>

        <div className="dashboard-card">
          <h3>My Applications</h3>
          <p>View your submitted job applications.</p>
        </div>

        <div className="dashboard-card">
          <h3>Application Status</h3>
          <p>Track your application status.</p>
        </div>

        <div className="dashboard-card">
          <h3>My Profile</h3>
          <p>View and manage your profile.</p>
        </div>

      </div>

    </section>
  );
}

export default LabourerDashboard;
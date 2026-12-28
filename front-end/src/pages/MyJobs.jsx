import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getMyJobs, deleteJob } from "../services/jobService";
import "../styles/MyJobs.css";

function MyJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getMyJobs();
      setJobs(data);

    } catch (err) {
      setError("Unable to fetch jobs. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (jobId) => {
    const confirmed = window.confirm(
      "Delete this job? Its applications will also be deleted."
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");
    setDeletingId(jobId);

    try {
      await deleteJob(jobId);

      setJobs((prev) =>
        prev.filter((job) => job.id !== jobId)
      );

      setSuccess("Job deleted successfully!");

    } catch (err) {
      setError("Unable to delete job. Please try again.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="my-jobs-page">

      <div className="my-jobs-header">
        <div>
          <h1>My Jobs</h1>
          <p>View and manage your posted jobs.</p>
        </div>

        <Link to="/post-job" className="new-job-btn">
          + Post New Job
        </Link>
      </div>

      {error && (
        <div className="job-error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="job-success" role="status">
          {success}
        </div>
      )}

      {loading ? (
        <p>Loading your jobs...</p>
      ) : jobs.length === 0 ? (
        <div className="empty-jobs">
          <h3>No jobs posted yet</h3>
          <p>Create your first agricultural job.</p>

          <Link to="/post-job" className="new-job-btn">
            Post a Job
          </Link>
        </div>
      ) : (
        <div className="my-jobs-grid">

          {jobs.map((job) => (
            <div className="my-job-card" key={job.id}>

              <div className="my-job-card-header">
                <h2>{job.title}</h2>

                <span className="job-status">
                  {job.is_active ? "Active" : "Inactive"}
                </span>
              </div>

              <p className="job-description">
                {job.description}
              </p>

              <div className="job-details">
                <p>
                  <strong>Location:</strong> {job.location}
                </p>

                <p>
                  <strong>Workers Required:</strong>{" "}
                  {job.workers_required}
                </p>

                <p>
                  <strong>Daily Wage:</strong> ₹{job.daily_wage}
                </p>

                <p>
                  <strong>Job Date:</strong> {job.job_date}
                </p>
              </div>

              <div className="my-job-actions">

                <Link
                  to={`/edit-job/${job.id}`}
                  className="edit-job-btn"
                >
                  Edit Job
                </Link>

                <button
                  className="delete-job-btn"
                  onClick={() => handleDelete(job.id)}
                  disabled={deletingId !== null}
                >
                  {deletingId === job.id
                    ? "Deleting..."
                    : "Delete Job"}
                </button>

              </div>

            </div>
          ))}

        </div>
      )}

      <Link
        to="/farmer-dashboard"
        className="back-dashboard-btn"
      >
        Back to Dashboard
      </Link>

    </section>
  );
}

export default MyJobs;
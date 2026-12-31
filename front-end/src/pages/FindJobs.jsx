import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getJobs, applyJob } from "../services/jobService";
import "../styles/FindJobs.css";

function FindJobs() {
  const { user } = useAuth();

  const [jobs, setJobs] = useState([]);

  const [filters, setFilters] = useState({
    title: "",
    location: "",
    min_wage: "",
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [applyingId, setApplyingId] = useState(null);
  const [appliedJobs, setAppliedJobs] = useState([]);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async (searchFilters = {}) => {
    setLoading(true);
    setError("");

    try {
      const data = await getJobs(searchFilters);
      setJobs(data);
    } catch (err) {
      setError("Unable to fetch jobs. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFilters((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setSuccess("");

    const searchFilters = {};

    if (filters.title.trim()) {
      searchFilters.title = filters.title.trim();
    }

    if (filters.location.trim()) {
      searchFilters.location = filters.location.trim();
    }

    if (filters.min_wage !== "") {
      searchFilters.min_wage = filters.min_wage;
    }

    fetchJobs(searchFilters);
  };

  const handleReset = () => {
    setFilters({
      title: "",
      location: "",
      min_wage: "",
    });

    setSuccess("");
    fetchJobs();
  };

  const handleApply = async (jobId) => {
    const confirmed = window.confirm(
      "Do you want to apply for this job?"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");
    setApplyingId(jobId);

    try {
      await applyJob(jobId);

      setAppliedJobs((prev) => [...prev, jobId]);

      setSuccess("Job application submitted successfully!");
    } catch (err) {
      const data = err.response?.data;

      setError(
        data?.error ||
        data?.detail ||
        data?.message ||
        "Unable to apply for this job."
      );
    } finally {
      setApplyingId(null);
    }
  };

  return (
    <section className="find-jobs-page">

      <div className="find-jobs-header">
        <h1>Find Agricultural Jobs</h1>
        <p>Explore and apply for available jobs.</p>
      </div>

      <form
        className="job-filter-form"
        onSubmit={handleSearch}
      >

        <div className="filter-group">
          <label htmlFor="title">Job Title</label>

          <input
            id="title"
            name="title"
            placeholder="Search job title"
            value={filters.title}
            onChange={handleChange}
          />
        </div>

        <div className="filter-group">
          <label htmlFor="location">Location</label>

          <input
            id="location"
            name="location"
            placeholder="Enter location"
            value={filters.location}
            onChange={handleChange}
          />
        </div>

        <div className="filter-group">
          <label htmlFor="min_wage">
            Minimum Daily Wage (₹)
          </label>

          <input
            id="min_wage"
            type="number"
            name="min_wage"
            min="0"
            step="0.01"
            placeholder="Minimum wage"
            value={filters.min_wage}
            onChange={handleChange}
          />
        </div>

        <div className="filter-actions">

          <button
            type="submit"
            className="search-jobs-btn"
            disabled={loading}
          >
            Search
          </button>

          <button
            type="button"
            className="reset-filters-btn"
            onClick={handleReset}
            disabled={loading}
          >
            Reset
          </button>

        </div>

      </form>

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
        <p>Loading available jobs...</p>
      ) : jobs.length === 0 ? (
        <div className="empty-jobs">
          <h3>No jobs found</h3>
          <p>Try changing your search filters.</p>
        </div>
      ) : (
        <>
          <p className="job-result-count">
            {jobs.length} job(s) found
          </p>

          <div className="available-jobs-grid">

            {jobs.map((job) => {
              const isOwnJob =
                Number(job.farmer) === Number(user?.id);

              const isApplied =
                appliedJobs.includes(job.id);

              return (
                <div
                  className="available-job-card"
                  key={job.id}
                >

                  <h2>{job.title}</h2>

                  <p className="job-description">
                    {job.description}
                  </p>

                  <div className="job-details">

                    <p>
                      <strong>Location:</strong>{" "}
                      {job.location}
                    </p>

                    <p>
                      <strong>Workers Required:</strong>{" "}
                      {job.workers_required}
                    </p>

                    <p>
                      <strong>Daily Wage:</strong>{" "}
                      ₹{job.daily_wage}
                    </p>

                    <p>
                      <strong>Job Date:</strong>{" "}
                      {job.job_date}
                    </p>

                  </div>

                  <button
                    className="apply-job-btn"
                    disabled={
                      isOwnJob ||
                      isApplied ||
                      applyingId !== null
                    }
                    onClick={() => handleApply(job.id)}
                  >
                    {isOwnJob
                      ? "Your Job"
                      : isApplied
                      ? "Applied"
                      : applyingId === job.id
                      ? "Applying..."
                      : "Apply Now"}
                  </button>

                </div>
              );
            })}

          </div>
        </>
      )}

      <Link
        to="/dashboard"
        className="back-dashboard-btn"
      >
        Back to Dashboard
      </Link>

    </section>
  );
}

export default FindJobs;
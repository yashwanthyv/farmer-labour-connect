import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { createJob } from "../services/jobService";
import "../styles/Job.css";

function PostJob() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const today = new Date().toISOString().split("T")[0];

  const initialData = {
    title: "",
    description: "",
    location: user?.location || "",
    workers_required: "",
    daily_wage: "",
    job_date: "",
  };

  const [formData, setFormData] = useState(initialData);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const jobData = {
        ...formData,
        title: formData.title.trim(),
        description: formData.description.trim(),
        location: formData.location.trim(),
        workers_required: Number(formData.workers_required),
        daily_wage: formData.daily_wage,
      };

      await createJob(jobData);

      setSuccess("Job posted successfully!");
      setFormData(initialData);

    } catch (err) {
      const data = err.response?.data;

      if (data && typeof data === "object") {
        setError(
          Object.entries(data)
            .map(([field, message]) =>
              `${field}: ${
                Array.isArray(message)
                  ? message.join(", ")
                  : message
              }`
            )
            .join(" | ")
        );
      } else {
        setError("Unable to post job. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="job-page">
      <div className="job-form-card">

        <h1>Post a Job</h1>

        <p className="job-subtitle">
          Create agricultural job opportunities.
        </p>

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

        <form onSubmit={handleSubmit}>

          <div className="job-form-group">
            <label htmlFor="title">Job Title</label>

            <input
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Enter job title"
              required
            />
          </div>

          <div className="job-form-group">
            <label htmlFor="description">
              Job Description
            </label>

            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe the agricultural work"
              rows="4"
              required
            />
          </div>

          <div className="job-form-group">
            <label htmlFor="location">Location</label>

            <input
              id="location"
              name="location"
              value={formData.location}
              onChange={handleChange}
              required
            />
          </div>

          <div className="job-form-row">

            <div className="job-form-group">
              <label htmlFor="workers_required">
                Workers Required
              </label>

              <input
                id="workers_required"
                type="number"
                name="workers_required"
                min="1"
                step="1"
                value={formData.workers_required}
                onChange={handleChange}
                required
              />
            </div>

            <div className="job-form-group">
              <label htmlFor="daily_wage">
                Daily Wage (₹)
              </label>

              <input
                id="daily_wage"
                type="number"
                name="daily_wage"
                min="0.01"
                step="0.01"
                value={formData.daily_wage}
                onChange={handleChange}
                required
              />
            </div>

          </div>

          <div className="job-form-group">
            <label htmlFor="job_date">Job Date</label>

            <input
              id="job_date"
              type="date"
              name="job_date"
              min={today}
              value={formData.job_date}
              onChange={handleChange}
              required
            />
          </div>

          <div className="job-form-actions">

            <button
              type="button"
              className="job-cancel-btn"
              onClick={() => navigate("/farmer-dashboard")}
              disabled={loading}
            >
              Back
            </button>

            <button
              type="submit"
              className="job-submit-btn"
              disabled={loading}
            >
              {loading ? "Posting..." : "Post Job"}
            </button>

          </div>

        </form>
      </div>
    </section>
  );
}

export default PostJob;
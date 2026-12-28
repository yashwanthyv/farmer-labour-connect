import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getMyJobs, updateJob } from "../services/jobService";
import "../styles/Job.css";

function EditJob() {
  const { jobId } = useParams();
  const navigate = useNavigate();

  const today = new Date().toISOString().split("T")[0];

  const [formData, setFormData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let cancelled = false;

    const fetchJob = async () => {
      setLoading(true);
      setError("");
      setFormData(null);

      try {
        const jobs = await getMyJobs();

        const job = jobs.find(
          (job) => job.id === Number(jobId)
        );

        if (cancelled) return;

        if (!job) {
          setError("Job not found or access denied.");
          return;
        }

        setFormData({
          title: job.title,
          description: job.description,
          location: job.location,
          workers_required: job.workers_required,
          daily_wage: job.daily_wage,
          job_date: job.job_date,
        });

      } catch (err) {
        if (!cancelled) {
          setError("Unable to retrieve job details.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchJob();

    return () => {
      cancelled = true;
    };
  }, [jobId]);

  const handleChange = (e) => {
    setSuccess("");

    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setSaving(true);

    try {
      const jobData = {
        ...formData,
        title: formData.title.trim(),
        description: formData.description.trim(),
        location: formData.location.trim(),
        workers_required: Number(formData.workers_required),
        daily_wage: formData.daily_wage,
      };

      await updateJob(jobId, jobData);

      setSuccess("Job updated successfully!");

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
        setError("Unable to update job. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="job-page">
      <div className="job-form-card">

        <h1>Edit Job</h1>

        <p className="job-subtitle">
          Update your agricultural job details.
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

        {loading ? (
          <p>Loading job details...</p>
        ) : !formData ? (
          <button
            className="job-cancel-btn"
            onClick={() => navigate("/my-jobs")}
          >
            Back to My Jobs
          </button>
        ) : (
          <form onSubmit={handleSubmit}>

            <div className="job-form-group">
              <label htmlFor="title">Job Title</label>

              <input
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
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
                onClick={() => navigate("/my-jobs")}
                disabled={saving}
              >
                Back
              </button>

              <button
                type="submit"
                className="job-submit-btn"
                disabled={saving}
              >
                {saving ? "Updating..." : "Update Job"}
              </button>

            </div>

          </form>
        )}

      </div>
    </section>
  );
}

export default EditJob;

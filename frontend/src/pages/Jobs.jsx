import { useEffect, useState } from "react";
import api from "../api/axios";
import Layout from "../components/Layout";
import { useAuth } from "../context/AuthContext";

const emptyForm = { title: "", companyName: "", location: "", salary: "", jobLink: "" };

const AVATAR_COLORS = ["#4f6bff", "#17b8d9", "#f5a524", "#22c55e", "#ef4444", "#a855f7", "#ec4899"];

const colorFor = (name = "") => {
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) % 997;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
};

const initials = (name = "?") =>
  name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?";

const daysAgo = (date) => {
  if (!date) return null;
  const diff = Math.floor((Date.now() - new Date(date).getTime()) / 86400000);
  if (diff <= 0) return "Today";
  if (diff === 1) return "Yesterday";
  if (diff < 30) return `${diff} days ago`;
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric",
  });
};

const isNew = (date) =>
  date && Date.now() - new Date(date).getTime() < 3 * 86400000;

function Jobs() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";

  const [jobs, setJobs] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalJobs, setTotalJobs] = useState(0);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [applyingId, setApplyingId] = useState(null);
  const [appliedIds, setAppliedIds] = useState([]);

  // Load jobs
  useEffect(() => {
    setLoading(true);
    api
      .get("/jobs", { params: { q: query, page, size: 9 } })
      .then(({ data }) => {
        setJobs(data.content);
        setTotalPages(data.totalPages);
        setTotalJobs(data.totalElements ?? data.content.length);
        setError("");
      })
      .catch(() => setError("Could not load jobs"))
      .finally(() => setLoading(false));
  }, [query, page, refresh]);

  // Load the jobs this user has already applied to
  useEffect(() => {
    api
      .get("/applications", { params: { page: 0, size: 500 } })
      .then(({ data }) => setAppliedIds(data.content.map((a) => a.job?.id)))
      .catch(() => {});
  }, []);

  // Auto-hide the toast
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(0);
    setQuery(search.trim());
  };

  const clearSearch = () => {
    setSearch("");
    setQuery("");
    setPage(0);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleAdd = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/jobs", form);
      setForm(emptyForm);
      setShowForm(false);
      setPage(0);
      setQuery("");
      setSearch("");
      setRefresh((r) => r + 1);
      setToast({ type: "success", text: "Job added successfully" });
    } catch (err) {
      setToast({
        type: "danger",
        text:
          err.response?.status === 403
            ? "Only admins can add jobs"
            : err.response?.data?.message || "Could not add job",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleApply = async (jobId) => {
    setApplyingId(jobId);
    try {
      await api.post("/applications", { jobId });
      setAppliedIds((ids) => [...ids, jobId]);
      setToast({ type: "success", text: "Applied! Track it on the Applications page." });
    } catch (err) {
      if (err.response?.status === 409) {
        setAppliedIds((ids) => [...ids, jobId]);
        setToast({ type: "danger", text: "You have already applied to this job." });
      } else {
        setToast({
          type: "danger",
          text: err.response?.data?.message || "Could not apply. Please try again.",
        });
      }
    } finally {
      setApplyingId(null);
    }
  };

  return (
    <Layout>
      <div className="jobs-hero mb-4">
        <div>
          <h2 className="mb-1">Find your next role 🚀</h2>
          <p className="mb-0 opacity-75">
            {totalJobs} job{totalJobs === 1 ? "" : "s"}
            {query ? ` matching "${query}"` : " available"}
          </p>
        </div>
        {isAdmin && (
          <button className="btn btn-light fw-semibold" onClick={() => setShowForm(!showForm)}>
            {showForm ? "✕ Close" : "+ Add Job"}
          </button>
        )}
      </div>

      {isAdmin && showForm && (
        <form className="panel mb-4 form-slide" onSubmit={handleAdd}>
          <h5 className="panel-title">Add a new job</h5>
          <div className="row g-3">
            <div className="col-md-6">
              <input className="form-control" name="title" placeholder="Job title *"
                value={form.title} onChange={handleChange} required />
            </div>
            <div className="col-md-6">
              <input className="form-control" name="companyName" placeholder="Company name *"
                value={form.companyName} onChange={handleChange} required />
            </div>
            <div className="col-md-4">
              <input className="form-control" name="location" placeholder="Location"
                value={form.location} onChange={handleChange} />
            </div>
            <div className="col-md-4">
              <input className="form-control" name="salary" placeholder="Salary (e.g. 6 LPA)"
                value={form.salary} onChange={handleChange} />
            </div>
            <div className="col-md-4">
              <input className="form-control" name="jobLink" placeholder="Job link"
                value={form.jobLink} onChange={handleChange} />
            </div>
          </div>
          <button className="btn btn-primary mt-3" disabled={saving}>
            {saving ? "Saving..." : "Save Job"}
          </button>
        </form>
      )}

      <form className="search-bar mb-4" onSubmit={handleSearch}>
        <span className="search-icon">🔍</span>
        <input
          placeholder="Search by job title or company..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {query && (
          <button type="button" className="search-clear" onClick={clearSearch}>✕</button>
        )}
        <button className="search-btn">Search</button>
      </form>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <div className="row g-4">
          {[...Array(6)].map((_, i) => (
            <div className="col-md-6 col-lg-4" key={i}>
              <div className="job-tile skeleton-tile" />
            </div>
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="empty-state">
          <div className="empty-emoji">🗂️</div>
          <h5>No jobs found</h5>
          <p className="text-muted mb-0">
            {query
              ? "Try a different title or company."
              : isAdmin
              ? "Add the first job with the button above."
              : "No jobs have been posted yet. Please check back soon."}
          </p>
        </div>
      ) : (
        <div className="row g-4">
          {jobs.map((job) => {
            const name = job.company?.name || "Company";
            const applied = appliedIds.includes(job.id);
            return (
              <div className="col-md-6 col-lg-4" key={job.id}>
                <div className="job-tile">
                  {isNew(job.postedDate) && <span className="new-tag">NEW</span>}

                  <div className="d-flex align-items-center gap-3 mb-3">
                    <div className="company-avatar" style={{ background: colorFor(name) }}>
                      {initials(name)}
                    </div>
                    <div className="overflow-hidden">
                      <h5 className="job-title mb-0">{job.title}</h5>
                      <div className="company-name">{name}</div>
                    </div>
                  </div>

                  <div className="chips mb-3">
                    <span className="chip">📍 {job.location || "Not specified"}</span>
                    <span className="chip chip-money">💰 {job.salary || "Not disclosed"}</span>
                  </div>

                  <div className="job-footer">
                    <small className="text-muted">{daysAgo(job.postedDate)}</small>
                    <div className="d-flex gap-2">
                      {job.jobLink && (
                        <a href={job.jobLink} target="_blank" rel="noreferrer"
                          className="btn btn-sm btn-outline-secondary">
                          View
                        </a>
                      )}
                      <button
                        className={`btn btn-sm ${applied ? "btn-success" : "btn-primary"}`}
                        disabled={applied || applyingId === job.id}
                        onClick={() => handleApply(job.id)}
                      >
                        {applied
                          ? "✓ Applied"
                          : applyingId === job.id
                          ? "Applying..."
                          : "Apply"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {totalPages > 1 && (
        <div className="d-flex justify-content-center align-items-center gap-3 mt-5">
          <button className="btn btn-outline-primary" disabled={page === 0}
            onClick={() => setPage(page - 1)}>← Previous</button>
          <span className="text-muted">Page {page + 1} of {totalPages}</span>
          <button className="btn btn-outline-primary" disabled={page + 1 >= totalPages}
            onClick={() => setPage(page + 1)}>Next →</button>
        </div>
      )}

      {toast && <div className={`toast-msg toast-${toast.type}`}>{toast.text}</div>}
    </Layout>
  );
}

export default Jobs;git add .
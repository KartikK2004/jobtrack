import { useEffect, useState } from "react";
import api from "../api/axios";
import Layout from "../components/Layout";

const emptyForm = { title: "", companyName: "", location: "", salary: "", jobLink: "" };

function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    setLoading(true);
    api
      .get("/jobs", { params: { q: query, page, size: 9 } })
      .then(({ data }) => {
        setJobs(data.content);
        setTotalPages(data.totalPages);
        setError("");
      })
      .catch(() => setError("Could not load jobs"))
      .finally(() => setLoading(false));
  }, [query, page, refresh]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(0);
    setQuery(search.trim());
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
      setRefresh((r) => r + 1);
    } catch (err) {
      setError(err.response?.data?.message || "Could not add job");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">Jobs</h2>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? "Close" : "+ Add Job"}
        </button>
      </div>

      {showForm && (
        <form className="card card-body mb-4 shadow-sm" onSubmit={handleAdd}>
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
          <button className="btn btn-success mt-3 align-self-start" disabled={saving}>
            {saving ? "Saving..." : "Save Job"}
          </button>
        </form>
      )}

      <form className="input-group mb-4" onSubmit={handleSearch}>
        <input className="form-control" placeholder="Search by job title or company..."
          value={search} onChange={(e) => setSearch(e.target.value)} />
        <button className="btn btn-outline-primary">Search</button>
      </form>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <p className="text-muted">Loading...</p>
      ) : jobs.length === 0 ? (
        <p className="text-muted">No jobs found.</p>
      ) : (
        <div className="row g-4">
          {jobs.map((job) => (
            <div className="col-md-6 col-lg-4" key={job.id}>
              <div className="card job-card h-100 shadow-sm">
                <div className="card-body d-flex flex-column">
                  <h5 className="card-title">{job.title}</h5>
                  <h6 className="text-primary">{job.company?.name}</h6>
                  <p className="mb-1 text-muted">📍 {job.location || "Not specified"}</p>
                  <p className="mb-1 text-muted">💰 {job.salary || "Not disclosed"}</p>
                  {job.postedDate && (
                    <small className="text-muted">Posted: {job.postedDate}</small>
                  )}
                  {job.jobLink && (
                    <a href={job.jobLink} target="_blank" rel="noreferrer"
                      className="btn btn-sm btn-outline-primary mt-auto align-self-start">
                      View posting
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="d-flex justify-content-center align-items-center gap-3 mt-4">
          <button className="btn btn-outline-secondary" disabled={page === 0}
            onClick={() => setPage(page - 1)}>Previous</button>
          <span>Page {page + 1} of {totalPages}</span>
          <button className="btn btn-outline-secondary" disabled={page + 1 >= totalPages}
            onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
    </Layout>
  );
}

export default Jobs;
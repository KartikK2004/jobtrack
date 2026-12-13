import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import Layout from "../components/Layout";

const STATUSES = ["APPLIED", "SHORTLISTED", "INTERVIEW", "OFFER", "REJECTED"];
const STEPS = ["APPLIED", "SHORTLISTED", "INTERVIEW", "OFFER"];

const COLORS = {
  APPLIED: "#4f6bff",
  SHORTLISTED: "#17b8d9",
  INTERVIEW: "#f5a524",
  OFFER: "#22c55e",
  REJECTED: "#ef4444",
};

const AVATAR_COLORS = ["#4f6bff", "#17b8d9", "#f5a524", "#22c55e", "#ef4444", "#a855f7", "#ec4899"];

const colorFor = (name = "") => {
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) % 997;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
};

const initials = (name = "?") =>
  name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?";

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "";

const fmtDateTime = (d) =>
  d
    ? new Date(d).toLocaleString("en-IN", {
        day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
      })
    : "";

function Stepper({ status }) {
  if (status === "REJECTED") {
    return <div className="rejected-bar">❌ Application rejected</div>;
  }
  const current = STEPS.indexOf(status);
  return (
    <div className="stepper">
      {STEPS.map((s, i) => (
        <div className={`step ${i <= current ? "done" : ""}`} key={s}>
          <div className="step-dot" style={i <= current ? { background: COLORS[status] } : {}}>
            {i < current ? "✓" : i + 1}
          </div>
          <div className="step-name">{s}</div>
        </div>
      ))}
    </div>
  );
}

function Applications() {
  const [apps, setApps] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [statusFilter, setStatusFilter] = useState("");
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [history, setHistory] = useState([]);
  const [notes, setNotes] = useState([]);
  const [noteText, setNoteText] = useState("");
  const [refresh, setRefresh] = useState(0);

  const getCount = (key) =>
    Number(
      stats[key] ??
        stats[key.toLowerCase()] ??
        stats[key.charAt(0) + key.slice(1).toLowerCase()] ??
        0
    );
  const totalCount = STATUSES.reduce((sum, s) => sum + getCount(s), 0);

  useEffect(() => {
    setLoading(true);
    api
      .get("/applications", {
        params: { status: statusFilter || undefined, page, size: 6 },
      })
      .then(({ data }) => {
        setApps(data.content);
        setTotalPages(data.totalPages);
      })
      .catch(() => setToast({ type: "danger", text: "Could not load applications" }))
      .finally(() => setLoading(false));
  }, [statusFilter, page, refresh]);

  useEffect(() => {
    api.get("/applications/stats").then(({ data }) => setStats(data)).catch(() => {});
  }, [refresh]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const loadDetails = async (id) => {
    const [h, n] = await Promise.all([
      api.get(`/applications/${id}/history`),
      api.get(`/applications/${id}/notes`),
    ]);
    setHistory(h.data);
    setNotes(n.data);
  };

  const toggle = async (id) => {
    if (openId === id) {
      setOpenId(null);
      return;
    }
    setOpenId(id);
    setNoteText("");
    try {
      await loadDetails(id);
    } catch {
      setToast({ type: "danger", text: "Could not load details" });
    }
  };

  const changeStatus = async (id, status) => {
    try {
      await api.put(`/applications/${id}/status`, { status });
      setToast({ type: "success", text: `Status changed to ${status}` });
      setRefresh((r) => r + 1);
      if (openId === id) await loadDetails(id);
    } catch {
      setToast({ type: "danger", text: "Could not update status" });
    }
  };

  const addNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    try {
      await api.post(`/applications/${openId}/notes`, { content: noteText.trim() });
      setNoteText("");
      await loadDetails(openId);
      setToast({ type: "success", text: "Note added" });
    } catch {
      setToast({ type: "danger", text: "Could not add note" });
    }
  };

  const pick = (s) => {
    setStatusFilter(s);
    setPage(0);
    setOpenId(null);
  };

  return (
    <Layout>
      <div className="apps-hero mb-4">
        <div>
          <h2 className="mb-1">My Applications 📋</h2>
          <p className="mb-0 opacity-75">
            {totalCount} application{totalCount === 1 ? "" : "s"} tracked
          </p>
        </div>
        <Link to="/jobs" className="btn btn-light fw-semibold">+ Apply to more jobs</Link>
      </div>

      <div className="filter-pills mb-4">
        <button className={`pill ${statusFilter === "" ? "active" : ""}`} onClick={() => pick("")}>
          All <span className="pill-count">{totalCount}</span>
        </button>
        {STATUSES.map((s) => (
          <button
            key={s}
            className={`pill ${statusFilter === s ? "active" : ""}`}
            style={statusFilter === s ? { background: COLORS[s], borderColor: COLORS[s] } : {}}
            onClick={() => pick(s)}
          >
            {s} <span className="pill-count">{getCount(s)}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="d-flex flex-column gap-3">
          {[...Array(3)].map((_, i) => (
            <div className="job-tile skeleton-tile" key={i} />
          ))}
        </div>
      ) : apps.length === 0 ? (
        <div className="empty-state">
          <div className="empty-emoji">📭</div>
          <h5>No applications here</h5>
          <p className="text-muted mb-3">Apply to a job and it will show up in this list.</p>
          <Link to="/jobs" className="btn btn-primary">Browse jobs</Link>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {apps.map((app) => {
            const name = app.job?.company?.name || "Company";
            return (
              <div className="app-tile" key={app.id} style={{ "--accent": COLORS[app.status] }}>
                <div className="d-flex justify-content-between align-items-start flex-wrap gap-3">
                  <div className="d-flex align-items-center gap-3">
                    <div className="company-avatar" style={{ background: colorFor(name) }}>
                      {initials(name)}
                    </div>
                    <div>
                      <h5 className="mb-0">{app.job?.title}</h5>
                      <div className="company-name">{name}</div>
                      <div className="chips mt-2">
                        <span className="chip">📍 {app.job?.location || "Not specified"}</span>
                        <span className="chip">🗓️ Applied {fmtDate(app.appliedDate)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="d-flex align-items-center gap-2 flex-wrap">
                    <span className="status-pill" style={{ background: COLORS[app.status] }}>
                      {app.status}
                    </span>
                    <select
                      className="form-select form-select-sm w-auto"
                      value={app.status}
                      onChange={(e) => changeStatus(app.id, e.target.value)}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    <button className="btn btn-sm btn-outline-primary" onClick={() => toggle(app.id)}>
                      {openId === app.id ? "Hide ▲" : "Details ▼"}
                    </button>
                  </div>
                </div>

                <Stepper status={app.status} />

                {openId === app.id && (
                  <div className="row g-4 mt-1 form-slide">
                    <div className="col-md-6">
                      <h6 className="panel-title">🕑 Status history</h6>
                      {history.length === 0 ? (
                        <p className="text-muted small">No status changes yet.</p>
                      ) : (
                        <div className="timeline">
                          {history.map((h) => (
                            <div className="timeline-item" key={h.id}>
                              <span className="timeline-dot" style={{ background: COLORS[h.newStatus] }} />
                              <div>
                                <div className="small fw-semibold">
                                  {h.oldStatus || "NEW"} → {h.newStatus}
                                </div>
                                <small className="text-muted">{fmtDateTime(h.changedAt)}</small>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="col-md-6">
                      <h6 className="panel-title">📝 Notes</h6>
                      <form className="note-form mb-3" onSubmit={addNote}>
                        <input
                          placeholder="Add a note (contact, tips, follow-up)..."
                          value={noteText}
                          onChange={(e) => setNoteText(e.target.value)}
                        />
                        <button>Add</button>
                      </form>
                      {notes.length === 0 ? (
                        <p className="text-muted small">No notes yet.</p>
                      ) : (
                        notes.map((n) => (
                          <div className="note-card" key={n.id}>
                            {n.content}
                            <div className="text-muted small mt-1">{fmtDateTime(n.createdAt)}</div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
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

export default Applications;
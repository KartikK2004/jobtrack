import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import Layout from "../components/Layout";
import { useAuth } from "../context/AuthContext";

const STATUSES = ["APPLIED", "SHORTLISTED", "INTERVIEW", "OFFER", "REJECTED"];

const COLORS = {
  APPLIED: "#4f6bff",
  SHORTLISTED: "#17b8d9",
  INTERVIEW: "#f5a524",
  OFFER: "#22c55e",
  REJECTED: "#ef4444",
};

const ICONS = {
  APPLIED: "📨",
  SHORTLISTED: "⭐",
  INTERVIEW: "🎤",
  OFFER: "🎉",
  REJECTED: "❌",
};

const fmtDate = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" })
    : "";

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

// Animated number that counts up
function CountUp({ value }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let frame;
    const start = performance.now();
    const duration = 900;
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <>{n}</>;
}

function Donut({ counts, total }) {
  const r = 70;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <svg viewBox="0 0 200 200" className="donut">
      <circle cx="100" cy="100" r={r} fill="none" stroke="#eceaf7" strokeWidth="26" />
      {total > 0 &&
        STATUSES.map((s) => {
          const len = (counts[s] / total) * c;
          const el = (
            <circle
              key={s}
              cx="100" cy="100" r={r}
              fill="none"
              stroke={COLORS[s]}
              strokeWidth="26"
              strokeDasharray={`${len} ${c - len}`}
              strokeDashoffset={-offset}
              transform="rotate(-90 100 100)"
              className="donut-seg"
            />
          );
          offset += len;
          return el;
        })}
      <text x="100" y="98" textAnchor="middle" className="donut-total">{total}</text>
      <text x="100" y="120" textAnchor="middle" className="donut-label">applications</text>
    </svg>
  );
}

function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({});
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      api.get("/applications/stats"),
      api.get("/applications", { params: { page: 0, size: 5 } }),
    ])
      .then(([s, r]) => {
        setStats(s.data);
        setRecent(r.data.content);
      })
      .catch(() => setError("Could not load dashboard data"))
      .finally(() => setLoading(false));
  }, []);

  // Read a status count whatever the key casing is (APPLIED, applied, Applied)
  const get = (key) =>
    Number(
      stats[key] ??
        stats[key.toLowerCase()] ??
        stats[key.charAt(0) + key.slice(1).toLowerCase()] ??
        0
    );

  const counts = Object.fromEntries(STATUSES.map((s) => [s, get(s)]));
  const sum = STATUSES.reduce((acc, s) => acc + counts[s], 0);
  const total = Number(stats.total ?? stats.TOTAL ?? stats.Total ?? sum);
  const active = counts.APPLIED + counts.SHORTLISTED + counts.INTERVIEW;
  const offerRate = total ? Math.round((counts.OFFER / total) * 100) : 0;

  return (
    <Layout>
      <div className="hero-banner mb-4">
        <div>
          <h2 className="mb-1">
            {greeting()}, {user?.name?.split(" ")[0]} 👋
          </h2>
          <p className="mb-0 opacity-75">
            {total === 0
              ? "Start by applying to your first job."
              : `You have ${active} active application${active === 1 ? "" : "s"} in progress.`}
          </p>
        </div>
        <div className="d-flex gap-2 flex-wrap">
          <Link to="/jobs" className="btn btn-light fw-semibold">Browse jobs</Link>
          <Link to="/applications" className="btn btn-outline-light">My applications</Link>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <p className="text-muted">Loading...</p>
      ) : (
        <>
          <div className="row g-4 mb-4">
            {STATUSES.map((s) => (
              <div className="col-6 col-lg" key={s}>
                <div className="stat-tile" style={{ "--accent": COLORS[s] }}>
                  <div className="stat-icon">{ICONS[s]}</div>
                  <div className="stat-value"><CountUp value={counts[s]} /></div>
                  <div className="stat-name">{s}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="row g-4 mb-4">
            <div className="col-lg-5">
              <div className="panel h-100">
                <h5 className="panel-title">Status breakdown</h5>
                <Donut counts={counts} total={sum} />
                <div className="legend">
                  {STATUSES.map((s) => (
                    <span key={s}>
                      <i style={{ background: COLORS[s] }} /> {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="col-lg-7">
              <div className="panel h-100">
                <h5 className="panel-title">Your pipeline</h5>
                {STATUSES.map((s) => (
                  <div className="pipe-row" key={s}>
                    <div className="pipe-head">
                      <span>{s}</span>
                      <span>{counts[s]}</span>
                    </div>
                    <div className="pipe-track">
                      <div
                        className="pipe-fill"
                        style={{
                          width: `${total ? (counts[s] / total) * 100 : 0}%`,
                          background: COLORS[s],
                        }}
                      />
                    </div>
                  </div>
                ))}
                <div className="rate-box">
                  <div>
                    <div className="rate-number">{offerRate}%</div>
                    <small className="text-muted">offer rate</small>
                  </div>
                  <div>
                    <div className="rate-number">{active}</div>
                    <small className="text-muted">still active</small>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="panel">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="panel-title mb-0">Recent applications</h5>
              <Link to="/applications" className="small">View all →</Link>
            </div>
            {recent.length === 0 ? (
              <p className="text-muted mb-0">Nothing here yet. Apply to a job and it will show up.</p>
            ) : (
              recent.map((a) => (
                <div className="recent-row" key={a.id}>
                  <div className="recent-dot" style={{ background: COLORS[a.status] }} />
                  <div className="flex-grow-1">
                    <div className="fw-semibold">{a.job?.title}</div>
                    <small className="text-muted">
                      {a.job?.company?.name} · {fmtDate(a.appliedDate)}
                    </small>
                  </div>
                  <span className="status-pill" style={{ background: COLORS[a.status] }}>
                    {a.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </Layout>
  );
}

export default Dashboard;
import { useEffect, useMemo, useState } from "react";
import api from "../api/axios";
import Layout from "../components/Layout";

const STATUSES = ["APPLIED", "SHORTLISTED", "INTERVIEW", "OFFER", "REJECTED"];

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

function Admin() {
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.get("/admin/stats"), api.get("/admin/users")])
      .then(([s, u]) => {
        setStats(s.data);
        setUsers(u.data);
      })
      .catch((err) =>
        setError(
          err.response?.status === 403
            ? "You do not have permission to view this page."
            : "Could not load admin data"
        )
      )
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchesText =
        !q || u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q);
      const matchesRole = roleFilter === "ALL" || u.role === roleFilter;
      return matchesText && matchesRole;
    });
  }, [users, search, roleFilter]);

  const totalApps = Number(stats.TOTAL_APPLICATIONS ?? 0);
  const admins = users.filter((u) => u.role === "ADMIN").length;

  return (
    <Layout>
      <div className="admin-hero mb-4">
        <div>
          <h2 className="mb-1">Admin Console 🛡️</h2>
          <p className="mb-0 opacity-75">Overview of all users and applications on JobTrack.</p>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <p className="text-muted">Loading...</p>
      ) : (
        !error && (
          <>
            <div className="row g-4 mb-4">
              <div className="col-6 col-lg-4">
                <div className="stat-tile" style={{ "--accent": "#5b3dd6" }}>
                  <div className="stat-icon">👥</div>
                  <div className="stat-value">{stats.USERS ?? 0}</div>
                  <div className="stat-name">TOTAL USERS</div>
                </div>
              </div>
              <div className="col-6 col-lg-4">
                <div className="stat-tile" style={{ "--accent": "#ec4899" }}>
                  <div className="stat-icon">📨</div>
                  <div className="stat-value">{totalApps}</div>
                  <div className="stat-name">TOTAL APPLICATIONS</div>
                </div>
              </div>
              <div className="col-12 col-lg-4">
                <div className="stat-tile" style={{ "--accent": "#0f766e" }}>
                  <div className="stat-icon">🛡️</div>
                  <div className="stat-value">{admins}</div>
                  <div className="stat-name">ADMINS</div>
                </div>
              </div>
            </div>

            <div className="panel mb-4">
              <h5 className="panel-title">Applications by status</h5>
              {STATUSES.map((s) => {
                const count = Number(stats[s] ?? 0);
                return (
                  <div className="pipe-row" key={s}>
                    <div className="pipe-head">
                      <span>{s}</span>
                      <span>{count}</span>
                    </div>
                    <div className="pipe-track">
                      <div
                        className="pipe-fill"
                        style={{
                          width: `${totalApps ? (count / totalApps) * 100 : 0}%`,
                          background: COLORS[s],
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="panel">
              <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-3">
                <h5 className="panel-title mb-0">
                  Users <span className="text-muted fs-6">({filtered.length})</span>
                </h5>
                <div className="d-flex gap-2 flex-wrap">
                  <input
                    className="form-control"
                    style={{ minWidth: 240 }}
                    placeholder="Search by name or email..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  <select
                    className="form-select w-auto"
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                  >
                    <option value="ALL">All roles</option>
                    <option value="ADMIN">Admin</option>
                    <option value="USER">User</option>
                  </select>
                </div>
              </div>

              {filtered.length === 0 ? (
                <p className="text-muted mb-0">No users match your search.</p>
              ) : (
                <div className="table-responsive">
                  <table className="table user-table align-middle mb-0">
                    <thead>
                      <tr>
                        <th>User</th>
                        <th>Email</th>
                        <th>Role</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((u) => (
                        <tr key={u.id}>
                          <td>
                            <div className="d-flex align-items-center gap-3">
                              <div
                                className="user-avatar"
                                style={{ background: colorFor(u.name) }}
                              >
                                {initials(u.name)}
                              </div>
                              <span className="fw-semibold">{u.name}</span>
                            </div>
                          </td>
                          <td className="text-muted">{u.email}</td>
                          <td>
                            <span className={`role-badge role-${u.role}`}>{u.role}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )
      )}
    </Layout>
  );
}

export default Admin;
import { useEffect, useState } from "react";
import api from "../api/api";
import Navbar from "../components/Navbar";

export default function Admin() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [skills, setSkills] = useState([]);
  const [tab, setTab] = useState("users");
  const [error, setError] = useState("");
  const me = JSON.parse(localStorage.getItem("user") || "{}");

  const load = async () => {
    try {
      const [s, u, k] = await Promise.all([
        api.get("/admin/stats"),
        api.get("/admin/users"),
        api.get("/admin/skills"),
      ]);
      setStats(s.data);
      setUsers(u.data);
      setSkills(k.data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load admin data");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const act = async (fn) => {
    setError("");
    try {
      await fn();
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Action failed");
    }
  };

  const suspend = (id) => act(() => api.put(`/admin/users/${id}/suspend`));
  const removeUser = (u) => {
    if (window.confirm(`Delete ${u.name} and all their skills?`)) {
      act(() => api.delete(`/admin/users/${u._id}`));
    }
  };
  const removeSkill = (id) => act(() => api.delete(`/admin/skills/${id}`));

  const Stat = ({ icon, value, text }) => (
    <div className="card" style={{ textAlign: "center" }}>
      <div style={{ fontSize: 28 }}>{icon}</div>
      <div className="grad-text" style={{ fontSize: 36, fontWeight: 800 }}>{value}</div>
      <div className="muted">{text}</div>
    </div>
  );

  const cell = { padding: "10px 8px", borderBottom: "1px solid var(--border)", textAlign: "left" };

  return (
    <>
      <Navbar />
      <div className="container" style={{ maxWidth: 1100 }}>
        <h1 className="grad-text">🛡️ Admin Dashboard</h1>
        {error && <div className="error">{error}</div>}

        {stats && (
          <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))" }}>
            <Stat icon="👥" value={stats.users} text="Users" />
            <Stat icon="🧠" value={stats.skills} text="Skills" />
            <Stat icon="🔁" value={stats.requests} text="Requests" />
            <Stat icon="⏳" value={stats.pending} text="Pending" />
            <Stat icon="🏆" value={stats.completed} text="Completed" />
            <Stat icon="⭐" value={stats.reviews} text="Reviews" />
          </div>
        )}

        <div className="tabs" style={{ maxWidth: 360, marginTop: 20 }}>
          <button className={tab === "users" ? "on" : ""} onClick={() => setTab("users")}>Users</button>
          <button className={tab === "skills" ? "on" : ""} onClick={() => setTab("skills")}>Skills</button>
        </div>

        <div className="glass" style={{ overflowX: "auto" }}>
          {tab === "users" && (
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr className="muted">
                  <th style={cell}>Name</th>
                  <th style={cell}>Email</th>
                  <th style={cell}>University</th>
                  <th style={cell}>Role</th>
                  <th style={cell}>Status</th>
                  <th style={cell}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td style={cell}>{u.name}</td>
                    <td style={cell}>{u.email}</td>
                    <td style={cell}>{u.university || "-"}</td>
                    <td style={cell}><span className="chip">{u.role}</span></td>
                    <td style={cell}>
                      {u.suspended ? (
                        <span className="chip status-declined">Suspended</span>
                      ) : (
                        <span className="chip status-accepted">Active</span>
                      )}
                    </td>
                    <td style={cell}>
                      {u._id !== me.id && (
                        <>
                          <button className="gray" onClick={() => suspend(u._id)}>
                            {u.suspended ? "Activate" : "Suspend"}
                          </button>
                          <button className="red" onClick={() => removeUser(u)}>Delete</button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === "skills" && (
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr className="muted">
                  <th style={cell}>Skill</th>
                  <th style={cell}>Category</th>
                  <th style={cell}>Level</th>
                  <th style={cell}>Type</th>
                  <th style={cell}>Owner</th>
                  <th style={cell}>Action</th>
                </tr>
              </thead>
              <tbody>
                {skills.map((s) => (
                  <tr key={s._id}>
                    <td style={cell}>{s.name}</td>
                    <td style={cell}>{s.category}</td>
                    <td style={cell}>{s.level}</td>
                    <td style={cell}>{s.type}</td>
                    <td style={cell}>{s.owner?.name || "-"}</td>
                    <td style={cell}>
                      <button className="red" onClick={() => removeSkill(s._id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";
import Navbar from "../components/Navbar";

const label = {
  pending: "⏳ Pending",
  accepted: "✅ Accepted",
  declined: "❌ Declined",
  in_progress: "🚀 In progress",
  completed: "🏆 Completed",
  cancelled: "🚫 Cancelled",
};

export default function Dashboard() {
  const [d, setD] = useState(null);
  const [error, setError] = useState("");
  const me = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    api
      .get("/dashboard")
      .then((res) => setD(res.data))
      .catch((err) => setError(err.response?.data?.message || "Could not load dashboard"));
  }, []);

  const Stat = ({ icon, value, text, to }) => (
    <Link to={to} style={{ color: "inherit" }}>
      <div className="card" style={{ textAlign: "center" }}>
        <div style={{ fontSize: 30 }}>{icon}</div>
        <div className="grad-text" style={{ fontSize: 38, fontWeight: 800 }}>{value}</div>
        <div className="muted">{text}</div>
      </div>
    </Link>
  );

  return (
    <>
      <Navbar />
      <div className="container">
        <h1>
          Welcome back, <span className="grad-text">{me.name}</span> 👋
        </h1>
        {error && <div className="error">{error}</div>}
        {!d && !error && <p className="muted">Loading...</p>}

        {d && (
          <>
            <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))" }}>
              <Stat icon="🎓" value={d.teach} text="Skills I teach" to="/skills" />
              <Stat icon="📚" value={d.learn} text="Skills I want" to="/skills" />
              <Stat icon="📩" value={d.pendingForMe} text="Requests waiting" to="/requests" />
              <Stat icon="🚀" value={d.active} text="Active exchanges" to="/requests" />
              <Stat icon="🏆" value={d.completed} text="Completed" to="/requests" />
              <Stat icon="⭐" value={d.user?.rating ? d.user.rating.toFixed(1) : "-"} text="My rating" to="/profile" />
            </div>

            <h2>Quick actions</h2>
            <div>
              <Link to="/search"><button>🔍 Find students</button></Link>
              <Link to="/matches"><button>✨ My matches</button></Link>
              <Link to="/skills"><button className="gray">➕ Add a skill</button></Link>
            </div>

            <h2>Recent activity</h2>
            {d.recent.length === 0 && <p className="muted">No activity yet.</p>}
            {d.recent.map((r) => {
              const other = r.sender?._id === me.id ? r.receiver : r.sender;
              return (
                <div className="card" key={r._id}>
                  <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                    <b>{other?.name}</b>
                    <span className={`chip status-${r.status}`}>{label[r.status]}</span>
                  </div>
                  <p style={{ margin: "8px 0 0" }}>
                    🎨 {r.offeredSkill} ⇄ 📚 {r.requestedSkill}
                  </p>
                </div>
              );
            })}
          </>
        )}
      </div>
    </>
  );
}
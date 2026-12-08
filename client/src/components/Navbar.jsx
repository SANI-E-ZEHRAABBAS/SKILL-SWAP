import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import api from "../api/api";

export default function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isAdmin = user.role === "admin";
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [unreadMsgs, setUnreadMsgs] = useState(0);

  const load = async () => {
    if (isAdmin) return; // admin has no notifications or chats
    try {
      const res = await api.get("/notifications");
      setItems(res.data.items);
      setUnread(res.data.unread);
      const m = await api.get("/messages/unread/summary");
      setUnreadMsgs(m.data.total);
    } catch (err) {
      // ignore
    }
  };

  useEffect(() => {
    load();
    const timer = setInterval(load, 5000);
    return () => clearInterval(timer);
  }, []);

  const toggleBell = async () => {
    const next = !open;
    setOpen(next);
    if (next && unread > 0) {
      await api.put("/notifications/read");
      setUnread(0);
    }
  };

  const goTo = (link) => {
    setOpen(false);
    if (link) navigate(link);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  // ADMIN: only the admin dashboard
  if (isAdmin) {
    return (
      <div className="nav">
        <span className="brand grad-text">⚡ SkillSwap</span>
        <NavLink to="/admin">🛡️ Admin Dashboard</NavLink>
        <span style={{ marginLeft: "auto" }} className="muted">
          👋 {user.name} (admin)
        </span>
        <button className="gray" onClick={logout}>Logout</button>
      </div>
    );
  }

  // STUDENT
  return (
    <div className="nav">
      <span className="brand grad-text">⚡ SkillSwap</span>
      <NavLink to="/dashboard">Dashboard</NavLink>
      <NavLink to="/skills">My Skills</NavLink>
      <NavLink to="/search">Find Students</NavLink>
      <NavLink to="/matches">Matches</NavLink>
      <NavLink to="/requests">
        Requests
        {unreadMsgs > 0 && (
          <span
            style={{
              marginLeft: 6,
              background: "#ef4444",
              borderRadius: 999,
              padding: "1px 8px",
              fontSize: 12,
              color: "#fff",
            }}
          >
            💬 {unreadMsgs}
          </span>
        )}
      </NavLink>
      <NavLink to="/profile">Profile</NavLink>

      <span style={{ marginLeft: "auto" }} className="muted">
        👋 {user.name}
      </span>

      <div style={{ position: "relative" }}>
        <button className="gray" style={{ margin: 0 }} onClick={toggleBell}>
          🔔
          {unread > 0 && (
            <span
              style={{
                marginLeft: 6,
                background: "#ef4444",
                borderRadius: 999,
                padding: "1px 8px",
                fontSize: 12,
              }}
            >
              {unread}
            </span>
          )}
        </button>

        {open && (
          <div
            className="glass"
            style={{
              position: "absolute",
              right: 0,
              top: 52,
              width: 340,
              maxHeight: 400,
              overflowY: "auto",
              background: "#14142b",
              padding: 12,
              zIndex: 100,
            }}
          >
            <b>Notifications</b>
            {items.length === 0 && <p className="muted">Nothing yet.</p>}
            {items.map((n) => (
              <div
                key={n._id}
                onClick={() => goTo(n.link)}
                style={{
                  padding: "10px 8px",
                  borderBottom: "1px solid var(--border)",
                  cursor: "pointer",
                  fontSize: 14,
                }}
              >
                {n.content}
                <div className="muted" style={{ fontSize: 11, marginTop: 2 }}>
                  {new Date(n.createdAt).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <button className="gray" onClick={logout}>Logout</button>
    </div>
  );
}
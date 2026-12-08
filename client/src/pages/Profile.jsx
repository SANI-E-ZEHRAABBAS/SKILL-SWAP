import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/api";
import Navbar from "../components/Navbar";

export default function Profile() {
  const { id } = useParams();
  const me = JSON.parse(localStorage.getItem("user") || "{}");
  const userId = id || me.id;
  const isMine = userId === me.id;

  const [data, setData] = useState(null);
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState({});
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");
  const [reviews, setReviews] = useState([]);

  const load = async () => {
    try {
      const res = await api.get(`/users/${userId}`);
      setData(res.data);
      const rv = await api.get(`/reviews/user/${userId}`);
      setReviews(rv.data);
      setForm({
        name: res.data.user.name || "",
        university: res.data.user.university || "",
        department: res.data.user.department || "",
        bio: res.data.user.bio || "",
      });
    } catch (err) {
      setError(err.response?.data?.message || "Could not load profile");
    }
  };

  useEffect(() => {
    load();
  }, [userId]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const save = async () => {
    setError("");
    try {
      const res = await api.put("/users/me", form);
      localStorage.setItem("user", JSON.stringify({ ...me, name: res.data.name }));
      setEdit(false);
      setSaved("Profile updated ✅");
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save");
    }
  };

  if (!data) {
    return (
      <>
        <Navbar />
        <div className="container">
          {error ? (
            <div className="error">{error}</div>
          ) : (
            <p className="muted">Loading...</p>
          )}
        </div>
      </>
    );
  }

  const u = data.user;
  const teach = data.skills.filter((s) => s.type === "teach");
  const learn = data.skills.filter((s) => s.type === "learn");
  const initial = (u.name || "?").charAt(0).toUpperCase();

  const SkillChip = ({ s }) => (
    <div className="card">
      <b>{s.name}</b>
      <span className="chip">{s.level}</span>
      <span className="chip">{s.category}</span>
      {s.description && <p className="muted">{s.description}</p>}
    </div>
  );

  return (
    <>
      <Navbar />
      <div className="container">
        {saved && (
          <div
            className="error"
            style={{ color: "#a7f3d0", background: "rgba(16,185,129,0.15)", borderColor: "#10b981" }}
          >
            {saved}
          </div>
        )}
        {error && <div className="error">{error}</div>}

        <div className="glass" style={{ display: "flex", gap: 24, alignItems: "center", flexWrap: "wrap" }}>
          <div
            style={{
              width: 96,
              height: 96,
              borderRadius: "50%",
              background: "var(--grad)",
              display: "grid",
              placeItems: "center",
              fontSize: 42,
              fontWeight: 800,
              boxShadow: "0 0 40px rgba(124,58,237,0.5)",
            }}
          >
            {initial}
          </div>

          <div style={{ flex: 1, minWidth: 220 }}>
            <h1 style={{ margin: 0 }} className="grad-text">{u.name}</h1>
            <p className="muted" style={{ margin: "4px 0" }}>
              🎓 {u.university || "University not set"}
              {u.department && ` · ${u.department}`}
            </p>
            <p style={{ margin: "8px 0" }}>
              {u.bio ? u.bio : <span className="muted">No bio yet.</span>}
            </p>
            <span className="chip">⭐ {u.rating ? u.rating.toFixed(1) : "No ratings yet"}</span>
            <span className="chip">🏆 {data.completedExchanges} completed exchanges</span>
          </div>

          {isMine && !edit && (
            <button onClick={() => { setEdit(true); setSaved(""); }}>✏️ Edit profile</button>
          )}
        </div>

        {isMine && edit && (
          <div className="glass">
            <h3 style={{ marginTop: 0 }}>Edit profile</h3>
            <input name="name" placeholder="Full name" value={form.name} onChange={handleChange} />
            <input name="university" placeholder="University" value={form.university} onChange={handleChange} />
            <input name="department" placeholder="Department" value={form.department} onChange={handleChange} />
            <textarea name="bio" rows={3} placeholder="Short bio" value={form.bio} onChange={handleChange} />
            <button onClick={save}>Save</button>
            <button className="gray" onClick={() => setEdit(false)}>Cancel</button>
          </div>
        )}

        <h2>🎓 Can teach</h2>
        <div className="grid">{teach.map((s) => <SkillChip key={s._id} s={s} />)}</div>
        {teach.length === 0 && <p className="muted">Nothing yet.</p>}

        <h2>📚 Wants to learn</h2>
        <div className="grid">{learn.map((s) => <SkillChip key={s._id} s={s} />)}</div>
        {learn.length === 0 && <p className="muted">Nothing yet.</p>}

        <h2>⭐ Reviews</h2>
        {reviews.length === 0 && <p className="muted">No reviews yet.</p>}
        {reviews.map((r) => (
          <div className="card" key={r._id}>
            <b>{r.reviewer?.name}</b>
            <span style={{ color: "#fbbf24", marginLeft: 10 }}>
              {"★".repeat(r.rating)}
              <span style={{ color: "#4b5563" }}>{"★".repeat(5 - r.rating)}</span>
            </span>
            {r.comment && <p className="muted">“{r.comment}”</p>}
          </div>
        ))}
      </div>
    </>
  );
}
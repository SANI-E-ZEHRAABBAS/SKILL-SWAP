import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";
import Navbar from "../components/Navbar";

export default function Search() {
  const [skills, setSkills] = useState([]);
  const [mySkills, setMySkills] = useState([]);
  const [filters, setFilters] = useState({ search: "", category: "", level: "", type: "teach" });
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ offeredSkill: "", message: "", proposedSchedule: "" });
  const [note, setNote] = useState("");

  const load = async () => {
    const params = {};
    Object.keys(filters).forEach((k) => {
      if (filters[k]) params[k] = filters[k];
    });
    const res = await api.get("/skills", { params });
    setSkills(res.data);
  };

  useEffect(() => {
    load();
  }, [filters.type, filters.level]);

  useEffect(() => {
    api.get("/skills/mine").then((r) =>
      setMySkills(r.data.filter((s) => s.type === "teach"))
    );
  }, []);

  const handleFilter = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  const openRequest = (skill) => {
    setSelected(skill);
    setNote("");
    setForm({
      offeredSkill: mySkills[0]?.name || "",
      message: "",
      proposedSchedule: "",
    });
  };

  const send = async () => {
    try {
      await api.post("/requests", {
        receiver: selected.owner._id,
        offeredSkill: form.offeredSkill,
        requestedSkill: selected.name,
        message: form.message,
        proposedSchedule: form.proposedSchedule,
      });
      setSelected(null);
      alert("Request sent! Check the Requests page.");
    } catch (err) {
      setNote(err.response?.data?.message || "Could not send request");
    }
  };

  return (
    <>
      <Navbar />
      <div className="container">
        <h1 className="grad-text">Find Students</h1>

        <div className="glass">
          <input
            name="search"
            placeholder="🔍 Search a skill (e.g. Java)"
            value={filters.search}
            onChange={handleFilter}
            onKeyDown={(e) => e.key === "Enter" && load()}
          />
          <input
            name="category"
            placeholder="Category (e.g. Programming)"
            value={filters.category}
            onChange={handleFilter}
            onKeyDown={(e) => e.key === "Enter" && load()}
          />
          <select name="level" value={filters.level} onChange={handleFilter}>
            <option value="">Any level</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="expert">Expert</option>
          </select>
          <select name="type" value={filters.type} onChange={handleFilter}>
            <option value="teach">Students who can teach</option>
            <option value="learn">Students who want to learn</option>
          </select>
          <button onClick={load}>Search</button>
        </div>

        <div className="grid" style={{ marginTop: 16 }}>
          {skills.map((s) => (
            <div className="card" key={s._id}>
              <b style={{ fontSize: 18 }}>{s.name}</b>
              <span className="chip">{s.level}</span>
              <span className="chip">{s.category}</span>
              <p className="muted">{s.description || "No description"}</p>
              <p>
                👤 <Link to={`/profile/${s.owner?._id}`}><b>{s.owner?.name}</b></Link>
                <br />
                <span className="muted">
                  {s.owner?.university} {s.owner?.department && "· " + s.owner.department}
                </span>
              </p>
              <button onClick={() => openRequest(s)}>Send request</button>
            </div>
          ))}
        </div>
        {skills.length === 0 && <p className="muted">No students found. Try another search.</p>}

        {selected && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.7)",
              display: "grid",
              placeItems: "center",
              zIndex: 50,
              padding: 20,
            }}
          >
            <div className="glass" style={{ width: "100%", maxWidth: 460, background: "#14142b" }}>
              <h3 style={{ marginTop: 0 }}>
                Ask <span className="grad-text">{selected.owner?.name}</span> to teach you{" "}
                {selected.name}
              </h3>
              {note && <div className="error">{note}</div>}
              <label className="muted">I will teach them:</label>
              {mySkills.length > 0 ? (
                <select
                  value={form.offeredSkill}
                  onChange={(e) => setForm({ ...form, offeredSkill: e.target.value })}
                >
                  {mySkills.map((m) => (
                    <option key={m._id} value={m.name}>{m.name}</option>
                  ))}
                </select>
              ) : (
                <input
                  placeholder="Skill you will teach"
                  value={form.offeredSkill}
                  onChange={(e) => setForm({ ...form, offeredSkill: e.target.value })}
                />
              )}
              <textarea
                rows={3}
                placeholder="Short message"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
              />
              <input
                placeholder="Proposed schedule (e.g. Saturday 5 PM)"
                value={form.proposedSchedule}
                onChange={(e) => setForm({ ...form, proposedSchedule: e.target.value })}
              />
              <button onClick={send}>Send request</button>
              <button className="gray" onClick={() => setSelected(null)}>Cancel</button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
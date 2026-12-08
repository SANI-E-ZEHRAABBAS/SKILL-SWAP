import { useEffect, useState } from "react";
import api from "../api/api";
import Navbar from "../components/Navbar";

const empty = { name: "", category: "", level: "beginner", type: "teach", description: "" };

export default function Skills() {
  const [skills, setSkills] = useState([]);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");

  const load = async () => {
    const res = await api.get("/skills/mine");
    setSkills(res.data);
  };

  useEffect(() => {
    load();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const add = async () => {
    setError("");
    try {
      await api.post("/skills", form);
      setForm(empty);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not add skill");
    }
  };

  const remove = async (id) => {
    await api.delete(`/skills/${id}`);
    load();
  };

  const teach = skills.filter((s) => s.type === "teach");
  const learn = skills.filter((s) => s.type === "learn");

  const SkillCard = ({ s }) => (
    <div className="card">
      <b>{s.name}</b>
      <span className="chip">{s.level}</span>
      <span className="chip">{s.category}</span>
      <p className="muted">{s.description || "No description"}</p>
      <button className="red" onClick={() => remove(s._id)}>Delete</button>
    </div>
  );

  return (
    <>
      <Navbar />
      <div className="container">
        <h1 className="grad-text">My Skills</h1>

        <div className="glass">
          <h3>Add a skill</h3>
          {error && <div className="error">{error}</div>}
          <input name="name" placeholder="Skill name (e.g. Photoshop)" value={form.name} onChange={handleChange} />
          <input name="category" placeholder="Category (e.g. Design)" value={form.category} onChange={handleChange} />
          <select name="level" value={form.level} onChange={handleChange}>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="expert">Expert</option>
          </select>
          <select name="type" value={form.type} onChange={handleChange}>
            <option value="teach">I can teach this</option>
            <option value="learn">I want to learn this</option>
          </select>
          <input name="description" placeholder="Short description" value={form.description} onChange={handleChange} />
          <button onClick={add}>Add skill</button>
        </div>

        <h2>🎓 Skills I can teach</h2>
        <div className="grid">
          {teach.map((s) => <SkillCard key={s._id} s={s} />)}
        </div>
        {teach.length === 0 && <p className="muted">Nothing yet.</p>}

        <h2>📚 Skills I want to learn</h2>
        <div className="grid">
          {learn.map((s) => <SkillCard key={s._id} s={s} />)}
        </div>
        {learn.length === 0 && <p className="muted">Nothing yet.</p>}
      </div>
    </>
  );
}
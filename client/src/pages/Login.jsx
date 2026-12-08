import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";

export default function Login() {
  const [isSignup, setIsSignup] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    university: "",
    department: "",
  });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    setError("");
    setLoading(true);
    try {
      const url = isSignup ? "/auth/register" : "/auth/login";
      const res = await api.post(url, form);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
            navigate(res.data.user.role === "admin" ? "/admin" : "/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
    setLoading(false);
  };

  return (
    <div className="auth-wrap">
      <div className="hero">
        <div className="logo grad-text">⚡ SkillSwap</div>
        <h1>
          Teach what you <span className="grad-text">know.</span>
          <br />
          Learn what you <span className="grad-text">need.</span>
        </h1>
        <p>
          The student platform where skills are the currency. Trade your
          Photoshop for someone’s Java. No money, just learning.
        </p>

        <div className="pills">
          <span className="pill">🎓 Peer learning</span>
          <span className="pill">🤝 Skill exchange</span>
          <span className="pill">💬 Built-in chat</span>
          <span className="pill">🔒 Secure</span>
        </div>

        <div className="swap-card">
          <span>🎨 Photoshop</span>
          <span className="arrow grad-text">⇄</span>
          <span>☕ Java</span>
        </div>
      </div>

      <div className="glass auth-card">
        <div className="tabs">
          <button
            className={!isSignup ? "on" : ""}
            onClick={() => { setIsSignup(false); setError(""); }}
          >
            Log in
          </button>
          <button
            className={isSignup ? "on" : ""}
            onClick={() => { setIsSignup(true); setError(""); }}
          >
            Sign up
          </button>
        </div>

        <h2 style={{ margin: "0 0 4px" }}>
          {isSignup ? "Create your account" : "Welcome back 👋"}
        </h2>
        <p className="muted" style={{ marginTop: 0, marginBottom: 20 }}>
          {isSignup ? "Join and start swapping skills." : "Log in to continue swapping skills."}
        </p>

        {error && <div className="error">{error}</div>}

        {isSignup && (
          <>
            <input name="name" placeholder="Full name" value={form.name} onChange={handleChange} />
            <input name="university" placeholder="University" value={form.university} onChange={handleChange} />
            <input name="department" placeholder="Department" value={form.department} onChange={handleChange} />
          </>
        )}
        <input name="email" placeholder="Email" value={form.email} onChange={handleChange} />
        <input name="password" type="password" placeholder="Password" value={form.password} onChange={handleChange} />

        <button className="full" onClick={handleSubmit} disabled={loading}>
          {loading ? "Please wait..." : isSignup ? "Create account →" : "Log in →"}
        </button>
      </div>
    </div>
  );
}
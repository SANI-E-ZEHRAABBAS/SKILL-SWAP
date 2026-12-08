import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";
import Navbar from "../components/Navbar";

export default function Matches() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    api.get("/matches").then((res) => {
      setMatches(res.data);
      setLoading(false);
    });
  }, []);

  const sendRequest = async (m) => {
    setMsg("");
    try {
      await api.post("/requests", {
        receiver: m.user._id,
        offeredSkill: m.iTeachThem[0],
        requestedSkill: m.theyTeachMe[0],
        message: "Hi! We match on skills, want to swap?",
        proposedSchedule: "",
      });
      setMsg(`Request sent to ${m.user.name} ✅ Check the Requests page.`);
    } catch (err) {
      setMsg(err.response?.data?.message || "Could not send request");
    }
  };

  return (
    <>
      <Navbar />
      <div className="container">
        <h1 className="grad-text">✨ Matches for you</h1>
        <p className="muted">
          Students whose skills match what you teach and what you want to learn.
        </p>

        {msg && (
          <div
            className="error"
            style={{ color: "#a7f3d0", background: "rgba(16,185,129,0.15)", borderColor: "#10b981" }}
          >
            {msg}
          </div>
        )}

        {loading && <p className="muted">Finding matches...</p>}
        {!loading && matches.length === 0 && (
          <p className="muted">
            No matches yet. Add skills you can teach and skills you want to learn in My Skills.
          </p>
        )}

        <div className="grid">
          {matches.map((m) => (
            <div className="card" key={m.user._id}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                <b style={{ fontSize: 18 }}>
                  <Link to={`/profile/${m.user._id}`}>{m.user.name}</Link>
                </b>
                {m.perfect ? (
                  <span className="chip status-completed">🔥 Perfect match</span>
                ) : (
                  <span className="chip">Partial match</span>
                )}
              </div>
              <p className="muted" style={{ margin: "4px 0 10px" }}>
                🎓 {m.user.university || "University not set"}
                {m.user.department && ` · ${m.user.department}`}
              </p>

              {m.theyTeachMe.length > 0 && (
                <p>
                  📚 Can teach you: <b>{m.theyTeachMe.join(", ")}</b>
                </p>
              )}
              {m.iTeachThem.length > 0 && (
                <p>
                  🎨 Wants to learn from you: <b>{m.iTeachThem.join(", ")}</b>
                </p>
              )}

              {m.perfect ? (
                <button onClick={() => sendRequest(m)}>Send swap request</button>
              ) : (
                <Link to={`/profile/${m.user._id}`}>
                  <button className="gray">View profile</button>
                </Link>
              )}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
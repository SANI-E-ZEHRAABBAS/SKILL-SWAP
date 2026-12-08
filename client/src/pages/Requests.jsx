import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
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

export default function Requests() {
  const [requests, setRequests] = useState([]);
  const [reviewed, setReviewed] = useState([]);
  const [unread, setUnread] = useState({});
  const [error, setError] = useState("");
  const [reviewing, setReviewing] = useState(null);
  const [stars, setStars] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [countering, setCountering] = useState(null);
  const [counter, setCounter] = useState({
    offeredSkill: "",
    requestedSkill: "",
    proposedSchedule: "",
    message: "",
  });
  const navigate = useNavigate();
  const me = JSON.parse(localStorage.getItem("user") || "{}");

  const load = async () => {
    const res = await api.get("/requests");
    setRequests(res.data);
    const rv = await api.get("/reviews/mine");
    setReviewed(rv.data);
    const un = await api.get("/messages/unread/summary");
    setUnread(un.data.perRequest);
  };

  useEffect(() => {
    load();
  }, []);

  const setStatus = async (id, status) => {
    setError("");
    try {
      await api.put(`/requests/${id}/status`, { status });
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not update");
    }
  };

  const openReview = (r) => {
    setReviewing(r);
    setStars(5);
    setComment("");
    setReviewError("");
  };

  const submitReview = async () => {
    try {
      await api.post("/reviews", { exchange: reviewing._id, rating: stars, comment });
      setReviewing(null);
      load();
    } catch (err) {
      setReviewError(err.response?.data?.message || "Could not save review");
    }
  };

  const openCounter = (r) => {
    setCountering(r);
    setCounter({
      offeredSkill: r.offeredSkill,
      requestedSkill: r.requestedSkill,
      proposedSchedule: r.proposedSchedule || "",
      message: "",
    });
  };

  const submitCounter = async () => {
    try {
      await api.put(`/requests/${countering._id}/counter`, counter);
      setCountering(null);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not send counter");
    }
  };

  return (
    <>
      <Navbar />
      <div className="container">
        <h1 className="grad-text">Exchange Requests</h1>
        {error && <div className="error">{error}</div>}

        {requests.length === 0 && (
          <p className="muted">No requests yet. Go to Find Students and send one.</p>
        )}

        {requests.map((r) => {
          const iAmReceiver = r.receiver?._id === me.id;
          const other = iAmReceiver ? r.sender : r.receiver;
          const iCompleted = (r.completedBy || []).includes(me.id);
          const alreadyReviewed = reviewed.includes(r._id);

          return (
            <div className="card" key={r._id}>
              <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                <b style={{ fontSize: 18 }}>
                  {iAmReceiver ? "From" : "To"} {other?.name}
                </b>
                <span className={`chip status-${r.status}`}>{label[r.status]}</span>
              </div>

              <p>
                🎨 <b>{r.offeredSkill}</b> ⇄ 📚 <b>{r.requestedSkill}</b>
              </p>
              {r.message && <p className="muted">“{r.message}”</p>}
              {r.proposedSchedule && <p className="muted">🕒 {r.proposedSchedule}</p>}

              <div>
                {r.status === "pending" && iAmReceiver && (
                  <>
                    <button className="green" onClick={() => setStatus(r._id, "accepted")}>Accept</button>
                    <button className="red" onClick={() => setStatus(r._id, "declined")}>Decline</button>
                    <button className="gray" onClick={() => openCounter(r)}>↔️ Counter</button>
                  </>
                )}
                {r.status === "accepted" && (
                  <button onClick={() => setStatus(r._id, "in_progress")}>Start sessions</button>
                )}
                {r.status === "in_progress" && !iCompleted && (
                  <button className="green" onClick={() => setStatus(r._id, "completed")}>Mark completed</button>
                )}
                {r.status === "in_progress" && iCompleted && (
                  <span className="muted">Waiting for the other student to confirm…</span>
                )}
                {r.status === "completed" && !alreadyReviewed && (
                  <button className="green" onClick={() => openReview(r)}>⭐ Leave review</button>
                )}
                {r.status === "completed" && alreadyReviewed && (
                  <span className="chip">⭐ Reviewed</span>
                )}
                {["accepted", "in_progress", "completed"].includes(r.status) && (
                  <button className="gray" onClick={() => navigate(`/chat/${r._id}`)}>
                    💬 Open chat
                    {unread[r._id] > 0 && (
                      <span
                        style={{
                          marginLeft: 8,
                          background: "#ef4444",
                          borderRadius: 999,
                          padding: "1px 8px",
                          fontSize: 12,
                        }}
                      >
                        {unread[r._id]}
                      </span>
                    )}
                  </button>
                )}
                {["pending", "accepted", "in_progress"].includes(r.status) && (
                  <button className="red" onClick={() => setStatus(r._id, "cancelled")}>Cancel</button>
                )}
              </div>
            </div>
          );
        })}

        {reviewing && (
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
            <div className="glass" style={{ width: "100%", maxWidth: 420, background: "#14142b" }}>
              <h3 style={{ marginTop: 0 }}>
                Rate{" "}
                <span className="grad-text">
                  {reviewing.receiver?._id === me.id ? reviewing.sender?.name : reviewing.receiver?.name}
                </span>
              </h3>
              {reviewError && <div className="error">{reviewError}</div>}
              <div style={{ fontSize: 36, margin: "8px 0 14px" }}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <span
                    key={n}
                    onClick={() => setStars(n)}
                    style={{ cursor: "pointer", color: n <= stars ? "#fbbf24" : "#4b5563" }}
                  >
                    ★
                  </span>
                ))}
              </div>
              <textarea
                rows={3}
                placeholder="Write a short review (optional)"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
              <button onClick={submitReview}>Submit review</button>
              <button className="gray" onClick={() => setReviewing(null)}>Cancel</button>
            </div>
          </div>
        )}

        {countering && (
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
            <div className="glass" style={{ width: "100%", maxWidth: 440, background: "#14142b" }}>
              <h3 style={{ marginTop: 0 }}>
                Counter-propose to{" "}
                <span className="grad-text">{countering.sender?.name}</span>
              </h3>
              <label className="muted">Skill you will teach:</label>
              <input
                value={counter.requestedSkill}
                onChange={(e) => setCounter({ ...counter, requestedSkill: e.target.value })}
              />
              <label className="muted">Skill you want to learn:</label>
              <input
                value={counter.offeredSkill}
                onChange={(e) => setCounter({ ...counter, offeredSkill: e.target.value })}
              />
              <label className="muted">New schedule:</label>
              <input
                placeholder="e.g. Sunday 4 PM"
                value={counter.proposedSchedule}
                onChange={(e) => setCounter({ ...counter, proposedSchedule: e.target.value })}
              />
              <textarea
                rows={2}
                placeholder="Message (optional)"
                value={counter.message}
                onChange={(e) => setCounter({ ...counter, message: e.target.value })}
              />
              <button onClick={submitCounter}>Send counter</button>
              <button className="gray" onClick={() => setCountering(null)}>Cancel</button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
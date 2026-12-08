import { useEffect, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/api";
import Navbar from "../components/Navbar";

export default function Chat() {
  const { id } = useParams();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const bottom = useRef(null);
  const me = JSON.parse(localStorage.getItem("user") || "{}");

  const load = async () => {
    try {
      const res = await api.get(`/messages/${id}`);
      setMessages(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Chat not available");
    }
  };

  useEffect(() => {
    load();
    const timer = setInterval(load, 3000);
    return () => clearInterval(timer);
  }, [id]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async () => {
    if (!text.trim()) return;
    try {
      await api.post(`/messages/${id}`, { text });
      setText("");
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not send");
    }
  };

  return (
    <>
      <Navbar />
      <div className="container">
        <Link to="/requests">← Back to requests</Link>
        <h1 className="grad-text">Chat</h1>
        {error && <div className="error">{error}</div>}

        <div className="glass" style={{ height: 380, overflowY: "auto" }}>
          {messages.length === 0 && <p className="muted">No messages yet. Say hi 👋</p>}
          {messages.map((m) => {
            const mine = m.sender?._id === me.id;
            return (
              <div key={m._id} className={mine ? "msg me" : "msg"}>
                <small className="muted" style={{ color: mine ? "#fff" : undefined }}>
                  {mine ? "You" : m.sender?.name}
                </small>
                <div>{m.text}</div>
              </div>
            );
          })}
          <div ref={bottom} />
        </div>

        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <input
            style={{ margin: 0 }}
            placeholder="Type a message..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
          />
          <button style={{ margin: 0 }} onClick={send}>Send</button>
        </div>
      </div>
    </>
  );
}
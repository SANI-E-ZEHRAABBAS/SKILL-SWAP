import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Skills from "./pages/Skills";
import Search from "./pages/Search";
import Matches from "./pages/Matches";
import Requests from "./pages/Requests";
import Chat from "./pages/Chat";
import Profile from "./pages/Profile";
import Dashboard from "./pages/Dashboard";
import Admin from "./pages/Admin";

const getUser = () => JSON.parse(localStorage.getItem("user") || "{}");

// Students only: admins are sent to the admin dashboard
const Private = ({ children }) => {
  if (!localStorage.getItem("token")) return <Navigate to="/login" />;
  if (getUser().role === "admin") return <Navigate to="/admin" />;
  return children;
};

// Admins only: students are sent to their dashboard
const AdminOnly = ({ children }) => {
  if (!localStorage.getItem("token")) return <Navigate to="/login" />;
  return getUser().role === "admin" ? children : <Navigate to="/dashboard" />;
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Private><Dashboard /></Private>} />
        <Route path="/skills" element={<Private><Skills /></Private>} />
        <Route path="/search" element={<Private><Search /></Private>} />
        <Route path="/matches" element={<Private><Matches /></Private>} />
        <Route path="/requests" element={<Private><Requests /></Private>} />
        <Route path="/chat/:id" element={<Private><Chat /></Private>} />
        <Route path="/profile" element={<Private><Profile /></Private>} />
        <Route path="/profile/:id" element={<Private><Profile /></Private>} />
        <Route path="/admin" element={<AdminOnly><Admin /></AdminOnly>} />
      </Routes>
    </BrowserRouter>
  );
}
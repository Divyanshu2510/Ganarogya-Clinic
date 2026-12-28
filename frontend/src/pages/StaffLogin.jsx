
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

export default function StaffLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const response = await api.post("/api/auth/login", {
        email,
        password
      });

      const role = response.data.role;

      if (!["superuser", "supervisor", "manager", "doctor"].includes(role)) {
        setError("This account is not a staff account.");
        return;
      }

      localStorage.setItem("access_token", response.data.access_token);
      localStorage.setItem("user_role", role);

      navigate(`/dashboard/${role}`);

    } catch (err) {
      setError(err.response?.data?.message || "Staff login failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">

        <Link to="/" className="back-link">← Home</Link>

        <h1>Staff Login</h1>
        <p className="muted">
          Authorized Ganarogya Clinic staff only.
        </p>

        <form onSubmit={handleLogin}>

          <label>Email Address</label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />

          <button disabled={loading}>
            {loading ? "Please wait..." : "Staff Login"}
          </button>

        </form>

        {error && <p className="error">{error}</p>}

        <div className="bottom-link">
          New clinic setup?
          <Link to="/staff-register"> First Superuser Setup</Link>
        </div>

      </div>
    </div>
  );
}


import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

export default function PatientLogin() {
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

      if (response.data.role !== "patient") {
        setError("Please use the Staff Login page.");
        return;
      }

      localStorage.setItem("access_token", response.data.access_token);
      localStorage.setItem("user_role", response.data.role);

      navigate("/patient-dashboard");

    } catch (err) {
      setError(err.response?.data?.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">

        <Link to="/" className="back-link">← Home</Link>

        <h1>Patient Login</h1>
        <p className="muted">Welcome back to Ganarogya Clinic.</p>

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
            {loading ? "Logging in..." : "Login"}
          </button>

        </form>

        {error && <p className="error">{error}</p>}

        <div className="bottom-link">
          New patient?
          <Link to="/patient-register"> Create Account</Link>
        </div>

      </div>
    </div>
  );
}

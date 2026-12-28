
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Lock, CheckCircle } from "lucide-react";
import api from "../services/api";

export default function CreatePassword() {
  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const passwordsMatch =
    password.length > 0 &&
    confirmPassword.length > 0 &&
    password === confirmPassword;

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!email) {
      setError("Email is missing. Please complete email verification again.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Password and Confirm Password do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/api/auth/create-password", {
        email: email,
        password: password,
        confirm_password: confirmPassword
      });

      setSuccess(
        response.data.message || "Password created successfully!"
      );

      setPassword("");
      setConfirmPassword("");

      setTimeout(() => {
        navigate("/patient-login");
      }, 1500);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to create password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">

        <Link to="/" className="back-link">
          ← Home
        </Link>

        <div className="password-heading">
          <Lock size={35} />

          <h1>Create Your Password</h1>

          <p className="muted">
            Create a secure password for your Ganarogya account.
          </p>

          <p className="email-display">{email}</p>
        </div>

        <form onSubmit={handleSubmit}>

          <label>New Password</label>

          <div className="password-input-wrapper">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter new password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />

            <button
              type="button"
              className="eye-button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          <label>Confirm Password</label>

          <div className="password-input-wrapper">
            <input
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              minLength={8}
              required
            />

            <button
              type="button"
              className="eye-button"
              onClick={() =>
                setShowConfirmPassword(!showConfirmPassword)
              }
              aria-label={
                showConfirmPassword
                  ? "Hide confirm password"
                  : "Show confirm password"
              }
            >
              {showConfirmPassword ? (
                <EyeOff size={20} />
              ) : (
                <Eye size={20} />
              )}
            </button>
          </div>

          {confirmPassword.length > 0 && (
            <p className={passwordsMatch ? "match-success" : "match-error"}>
              {passwordsMatch
                ? "✓ Passwords match"
                : "✕ Passwords do not match"}
            </p>
          )}

          <p className="password-hint">
            Password must contain at least 8 characters.
          </p>

          <button
            type="submit"
            disabled={
              loading ||
              !passwordsMatch ||
              password.length < 8
            }
          >
            {loading ? "Creating Password..." : "Create Password"}
          </button>

        </form>

        {success && (
          <div className="password-success">
            <CheckCircle size={20} />
            {success}
          </div>
        )}

        {error && <p className="error">{error}</p>}

      </div>
    </div>
  );
}

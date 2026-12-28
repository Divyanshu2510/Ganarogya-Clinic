
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CheckCircle, Mail, User, Phone } from "lucide-react";
import api from "../services/api";

// import { CheckCircle, Mail, User, Phone } from "lucide-react";

export default function PatientRegister() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    
    username: "",
    email: "",
    phone: ""
  });

  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [verified, setVerified] = useState(false);
  const [wait, setWait] = useState(0);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const emailValid =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());
  useEffect(() => {
    if (wait <= 0) return;

    const timer = setTimeout(() => {
      setWait(value => value - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [wait]);

  function updateField(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  }

  async function sendOTP(e) {
    e.preventDefault();

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await api.post("/api/auth/register", form);

      setOtpSent(true);
      setVerified(false);
      setMessage(response.data.message);
      setWait(60);

    } catch (err) {
      setError(err.response?.data?.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  }

  async function verifyOTP(e) {
    e.preventDefault();

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await api.post("/api/auth/verify-otp", {
        email: form.email,
        otp
      });

      if (response.data.email_verified === true) {
        setVerified(true);
        setMessage("Your email has been successfully verified.");
      } else {
        setError("Email verification was not successful.");
      }

    } catch (err) {
      setError(err.response?.data?.message || "Invalid OTP.");
    } finally {
      setLoading(false);
    }
  }

  async function resendOTP() {
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await api.post("/api/auth/resend-otp", {
        email: form.email
      });

      setMessage(response.data.message);
      setWait(60);
      setOtp("");

    } catch (err) {
      setError(err.response?.data?.message || "Unable to resend OTP.");
    } finally {
      setLoading(false);
    }
  }

  function continueToPassword() {
    navigate("/create-password", {
      state: { email: form.email }
    });
  }

  return (
    <div className="auth-page">
      <div className="auth-card">

        <Link to="/" className="back-link">← Home</Link>

        <h1>Create Patient Account</h1>
        <p className="muted">
          Register with your email address.
        </p>

        {!otpSent && (
          <form onSubmit={sendOTP}>

            <label>Username</label>
            <div className="field">
              <User size={18} />
              <input
                name="username"
                placeholder="Choose a unique username"
                value={form.username}
                onChange={updateField}
                required
              />
            </div>


<label>Email Address</label>

<div className={`field ${emailValid ? "email-verified" : ""}`}>
  <Mail size={18} />

  <input
    type="email"
    name="email"
    placeholder="Enter your email address"
    value={form.email}
    onChange={(e) => {
      setForm({
        ...form,
        email: e.target.value
      });

      setVerified(false);
      setOtpSent(false);
      setOtp("");
      setMessage("");
      setError("");
    }}
    required
  />

  {emailValid && (
    <CheckCircle
      size={23}
      className="green-tick"
    />
  )}
</div>

{emailValid && (
  <p className="email-verified-message">
    ✓ Valid email format
  </p>
)}


            <label>Phone Number (Optional)</label>
            <div className="field">
              <Phone size={18} />
              <input
                name="phone"
                placeholder="Enter phone number"
                value={form.phone}
                onChange={updateField}
              />
            </div>

            <button disabled={loading}>
              {loading ? "Please wait..." : "Create Account & Send OTP"}
            </button>

          </form>
        )}

        {otpSent && !verified && (
          <form onSubmit={verifyOTP}>

            <div className="email-info">
              <Mail size={20} />
              <span>{form.email}</span>
            </div>

            <label>Enter Email OTP</label>

            <input
              className="otp-field"
              value={otp}
              onChange={e => setOtp(e.target.value)}
              placeholder="Six-digit OTP"
              maxLength={6}
              inputMode="numeric"
              pattern="[0-9]{6}"
              required
            />

            <button disabled={loading}>
              {loading ? "Verifying..." : "Verify Email"}
            </button>

            <button
              type="button"
              className="secondary-button"
              disabled={loading || wait > 0}
              onClick={resendOTP}
            >
              {wait > 0 ? `Resend OTP in ${wait}s` : "Resend OTP"}
            </button>

          </form>
        )}

        {verified && (
          <div className="verified-panel">
            <CheckCircle size={58} color="#16a34a" />

            <h2>Email Verified!</h2>

            <p>
              Your email address has been verified successfully.
            </p>

            <button onClick={continueToPassword}>
              Continue to Create Password
            </button>
          </div>
        )}

        {message && <p className="success">{message}</p>}
        {error && <p className="error">{error}</p>}

        <div className="bottom-link">
          Already have an account?
          <Link to="/patient-login"> Login here</Link>
        </div>

      </div>
    </div>
  );
}

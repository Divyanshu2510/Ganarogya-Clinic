
import { Link } from "react-router-dom";
import {
  Activity,
  UserRound,
  ShieldCheck,
  ArrowRight
} from "lucide-react";

export default function Home() {
  return (
    <div className="home-page">

      <nav className="navbar">
        <Link to="/" className="brand">
          <Activity size={30} />
          Ganarogya
        </Link>

        <Link to="/staff-login" className="nav-link">
          Staff Portal
        </Link>
      </nav>

      <section className="hero">
        <div className="hero-content">
          <span className="eyebrow">
            SPORTS INJURY & PHYSIOTHERAPY CENTER
          </span>

          <h1>
            Your Recovery.
            <br />
            <span>Our Priority.</span>
          </h1>

          <p>
            Welcome to Ganarogya Clinic.
            Manage your appointments and physiotherapy journey
            through our online portal.
          </p>
        </div>

        <div className="portal-grid">

          <div className="portal-card">
            <UserRound size={36} />

            <h2>Patient Portal</h2>

            <p>
              Create your patient account or access
              your existing account.
            </p>

            <Link to="/patient-register" className="primary-link">
              Create Account <ArrowRight size={17} />
            </Link>

            <Link to="/patient-login" className="secondary-link">
              Already registered? Login
            </Link>
          </div>

          <div className="portal-card staff-card">
            <ShieldCheck size={36} />

            <h2>Staff Portal</h2>

            <p>
              Secure access for Superuser, Supervisor,
              Manager and Doctor.
            </p>

            <Link to="/staff-login" className="primary-link">
              Staff Login <ArrowRight size={17} />
            </Link>

            <Link to="/staff-register" className="secondary-link">
              First Superuser Setup
            </Link>
          </div>

        </div>
      </section>

      <footer>
        © {new Date().getFullYear()} Ganarogya Clinic.
        All rights reserved.
      </footer>

    </div>
  );
}

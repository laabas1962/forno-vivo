import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Flame } from "lucide-react";
import { loginUser } from "../services/authService";
import loginPhoto from "../components/3d/munupic/loginphoto.jpg";
import "./AuthPages.css";

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);
      await loginUser(email, password);
      navigate("/");
    } catch (err) {
      console.error(err.status, err.message);
      setError(err.message || "Unable to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-visual">
        <img src={loginPhoto} alt="Wood-fired Mexican style artisan pizza" />
        <div className="auth-visual-overlay">
          <span className="auth-visual-tag">🌶️ Fiesta Wood-Fired</span>
          <p className="auth-visual-caption">
            Fresh masa crust, roasted chili warmth, and melted Oaxaca-style cheese straight from our oven.
          </p>
        </div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-fiesta-strip" />

        <Link to="/" className="auth-back-btn">
          ← Back to Main Page
        </Link>

        <Link to="/" className="auth-emblem" title="Back to Forno Vivo">
          <Flame size={28} color="#B21236" fill="#B21236" />
        </Link>
        <span className="auth-emblem-label">Bienvenidos · Forno Vivo</span>

        <form onSubmit={handleSubmit} className="auth-form">
          <h1 className="auth-heading">Welcome back!</h1>
          <p className="auth-subheading">
            Sign in to continue your pizza experience.
          </p>

          <input
            className="auth-input"
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            className="auth-input"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && <p className="auth-error">{error}</p>}

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>

          <p className="auth-switch">
            Don&apos;t have an account? <Link to="/signup">Create Account</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Login;

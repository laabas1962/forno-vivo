import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Flame } from "lucide-react";
import { loginUser, resetPassword } from "../services/authService";
import loginPhoto from "../components/3d/munupic/loginphoto.jpg";
import "./AuthPages.css";

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setInfo("");

    try {
      setLoading(true);

      // CONNECT TO FIREBASE LOGIN
      const user = await loginUser(email, password);

      console.log("Logged in:", user.uid);
      navigate("/");
    } catch (err) {
      console.error(err.code, err.message);

      if (
        err.code === "auth/invalid-credential" ||
        err.code === "auth/wrong-password" ||
        err.code === "auth/user-not-found"
      ) {
        setError("Incorrect email or password.");
      } else {
        setError("Unable to sign in. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setError("");
    setInfo("");
    if (!email) {
      setError("Enter your email address above to reset your password.");
      return;
    }
    try {
      await resetPassword(email);
      setInfo("Password reset email sent! Check your inbox.");
    } catch (err) {
      console.error(err.code, err.message);
      setError("Could not send password reset email.");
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

          <div className="auth-aux-row">
            <button
              type="button"
              className="auth-text-btn"
              onClick={handleForgotPassword}
            >
              Forgot password?
            </button>
          </div>

          {error && <p className="auth-error">{error}</p>}
          {info && <p className="auth-success">{info}</p>}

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

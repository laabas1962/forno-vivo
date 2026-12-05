import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Flame } from "lucide-react";
import { registerUser } from "../services/authService";
import loginPhoto from "../components/3d/munupic/loginphoto.jpg";
import "./AuthPages.css";

function Signup() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState("female");
  const [address, setAddress] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!acceptedTerms) {
      setError("Please agree to the Terms of Service to create your account.");
      return;
    }

    try {
      setLoading(true);

      const user = await registerUser(name, email, password);

      console.log("Registered user:", user.uid);
      navigate("/");
    } catch (err) {
      console.error(err.code, err.message);

      if (err.code === "auth/email-already-in-use") {
        setError("This email is already registered. Try signing in instead.");
      } else if (err.code === "auth/weak-password") {
        setError("Password must be at least 6 characters.");
      } else if (err.code === "auth/invalid-email") {
        setError("Please enter a valid email address.");
      } else {
        setError("Unable to create account. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-visual">
        <img src={loginPhoto} alt="Artisan pizza with fresh herbs and spices" />
        <div className="auth-visual-overlay">
          <span className="auth-visual-tag">🌶️ Join the Fiesta</span>
          <p className="auth-visual-caption">
            Create your account for faster ordering, custom Mexican-inspired pies, and exclusive oven-fresh rewards.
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
          <h1 className="auth-heading">Create Your Account</h1>
          <p className="auth-subheading">
            Join us to enjoy faster ordering and exclusive offers.
          </p>

          <input
            className="auth-input"
            type="text"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <input
            className="auth-input"
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            className="auth-input"
            type="tel"
            placeholder="Phone Number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />

          <input
            className="auth-input"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <div className="auth-row-split">
            <input
              className="auth-input"
              type="date"
              aria-label="Date of Birth"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
            />

            <div className="auth-gender-group" role="radiogroup" aria-label="Gender">
              {["male", "female"].map((option) => (
                <label key={option} className="auth-gender-option">
                  <input
                    type="radio"
                    name="gender"
                    value={option}
                    checked={gender === option}
                    onChange={(e) => setGender(e.target.value)}
                  />
                  <span style={{ textTransform: "capitalize" }}>{option}</span>
                </label>
              ))}
            </div>
          </div>

          <input
            className="auth-input"
            type="text"
            placeholder="Full Address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />

          <input
            className="auth-input"
            type="text"
            placeholder="Postal Code"
            value={postalCode}
            onChange={(e) => setPostalCode(e.target.value)}
          />

          <label className="auth-terms">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
            />
            <span>
              I agree to the <strong>Terms of Service</strong>.
            </span>
          </label>

          {error && <p className="auth-error">{error}</p>}

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? "Creating Account..." : "CREATE ACCOUNT"}
          </button>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign In</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Signup;


import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Film,
  User,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowLeft,
  LoaderCircle,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import "../styles/CustomerRegister.css";

function CustomerRegister() {
  const navigate = useNavigate();
  const { register, isAuthenticated, isCustomer } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    if (password.length < 12 || password.length > 72) {
      setError("Password must contain 12 to 72 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await register(name.trim(), email.trim(), password);

      navigate("/", { replace: true });

    } catch (err) {
      setError(
        err.message || "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (isAuthenticated) {
    return (
      <div className="register-redirect">
        <p>
          You are already signed in as {isCustomer ? "a customer" : "an administrator"}.
        </p>
        <Link to="/">Continue</Link>
      </div>
    );
  }

  return (
    <main className="customer-register-page">

      <section className="customer-register-card">

        <Link to="/" className="register-back">
          <ArrowLeft size={19} />
          Back to Movies
        </Link>

        <div className="register-brand">
          <div className="register-logo">
            <Film size={27} />
          </div>

          <h1>
            NEON<span>TIX</span>
          </h1>
        </div>

        <div className="register-heading">
          <span>JOIN NEONTIX</span>
          <h2>Create Account</h2>
          <p>
            Create your account and enjoy your cinema experience.
          </p>
        </div>

        <form
          className="customer-register-form"
          onSubmit={handleSubmit}
        >

          {/* Name */}
          <div className="register-field">
            <label htmlFor="register-name">
              Full Name
            </label>

            <div className="register-input">
              <User size={18} />

              <input
                id="register-name"
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={100}
                autoComplete="name"
                required
              />
            </div>
          </div>

          {/* Email */}
          <div className="register-field">
            <label htmlFor="register-email">
              Email Address
            </label>

            <div className="register-input">
              <Mail size={18} />

              <input
                id="register-email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                maxLength={150}
                autoComplete="email"
                required
              />
            </div>
          </div>

          {/* Password */}
          <div className="register-field">
            <label htmlFor="register-password">
              Password
            </label>

            <div className="register-input">
              <LockKeyhole size={18} />

              <input
                id="register-password"
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="new-password"
                required
              />

              <button
                type="button"
                className="register-password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>

            <small>Use 12–72 characters.</small>
          </div>

          {/* Confirm Password */}
          <div className="register-field">
            <label htmlFor="register-confirm-password">
              Confirm Password
            </label>

            <div className="register-input">
              <LockKeyhole size={18} />

              <input
                id="register-confirm-password"
                type={showPassword ? "text" : "password"}
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(event) =>
                  setConfirmPassword(event.target.value)
                }
                autoComplete="new-password"
                required
              />
            </div>
          </div>

          {error && (
            <div className="register-error">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="register-submit-button"
            disabled={loading}
          >
            {loading ? (
              <>
                <LoaderCircle size={18} className="register-spinner" />
                Creating Account...
              </>
            ) : (
              "Create Account"
            )}
          </button>

        </form>

        <div className="register-login-link">
          Already have an account?
          {" "}
          <Link to="/login">Sign In</Link>
        </div>

        <div className="register-footer">
          <LockKeyhole size={14} />
          Your account is securely protected.
        </div>

      </section>

    </main>
  );
}

export default CustomerRegister;


import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Film,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowLeft,
  LoaderCircle,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import "../styles/CustomerLogin.css";

function CustomerLogin() {
  const navigate = useNavigate();

  const {
    customerLogin,
    isAuthenticated,
    isAdmin,
    isCustomer,
  } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setLoading(true);
      setError("");

      await customerLogin(email.trim(), password);

      navigate("/", { replace: true });

    } catch (err) {
      setError(
        err.message || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (isAuthenticated) {
    return (
      <div className="customer-login-redirect">
        <p>
          {isCustomer
            ? "You are already signed in."
            : isAdmin
            ? "You are signed in as an administrator."
            : "You are already signed in."}
        </p>

        <Link to={isAdmin ? "/admin/movies" : "/"}>
          Continue
        </Link>
      </div>
    );
  }

  return (
    <main className="customer-login-page">

      <section className="customer-login-card">

        <Link to="/" className="customer-login-back">
          <ArrowLeft size={19} />
          Back to Movies
        </Link>

        <div className="customer-login-brand">

          <div className="customer-login-logo">
            <Film size={27} />
          </div>

          <h1>
            NEON<span>TIX</span>
          </h1>

        </div>

        <div className="customer-login-heading">
          <span>WELCOME TO NEONTIX</span>

          <h2>Welcome Back</h2>

          <p>
            Sign in to continue your movie booking experience.
          </p>
        </div>

        <form
          className="customer-login-form"
          onSubmit={handleSubmit}
        >

          {/* Email */}
          <div className="customer-login-field">

            <label htmlFor="customer-email">
              Email Address
            </label>

            <div className="customer-login-input">
              <Mail size={18} />

              <input
                id="customer-email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="username"
                required
              />
            </div>

          </div>

          {/* Password */}
          <div className="customer-login-field">

            <label htmlFor="customer-password">
              Password
            </label>

            <div className="customer-login-input">
              <LockKeyhole size={18} />

              <input
                id="customer-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="customer-password-toggle"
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

          </div>

          {error && (
            <div className="customer-login-error">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="customer-login-button"
            disabled={loading}
          >
            {loading ? (
              <>
                <LoaderCircle
                  size={18}
                  className="customer-login-spinner"
                />
                Signing in...
              </>
            ) : (
              "Sign In"
            )}
          </button>

        </form>

        <div className="customer-login-register">
          Don't have an account?
          {" "}
          <Link to="/register">Create Account</Link>
        </div>

        <div className="customer-login-admin">
          Are you an administrator?
          {" "}
          <Link to="/admin/login">Admin Login</Link>
        </div>

        <div className="customer-login-footer">
          <LockKeyhole size={14} />
          Secure Customer Login
        </div>

      </section>

    </main>
  );
}

export default CustomerLogin;

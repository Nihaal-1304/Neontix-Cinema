
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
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
import "../styles/AdminLogin.css";

function AdminLogin() {
  const navigate = useNavigate();
  const { login, isAuthenticated, isAdmin } = useAuth();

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

      await login(email.trim(), password);

      navigate("/admin/movies", { replace: true });

    } catch (err) {
      setError(err.message || "Unable to login. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (isAuthenticated && isAdmin) {
    navigate("/admin/movies", { replace: true });
    return null;
  }

  return (
    <main className="admin-login-page">

      <section className="admin-login-card">

        <Link to="/" className="admin-login-back">
          <ArrowLeft size={19} />
          Back to Movies
        </Link>

        <div className="admin-login-brand">
          <div className="admin-login-logo">
            <Film size={27} />
          </div>

          <h1>
            NEON<span>TIX</span>
          </h1>
        </div>

        <div className="admin-login-heading">
          <span>ADMINISTRATION</span>
          <h2>Welcome Back</h2>
          <p>Sign in to manage your movie collection.</p>
        </div>

        <form
          className="admin-login-form"
          onSubmit={handleSubmit}
        >

          <div className="admin-login-field">

            <label htmlFor="admin-email">
              Email Address
            </label>

            <div className="admin-login-input">
              <Mail size={18} />

              <input
                id="admin-email"
                type="email"
                placeholder="Enter your admin email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="username"
                required
              />
            </div>

          </div>

          <div className="admin-login-field">

            <label htmlFor="admin-password">
              Password
            </label>

            <div className="admin-login-input">
              <LockKeyhole size={18} />

              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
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
            <div className="admin-login-error">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="admin-login-button"
            disabled={loading}
          >
            {loading ? (
              <>
                <LoaderCircle size={18} className="login-spinner" />
                Signing in...
              </>
            ) : (
              "Sign In"
            )}
          </button>

        </form>

        <div className="admin-login-footer">
          <LockKeyhole size={14} />
          Secure Administrator Access
        </div>

      </section>

    </main>
  );
}

export default AdminLogin;

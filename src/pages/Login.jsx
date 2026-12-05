import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { api, getErrorMessage } from "../api.js";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (sessionStorage.getItem("portfolio_token")) return <Navigate to="/dashboard" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/auth/signin", { email, password });
      if (!data.success || !data.data) throw new Error(data.message || "Sign in failed.");
      sessionStorage.setItem("portfolio_token", data.data);
      navigate("/dashboard", { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-orb auth-orb-one" />
      <div className="auth-orb auth-orb-two" />
      <header className="auth-header">
        <Link className="wordmark" to="/">M<span>.</span></Link>
        <Link className="back-link" to="/">Back to portfolio <span>↗</span></Link>
      </header>
      <section className="login-card">
        <div className="login-mark">M<span>.</span></div>
        <p className="eyebrow"><span className="eyebrow-line" /> PRIVATE WORKSPACE</p>
        <h1>Welcome <span>back.</span></h1>
        <p className="login-intro">Sign in to manage your portfolio and projects.</p>
        <form className="login-form" onSubmit={handleSubmit}>
          <label htmlFor="email">Email address</label>
          <input id="email" type="email" autoComplete="username" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} required />
          <label htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(event) => setPassword(event.target.value)} required />
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="primary-button login-submit" type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign in"} <span>→</span>
          </button>
        </form>
        <p className="login-footnote"><span>●</span> Secure sign-in to your admin workspace</p>
      </section>
      <p className="auth-caption">PERSONAL PORTFOLIO · ADMIN ACCESS</p>
    </main>
  );
}

import { useState } from "react";
import api from "../../api/axios";
import "./Login.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const login = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await api.post("/auth/login", { email, password });
      localStorage.setItem("token", res.data.token);
      window.location.href =
        res.data.role === "admin" ? "/admin" : "/employee";
    } catch (err) {
      setError("Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="crm-login-wrapper">
      <div className="crm-login-card">
        <h2>CRM Login</h2>
        <p className="subtitle">Sign in to your dashboard</p>

        {error && <div className="error-popup">{error}</div>}

        <div className="input-group">
          <label>Email</label>
          <input
            type="email"
            placeholder="you@company.com"
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="input-group">
          <label>Password</label>
          <input
            type="password"
            placeholder="••••••••"
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button onClick={login} disabled={loading}>
          {loading ? "Signing in..." : "Login"}
        </button>

        <p className="footer-text">© 2026 CRM System</p>
      </div>
    </div>
  );
}

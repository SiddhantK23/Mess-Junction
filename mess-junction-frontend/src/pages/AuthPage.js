import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

export default function AuthPage() {
  const [mode, setMode] = useState("login");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "student", phone: "" });
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();

    // Validate before setting loading
    if (mode === "register" && !form.name.trim()) {
      toast.error("Full name is required");
      return;
    }
    if (!form.email.trim()) {
      toast.error("Email is required");
      return;
    }
    if (!form.password || form.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    try {
      if (mode === "login") {
        const user = await login(form.email.trim(), form.password);
        toast.success(`Welcome back, ${user.name}!`);
        navigate("/dashboard");
      } else {
        const user = await register({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          role: form.role,
          phone: form.phone.trim() || undefined,
        });
        toast.success(`Welcome to Mess Junction, ${user.name}!`);
        navigate("/dashboard");
      }
    } catch (err) {
      let msg = "Something went wrong";
      if (err.message === "Network Error" || err.code === "ERR_NETWORK") {
        msg = "Cannot reach the server — make sure the backend is running on port 5000";
      } else if (err.response?.data?.message) {
        msg = err.response.data.message;
      } else if (err.message) {
        msg = err.message;
      }
      toast.error(msg, { duration: 5000 });
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setMode(m => m === "login" ? "register" : "login");
    setForm({ name: "", email: "", password: "", role: "student", phone: "" });
  };

  return (
    <div className="auth-wrap">
      <div className="auth-panel">
        <div style={{ marginBottom: 40 }}>
          <div style={{ fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 800, letterSpacing: -0.5, marginBottom: 4 }}>
            Mess<span style={{ color: "var(--accent)" }}>·</span>Junction
          </div>
          <div style={{ color: "var(--text3)", fontSize: 12, textTransform: "uppercase", letterSpacing: 2 }}>
            Meal Subscription Platform
          </div>
        </div>

        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 32, fontWeight: 700, letterSpacing: -1, marginBottom: 8 }}>
          {mode === "login" ? "Sign in" : "Create account"}
        </h1>
        <p style={{ color: "var(--text2)", fontSize: 14, marginBottom: 32 }}>
          {mode === "login" ? "Welcome back — your meals are waiting." : "Join Mess Junction today."}
        </p>

        <form onSubmit={submit} noValidate>
          {mode === "register" && (
            <>
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input
                  className="form-input"
                  name="name"
                  value={form.name}
                  onChange={handle}
                  placeholder="Your full name"
                  autoComplete="name"
                />
              </div>
              <div className="form-group">
                <label className="form-label">I am a</label>
                <select className="form-select" name="role" value={form.role} onChange={handle}>
                  <option value="student">Student</option>
                  <option value="admin">Mess Admin</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Phone (optional)</label>
                <input
                  className="form-input"
                  name="phone"
                  value={form.phone}
                  onChange={handle}
                  placeholder="+91 98765 43210"
                  autoComplete="tel"
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label className="form-label">Email *</label>
            <input
              className="form-input"
              type="email"
              name="email"
              value={form.email}
              onChange={handle}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </div>
          <div className="form-group">
            <label className="form-label">
              Password *{" "}
              <span style={{ color: "var(--text3)", fontWeight: 400 }}>(min. 6 characters)</span>
            </label>
            <input
              className="form-input"
              type="password"
              name="password"
              value={form.password}
              onChange={handle}
              placeholder="••••••••"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
            />
          </div>

          <button
            className="btn btn-primary btn-full btn-lg"
            type="submit"
            disabled={loading}
            style={{ marginTop: 8 }}
          >
            {loading ? "Please wait…" : mode === "login" ? "Sign In →" : "Create Account →"}
          </button>
        </form>

        <div style={{ marginTop: 24, textAlign: "center", fontSize: 14, color: "var(--text3)" }}>
          {mode === "login" ? "Don't have an account?" : "Already have an account?"}{" "}
          <span onClick={switchMode} style={{ color: "var(--accent)", cursor: "pointer", fontWeight: 500 }}>
            {mode === "login" ? "Sign up" : "Sign in"}
          </span>
        </div>

        <div style={{ marginTop: 28, padding: "12px 14px", background: "var(--bg3)", borderRadius: 8, fontSize: 12, color: "var(--text3)", lineHeight: 1.8, borderLeft: "3px solid var(--accent)" }}>
          <strong style={{ color: "var(--text2)" }}>Before signing up, make sure:</strong><br />
          1. Backend is running on <code style={{ color: "var(--accent)" }}>http://localhost:5000</code><br />
          2. Your backend <code style={{ color: "var(--accent)" }}>.env</code> has <code style={{ color: "var(--accent)" }}>JWT_SECRET</code> set<br />
          3. MySQL is running and <code style={{ color: "var(--accent)" }}>schema.sql</code> was imported
        </div>
      </div>

      <div className="auth-visual">
        <div className="auth-big-logo">MJ</div>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🍱</div>
          <div className="auth-tagline">
            Subscribe to your favourite mess, plan your meals, and never miss a bite.
          </div>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 24, flexWrap: "wrap" }}>
            {["Meal Plans", "Daily Menu", "Leave Tracking", "Feedback"].map(t => (
              <span key={t} className="badge badge-orange">{t}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

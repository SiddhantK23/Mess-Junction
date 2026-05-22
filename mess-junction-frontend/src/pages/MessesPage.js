import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { messAPI, mealPlanAPI, subscriptionAPI } from "../services/api";
import toast from "react-hot-toast";

function SubscribeModal({ mess, onClose }) {
  const [plans, setPlans] = useState([]);
  const [selected, setSelected] = useState(null);
  const [startDate, setStartDate] = useState(new Date().toISOString().split("T")[0]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    mealPlanAPI.getAll(mess.id).then(r => setPlans(r.data.data));
  }, [mess.id]);

  const subscribe = async () => {
    if (!selected) return toast.error("Please select a plan");
    setLoading(true);
    try {
      await subscriptionAPI.subscribe({ meal_plan_id: selected, start_date: startDate });
      toast.success("Subscribed successfully! 🎉");
      onClose(true);
    } catch (err) {
      toast.error(err.response?.data?.message || "Subscription failed");
    } finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-title">Subscribe to {mess.name}</div>

        <div className="form-group">
          <label className="form-label">Start Date</label>
          <input type="date" className="form-input" value={startDate} min={new Date().toISOString().split("T")[0]} onChange={e => setStartDate(e.target.value)} />
        </div>

        <div className="form-group">
          <label className="form-label">Choose a Plan</label>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 8 }}>
            {plans.map(plan => (
              <div
                key={plan.id}
                onClick={() => setSelected(plan.id)}
                style={{
                  padding: "14px 16px",
                  border: `1px solid ${selected === plan.id ? "var(--accent)" : "var(--border)"}`,
                  borderRadius: "var(--radius-sm)",
                  cursor: "pointer",
                  background: selected === plan.id ? "var(--accent-bg)" : "var(--bg3)",
                  transition: "all 0.15s ease",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontWeight: 600, color: "var(--text)", fontSize: 15 }}>{plan.name}</div>
                    <div style={{ fontSize: 12, color: "var(--text3)", marginTop: 2 }}>
                      {plan.duration_days} days ·{" "}
                      {[plan.includes_breakfast && "B", plan.includes_lunch && "L", plan.includes_dinner && "D"].filter(Boolean).join(" + ")}
                    </div>
                  </div>
                  <div style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 700, color: selected === plan.id ? "var(--accent)" : "var(--text)" }}>
                    ₹{Number(plan.price).toLocaleString()}
                  </div>
                </div>
              </div>
            ))}
            {plans.length === 0 && <div style={{ color: "var(--text3)", fontSize: 14 }}>No plans available for this mess.</div>}
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={() => onClose()}>Cancel</button>
          <button className="btn btn-primary" onClick={subscribe} disabled={loading || !selected}>
            {loading ? "Processing…" : "Subscribe →"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function MessesPage() {
  const [messes, setMesses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [subscribeTarget, setSubscribeTarget] = useState(null);
  const navigate = useNavigate();

  const load = () => {
    messAPI.getAll().then(r => setMesses(r.data.data)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const filtered = messes.filter(m =>
    m.name.toLowerCase().includes(search.toLowerCase()) ||
    m.location?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div>
            <div className="page-title">Browse Messes</div>
            <div className="page-subtitle">Find and subscribe to a meal plan that suits you</div>
          </div>
          <input
            className="form-input"
            style={{ width: 240 }}
            placeholder="Search by name or location…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="page-body">
        {loading ? <div className="spinner" /> : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🏠</div>
            <div className="empty-title">No messes found</div>
            <div className="empty-desc">Try a different search term</div>
          </div>
        ) : (
          <div className="grid-auto">
            {filtered.map(mess => (
              <div key={mess.id} className="mess-card">
                <div className="mess-card-banner">
                  <div style={{ fontSize: 56, filter: "grayscale(0.2)" }}>🍛</div>
                  {mess.avg_rating && (
                    <div style={{ position: "absolute", top: 12, right: 12, background: "var(--yellow-bg)", border: "1px solid var(--yellow)", borderRadius: 100, padding: "3px 10px", fontSize: 12, color: "var(--yellow)", fontWeight: 700 }}>
                      ★ {Number(mess.avg_rating).toFixed(1)}
                    </div>
                  )}
                </div>
                <div className="mess-card-body">
                  <div className="mess-card-name">{mess.name}</div>
                  <div className="mess-card-location">📍 {mess.location || "Location not set"}</div>
                  {mess.description && (
                    <div style={{ fontSize: 13, color: "var(--text3)", marginBottom: 12, lineHeight: 1.5, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                      {mess.description}
                    </div>
                  )}
                  <div className="mess-card-footer">
                    <div style={{ fontSize: 13, color: "var(--text3)" }}>{mess.total_reviews || 0} reviews</div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/messes/${mess.id}`)}>View</button>
                      <button className="btn btn-primary btn-sm" onClick={() => setSubscribeTarget(mess)}>Subscribe</button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {subscribeTarget && (
        <SubscribeModal
          mess={subscribeTarget}
          onClose={(refresh) => { setSubscribeTarget(null); if (refresh) load(); }}
        />
      )}
    </div>
  );
}

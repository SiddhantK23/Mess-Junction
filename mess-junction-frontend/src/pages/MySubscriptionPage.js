import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { subscriptionAPI } from "../services/api";
import toast from "react-hot-toast";

export default function MySubscriptionPage() {
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const load = () => {
    subscriptionAPI.getMine()
      .then(r => setSubs(r.data.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const cancel = async (id) => {
    if (!window.confirm("Cancel this subscription?")) return;
    try {
      await subscriptionAPI.cancel(id);
      toast.success("Subscription cancelled");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to cancel");
    }
  };

  const statusBadge = (s) => {
    const map = { active: "green", paused: "yellow", cancelled: "red", expired: "blue" };
    return <span className={`badge badge-${map[s] || "blue"}`}>{s}</span>;
  };

  const payBadge = (s) => {
    const map = { paid: "green", pending: "yellow", failed: "red", refunded: "blue" };
    return <span className={`badge badge-${map[s] || "blue"}`}>{s}</span>;
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title">My Subscriptions</div>
        <div className="page-subtitle">Track all your meal plan subscriptions</div>
      </div>
      <div className="page-body">
        {loading ? <div className="spinner" /> : subs.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <div className="empty-title">No subscriptions yet</div>
            <div className="empty-desc">Subscribe to a mess to get started</div>
            <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate("/messes")}>Browse Messes →</button>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {subs.map(sub => {
              const daysLeft = Math.max(0, Math.ceil((new Date(sub.end_date) - new Date()) / 86400000));
              const progress = Math.max(5, (daysLeft / sub.duration_days) * 100);
              return (
                <div key={sub.id} className="card">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
                    <div>
                      <div style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 700, color: "var(--text)", marginBottom: 4 }}>{sub.plan_name}</div>
                      <div style={{ fontSize: 14, color: "var(--text2)" }}>🏠 {sub.mess_name} · 📍 {sub.location}</div>
                    </div>
                    <div style={{ display: "flex", gap: 8, flexDirection: "column", alignItems: "flex-end" }}>
                      {statusBadge(sub.status)}
                      {payBadge(sub.payment_status)}
                    </div>
                  </div>

                  <div className="grid-2" style={{ marginBottom: 16 }}>
                    <div style={{ background: "var(--bg3)", borderRadius: 8, padding: "12px 16px" }}>
                      <div style={{ fontSize: 11, color: "var(--text3)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>Start Date</div>
                      <div style={{ fontWeight: 500 }}>{new Date(sub.start_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</div>
                    </div>
                    <div style={{ background: "var(--bg3)", borderRadius: 8, padding: "12px 16px" }}>
                      <div style={{ fontSize: 11, color: "var(--text3)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>End Date</div>
                      <div style={{ fontWeight: 500 }}>{new Date(sub.end_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</div>
                    </div>
                    <div style={{ background: "var(--bg3)", borderRadius: 8, padding: "12px 16px" }}>
                      <div style={{ fontSize: 11, color: "var(--text3)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>Amount Paid</div>
                      <div style={{ fontWeight: 500, fontFamily: "var(--font-display)", fontSize: 18 }}>₹{Number(sub.total_amount).toLocaleString()}</div>
                    </div>
                    <div style={{ background: "var(--bg3)", borderRadius: 8, padding: "12px 16px" }}>
                      <div style={{ fontSize: 11, color: "var(--text3)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>Days Left</div>
                      <div style={{ fontWeight: 500, fontFamily: "var(--font-display)", fontSize: 18, color: daysLeft < 5 ? "var(--red)" : "var(--green)" }}>{daysLeft}</div>
                    </div>
                  </div>

                  {sub.status === "active" && (
                    <>
                      <div style={{ marginBottom: 16 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 12, color: "var(--text3)" }}>
                          <span>Progress</span>
                          <span>{daysLeft} days remaining</span>
                        </div>
                        <div style={{ background: "var(--bg3)", borderRadius: 8, height: 6, overflow: "hidden" }}>
                          <div style={{ width: `${progress}%`, height: "100%", background: daysLeft < 5 ? "var(--red)" : "var(--accent)", borderRadius: 8 }} />
                        </div>
                      </div>
                      <button className="btn btn-danger btn-sm" onClick={() => cancel(sub.id)}>Cancel Subscription</button>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

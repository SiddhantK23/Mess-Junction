import { useState, useEffect } from "react";
import { leaveAPI, subscriptionAPI } from "../services/api";
import toast from "react-hot-toast";

export default function LeavePage() {
  const [leaves, setLeaves] = useState([]);
  const [activeSub, setActiveSub] = useState(null);
  const [form, setForm] = useState({ leave_date: "", meal_type: "all", reason: "" });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    const [leavesRes, subsRes] = await Promise.all([leaveAPI.getMine(), subscriptionAPI.getMine()]);
    setLeaves(leavesRes.data.data);
    setActiveSub(subsRes.data.data.find(s => s.status === "active") || null);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (!activeSub) return toast.error("No active subscription");
    if (!form.leave_date) return toast.error("Please select a date");
    setSubmitting(true);
    try {
      await leaveAPI.request({ subscription_id: activeSub.id, ...form });
      toast.success("Leave request submitted!");
      setForm({ leave_date: "", meal_type: "all", reason: "" });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Request failed");
    } finally { setSubmitting(false); }
  };

  const statusBadge = (s) => {
    const map = { approved: "green", rejected: "red", pending: "yellow" };
    return <span className={`badge badge-${map[s]}`}>{s}</span>;
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Meal Leave</div>
        <div className="page-subtitle">Request to skip meals from your subscription</div>
      </div>
      <div className="page-body">
        <div className="grid-2" style={{ alignItems: "start" }}>
          <div className="card">
            <div className="section-title">Request a Leave</div>
            {!activeSub ? (
              <div className="alert alert-info">You need an active subscription to request leave.</div>
            ) : (
              <form onSubmit={submit}>
                <div className="form-group">
                  <label className="form-label">Leave Date</label>
                  <input type="date" className="form-input" value={form.leave_date}
                    min={new Date(Date.now() + 86400000).toISOString().split("T")[0]}
                    onChange={e => setForm(f => ({ ...f, leave_date: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Meal Type</label>
                  <select className="form-select" value={form.meal_type} onChange={e => setForm(f => ({ ...f, meal_type: e.target.value }))}>
                    <option value="all">All Meals</option>
                    <option value="breakfast">Breakfast Only</option>
                    <option value="lunch">Lunch Only</option>
                    <option value="dinner">Dinner Only</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Reason (optional)</label>
                  <input className="form-input" placeholder="Going home, sick, etc." value={form.reason} onChange={e => setForm(f => ({ ...f, reason: e.target.value }))} />
                </div>
                <button className="btn btn-primary btn-full" type="submit" disabled={submitting}>
                  {submitting ? "Submitting…" : "Submit Leave Request"}
                </button>
              </form>
            )}
          </div>

          <div className="card">
            <div className="section-title">My Leave History</div>
            {loading ? <div className="spinner" style={{ margin: "20px auto" }} /> : leaves.length === 0 ? (
              <div className="empty-state" style={{ padding: "20px 0" }}>
                <div className="empty-desc">No leave requests yet</div>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {leaves.map(l => (
                  <div key={l.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: "1px solid var(--border)" }}>
                    <div>
                      <div style={{ fontWeight: 500, color: "var(--text)", fontSize: 14 }}>
                        {new Date(l.leave_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </div>
                      <div style={{ fontSize: 12, color: "var(--text3)", marginTop: 2 }}>
                        {l.meal_type} · {l.reason || "No reason given"}
                      </div>
                    </div>
                    {statusBadge(l.status)}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

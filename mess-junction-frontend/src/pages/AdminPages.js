import { useState, useEffect } from "react";
import { mealPlanAPI, messAPI, subscriptionAPI, leaveAPI, feedbackAPI } from "../services/api";
import toast from "react-hot-toast";

// ─── Shared hook: get admin's mess ───────────────────────
function useMyMess() {
  const [mess, setMess] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    messAPI.getMyMess()
      .then(r => setMess(r.data.data))
      .finally(() => setLoading(false));
  }, []);
  return { mess, loading, setMess };
}

// ─── No Mess Banner ──────────────────────────────────────
function NoMessBanner() {
  return (
    <div className="alert alert-info" style={{ marginBottom: 24 }}>
      You haven't created your mess yet. Go to{" "}
      <a href="/my-mess" style={{ color: "var(--blue)", fontWeight: 600, textDecoration: "underline" }}>
        My Mess
      </a>{" "}
      to set it up first.
    </div>
  );
}

// ════════════════════════════════════════════════════════
// MEAL PLANS ADMIN PAGE
// ════════════════════════════════════════════════════════
export function MealPlansAdminPage() {
  const { mess, loading: messLoading } = useMyMess();
  const [plans, setPlans] = useState([]);
  const [modal, setModal] = useState(null); // null | "new" | planId
  const [form, setForm] = useState({
    name: "", description: "", duration_days: 30, price: "",
    meals_per_day: 3, includes_breakfast: true, includes_lunch: true, includes_dinner: true,
  });
  const [saving, setSaving] = useState(false);

  const loadPlans = () => {
    if (!mess) return;
    mealPlanAPI.getAll(mess.id).then(r => setPlans(r.data.data));
  };

  useEffect(() => { loadPlans(); }, [mess]);

  const openNew = () => {
    setForm({ name: "", description: "", duration_days: 30, price: "", meals_per_day: 3, includes_breakfast: true, includes_lunch: true, includes_dinner: true });
    setModal("new");
  };

  const openEdit = (plan) => {
    setForm({ ...plan });
    setModal(plan.id);
  };

  const save = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price) return toast.error("Name and price are required");
    setSaving(true);
    try {
      if (modal === "new") {
        await mealPlanAPI.create({ ...form, mess_id: mess.id });
        toast.success("Plan created!");
      } else {
        await mealPlanAPI.update(modal, form);
        toast.success("Plan updated!");
      }
      setModal(null);
      loadPlans();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save plan");
    } finally { setSaving(false); }
  };

  const deactivate = async (id) => {
    if (!window.confirm("Deactivate this plan? Students with active subscriptions won't be affected.")) return;
    try {
      await mealPlanAPI.delete(id);
      toast.success("Plan deactivated");
      loadPlans();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed");
    }
  };

  if (messLoading) return <div className="page-body"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div>
            <div className="page-title">Meal Plans</div>
            <div className="page-subtitle">Create and manage subscription plans for your mess</div>
          </div>
          {mess && <button className="btn btn-primary" onClick={openNew}>+ New Plan</button>}
        </div>
      </div>

      <div className="page-body">
        {!mess && <NoMessBanner />}

        {mess && plans.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <div className="empty-title">No meal plans yet</div>
            <div className="empty-desc">Create your first plan so students can subscribe</div>
            <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={openNew}>Create First Plan →</button>
          </div>
        )}

        <div className="grid-auto">
          {plans.map(plan => (
            <div key={plan.id} className="plan-card" style={{ opacity: plan.is_active ? 1 : 0.5 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                <span className={`badge ${plan.is_active ? "badge-green" : "badge-red"}`}>
                  {plan.is_active ? "Active" : "Inactive"}
                </span>
                <span className="badge badge-blue">{plan.duration_days} days</span>
              </div>
              <div style={{ fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 700, marginBottom: 4, color: "var(--text)" }}>
                {plan.name}
              </div>
              {plan.description && (
                <div style={{ fontSize: 13, color: "var(--text3)", marginBottom: 12, lineHeight: 1.5 }}>{plan.description}</div>
              )}
              <div className="plan-price">₹{Number(plan.price).toLocaleString()} <span>/ {plan.duration_days} days</span></div>
              <hr className="divider" />
              {[
                plan.includes_breakfast && "🌅 Breakfast",
                plan.includes_lunch && "☀️ Lunch",
                plan.includes_dinner && "🌙 Dinner",
              ].filter(Boolean).map(m => (
                <div key={m} className="plan-feature"><span className="check">✓</span>{m}</div>
              ))}
              <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
                <button className="btn btn-ghost btn-sm" onClick={() => openEdit(plan)}>Edit</button>
                {plan.is_active && (
                  <button className="btn btn-danger btn-sm" onClick={() => deactivate(plan.id)}>Deactivate</button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(null)}>
          <div className="modal" style={{ maxWidth: 520 }}>
            <div className="modal-title">{modal === "new" ? "New Meal Plan" : "Edit Plan"}</div>
            <form onSubmit={save}>
              <div className="form-group">
                <label className="form-label">Plan Name *</label>
                <input className="form-input" value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Monthly Full Board" />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Duration (days) *</label>
                  <input type="number" className="form-input" value={form.duration_days} min={1}
                    onChange={e => setForm(f => ({ ...f, duration_days: Number(e.target.value) }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Price (₹) *</label>
                  <input type="number" className="form-input" value={form.price}
                    onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                    placeholder="3000" min={0} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Includes</label>
                <div style={{ display: "flex", gap: 20, marginTop: 8 }}>
                  {[["includes_breakfast", "Breakfast"], ["includes_lunch", "Lunch"], ["includes_dinner", "Dinner"]].map(([key, label]) => (
                    <label key={key} style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 14, color: "var(--text2)" }}>
                      <input type="checkbox" checked={form[key]}
                        onChange={e => setForm(f => ({ ...f, [key]: e.target.checked }))} />
                      {label}
                    </label>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="form-input" rows={2} value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="Optional details about this plan" />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? "Saving…" : "Save Plan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ════════════════════════════════════════════════════════
// SUBSCRIPTIONS ADMIN PAGE
// ════════════════════════════════════════════════════════
export function SubscriptionsAdminPage() {
  const { mess, loading: messLoading } = useMyMess();
  const [subs, setSubs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("all");

  const loadSubs = () => {
    if (!mess) return;
    setLoading(true);
    subscriptionAPI.getForMess(mess.id)
      .then(r => setSubs(r.data.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadSubs(); }, [mess]);

  const updatePayment = async (id, status) => {
    try {
      await subscriptionAPI.updatePayment(id, status);
      toast.success("Payment status updated");
      loadSubs();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed");
    }
  };

  const filtered = filter === "all" ? subs : subs.filter(s => s.status === filter || s.payment_status === filter);

  const statusBadge = (s) => {
    const map = { active: "green", cancelled: "red", expired: "blue", paused: "yellow" };
    return <span className={`badge badge-${map[s] || "blue"}`}>{s}</span>;
  };
  const payBadge = (s) => {
    const map = { paid: "green", failed: "red", refunded: "blue", pending: "yellow" };
    return <span className={`badge badge-${map[s] || "yellow"}`}>{s}</span>;
  };

  if (messLoading) return <div className="page-body"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div>
            <div className="page-title">Subscriptions</div>
            <div className="page-subtitle">{subs.length} total subscribers</div>
          </div>
          <select className="form-select" style={{ width: 160 }} value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="cancelled">Cancelled</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending Payment</option>
          </select>
        </div>
      </div>

      <div className="page-body">
        {!mess && <NoMessBanner />}
        {mess && (loading ? <div className="spinner" /> : (
          <div className="card" style={{ padding: 0 }}>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Student</th><th>Plan</th><th>Period</th>
                    <th>Amount</th><th>Status</th><th>Payment</th><th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr><td colSpan={7} style={{ textAlign: "center", color: "var(--text3)", padding: "32px" }}>No subscriptions found</td></tr>
                  ) : filtered.map(s => (
                    <tr key={s.id}>
                      <td>
                        <div style={{ fontWeight: 500, color: "var(--text)" }}>{s.student_name}</div>
                        <div style={{ fontSize: 12, color: "var(--text3)" }}>{s.student_email}</div>
                        {s.phone && <div style={{ fontSize: 12, color: "var(--text3)" }}>{s.phone}</div>}
                      </td>
                      <td style={{ color: "var(--text)" }}>{s.plan_name}</td>
                      <td style={{ fontSize: 12 }}>
                        {new Date(s.start_date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })} –{" "}
                        {new Date(s.end_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </td>
                      <td style={{ fontWeight: 600, color: "var(--text)" }}>₹{Number(s.total_amount).toLocaleString()}</td>
                      <td>{statusBadge(s.status)}</td>
                      <td>{payBadge(s.payment_status)}</td>
                      <td>
                        {s.payment_status === "pending" && (
                          <button className="btn btn-success btn-sm" onClick={() => updatePayment(s.id, "paid")}>
                            Mark Paid
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════
// LEAVE REQUESTS ADMIN PAGE
// ════════════════════════════════════════════════════════
export function LeaveRequestsAdminPage() {
  const { mess, loading: messLoading } = useMyMess();
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadLeaves = () => {
    if (!mess) return;
    setLoading(true);
    leaveAPI.getForMess(mess.id)
      .then(r => setLeaves(r.data.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadLeaves(); }, [mess]);

  const updateStatus = async (id, status) => {
    try {
      await leaveAPI.updateStatus(id, status);
      toast.success(`Leave ${status}`);
      loadLeaves();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed");
    }
  };

  const pendingCount = leaves.filter(l => l.status === "pending").length;

  if (messLoading) return <div className="page-body"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Leave Requests</div>
        <div className="page-subtitle">
          {pendingCount > 0
            ? `${pendingCount} pending approval${pendingCount > 1 ? "s" : ""}`
            : "All caught up!"}
        </div>
      </div>

      <div className="page-body">
        {!mess && <NoMessBanner />}
        {mess && (loading ? <div className="spinner" /> : (
          <div className="card" style={{ padding: 0 }}>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Student</th><th>Date</th><th>Meal</th><th>Reason</th><th>Status</th><th>Action</th></tr>
                </thead>
                <tbody>
                  {leaves.length === 0 ? (
                    <tr><td colSpan={6} style={{ textAlign: "center", color: "var(--text3)", padding: "32px" }}>No leave requests</td></tr>
                  ) : leaves.map(l => (
                    <tr key={l.id}>
                      <td>
                        <div style={{ fontWeight: 500, color: "var(--text)" }}>{l.student_name}</div>
                        <div style={{ fontSize: 12, color: "var(--text3)" }}>{l.student_email}</div>
                      </td>
                      <td>{new Date(l.leave_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</td>
                      <td><span className="badge badge-blue">{l.meal_type}</span></td>
                      <td style={{ maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {l.reason || <span style={{ color: "var(--text3)" }}>—</span>}
                      </td>
                      <td>
                        <span className={`badge badge-${l.status === "approved" ? "green" : l.status === "rejected" ? "red" : "yellow"}`}>
                          {l.status}
                        </span>
                      </td>
                      <td>
                        {l.status === "pending" && (
                          <div style={{ display: "flex", gap: 6 }}>
                            <button className="btn btn-success btn-sm" onClick={() => updateStatus(l.id, "approved")}>Approve</button>
                            <button className="btn btn-danger btn-sm" onClick={() => updateStatus(l.id, "rejected")}>Reject</button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════
// NOTICES ADMIN PAGE
// ════════════════════════════════════════════════════════
export function NoticesAdminPage() {
  const { mess, loading: messLoading } = useMyMess();
  const [notices, setNotices] = useState([]);
  const [form, setForm] = useState({ title: "", content: "" });
  const [saving, setSaving] = useState(false);

  const loadNotices = () => {
    if (!mess) return;
    feedbackAPI.getNotices(mess.id).then(r => setNotices(r.data.data));
  };

  useEffect(() => { loadNotices(); }, [mess]);

  const post = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) return toast.error("Title and content are required");
    setSaving(true);
    try {
      await feedbackAPI.createNotice({ mess_id: mess.id, ...form });
      toast.success("Notice posted!");
      setForm({ title: "", content: "" });
      loadNotices();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to post notice");
    } finally { setSaving(false); }
  };

  const del = async (id) => {
    if (!window.confirm("Remove this notice?")) return;
    try {
      await feedbackAPI.deleteNotice(id);
      toast.success("Notice removed");
      loadNotices();
    } catch (err) {
      toast.error("Failed to remove notice");
    }
  };

  if (messLoading) return <div className="page-body"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Notices</div>
        <div className="page-subtitle">Post announcements visible to all your subscribers</div>
      </div>

      <div className="page-body">
        {!mess && <NoMessBanner />}

        {mess && (
          <div className="grid-2" style={{ alignItems: "start" }}>
            <div className="card">
              <div className="section-title">Post a Notice</div>
              <form onSubmit={post}>
                <div className="form-group">
                  <label className="form-label">Title *</label>
                  <input className="form-input" value={form.title}
                    onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                    placeholder="e.g. Mess closed on Sunday" />
                </div>
                <div className="form-group">
                  <label className="form-label">Content *</label>
                  <textarea className="form-input" rows={5} style={{ resize: "vertical" }}
                    value={form.content}
                    onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
                    placeholder="Write your announcement here…" />
                </div>
                <button className="btn btn-primary btn-full" type="submit" disabled={saving}>
                  {saving ? "Posting…" : "📢 Post Notice"}
                </button>
              </form>
            </div>

            <div>
              <div className="section-title">Active Notices ({notices.length})</div>
              {notices.length === 0 ? (
                <div className="empty-state" style={{ padding: "32px 0" }}>
                  <div className="empty-icon">📢</div>
                  <div className="empty-desc">No notices posted yet</div>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {notices.map(n => (
                    <div key={n.id} className="card card-sm">
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8, gap: 12 }}>
                        <div style={{ fontWeight: 600, fontSize: 15, color: "var(--text)" }}>{n.title}</div>
                        <button className="btn btn-danger btn-sm" style={{ flexShrink: 0 }} onClick={() => del(n.id)}>Remove</button>
                      </div>
                      <p style={{ fontSize: 14, color: "var(--text2)", lineHeight: 1.6, margin: 0 }}>{n.content}</p>
                      <div style={{ fontSize: 12, color: "var(--text3)", marginTop: 10 }}>
                        Posted {new Date(n.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

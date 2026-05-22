import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { messAPI } from "../services/api";
import toast from "react-hot-toast";

export default function MyMessPage() {
  const [mess, setMess] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", location: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  const load = async () => {
    try {
      const res = await messAPI.getMyMess();
      const m = res.data.data;
      setMess(m);
      if (m) {
        setForm({ name: m.name, description: m.description || "", location: m.location || "" });
      } else {
        // No mess yet — open the form automatically
        setEditing(true);
      }
    } catch (err) {
      toast.error("Failed to load mess info");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const save = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("Mess name is required");
    setSaving(true);
    try {
      if (mess) {
        await messAPI.update(mess.id, {
          name: form.name.trim(),
          description: form.description.trim(),
          location: form.location.trim(),
          is_active: true,
        });
        toast.success("Mess updated successfully!");
        setEditing(false);
        load();
      } else {
        await messAPI.create({
          name: form.name.trim(),
          description: form.description.trim(),
          location: form.location.trim(),
        });
        toast.success("Mess created! Now add your meal plans.");
        await load();
        navigate("/meal-plans");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save mess");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="page-body"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div>
            <div className="page-title">My Mess</div>
            <div className="page-subtitle">
              {mess ? "Manage your mess details and settings" : "Set up your mess to start accepting subscriptions"}
            </div>
          </div>
          {mess && !editing && (
            <button className="btn btn-ghost" onClick={() => setEditing(true)}>Edit Details</button>
          )}
        </div>
      </div>

      <div className="page-body">
        {/* Create / Edit Form */}
        {editing && (
          <div className="card" style={{ maxWidth: 560, marginBottom: 24 }}>
            <div className="section-title">{mess ? "Edit Mess Details" : "Create Your Mess"}</div>
            {!mess && (
              <div className="alert alert-info" style={{ marginBottom: 20 }}>
                After creating your mess, you'll be taken to create meal plans so students can subscribe.
              </div>
            )}
            <form onSubmit={save}>
              <div className="form-group">
                <label className="form-label">Mess Name *</label>
                <input
                  className="form-input"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Annapurna Mess, Sharma Tiffin Centre"
                  autoFocus
                />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-input"
                  rows={3}
                  style={{ resize: "vertical" }}
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="Tell students about your mess — cuisine type, specialties, hygiene standards…"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Location / Address</label>
                <input
                  className="form-input"
                  value={form.location}
                  onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                  placeholder="e.g. Near Gate 3, Hostel Block B, Campus Road"
                />
              </div>
              <div style={{ display: "flex", gap: 12 }}>
                {mess && (
                  <button type="button" className="btn btn-ghost" onClick={() => setEditing(false)}>Cancel</button>
                )}
                <button className="btn btn-primary" type="submit" disabled={saving}>
                  {saving ? "Saving…" : mess ? "Save Changes" : "Create Mess →"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Mess Details View */}
        {mess && !editing && (
          <div className="grid-2" style={{ alignItems: "start" }}>
            <div className="card">
              <div style={{ fontSize: 56, textAlign: "center", padding: "16px 0 24px", background: "var(--bg3)", borderRadius: "var(--radius-sm)", marginBottom: 20 }}>
                🍛
              </div>
              <div style={{ fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 700, marginBottom: 6, color: "var(--text)" }}>
                {mess.name}
              </div>
              {mess.location && (
                <div style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--text3)", fontSize: 14, marginBottom: 12 }}>
                  📍 {mess.location}
                </div>
              )}
              {mess.description && (
                <div style={{ color: "var(--text2)", fontSize: 14, lineHeight: 1.7, marginBottom: 16 }}>
                  {mess.description}
                </div>
              )}
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <span className={`badge ${mess.is_active ? "badge-green" : "badge-red"}`}>
                  {mess.is_active ? "✓ Active" : "Inactive"}
                </span>
                <span className="badge badge-blue">ID #{mess.id}</span>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div className="card">
                <div className="section-title">Mess Stats</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
                  {[
                    { label: "Average Rating", value: `${Number(mess.avg_rating || 0).toFixed(1)} ★`, color: "var(--yellow)" },
                    { label: "Total Reviews", value: Number(mess.total_reviews || 0).toString() },
                    { label: "Created On", value: new Date(mess.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) },
                  ].map(item => (
                    <div key={item.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: "1px solid var(--border)" }}>
                      <div style={{ fontSize: 13, color: "var(--text3)" }}>{item.label}</div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: item.color || "var(--text)" }}>{item.value}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card">
                <div className="section-title">Quick Actions</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {[
                    { label: "Manage Meal Plans", path: "/meal-plans", icon: "📋" },
                    { label: "Set Today's Menu", path: "/menu-manager", icon: "🍽" },
                    { label: "View Subscriptions", path: "/subscriptions", icon: "👥" },
                    { label: "Leave Requests", path: "/leave-requests", icon: "📅" },
                  ].map(item => (
                    <button
                      key={item.path}
                      className="btn btn-ghost"
                      style={{ justifyContent: "flex-start", gap: 10 }}
                      onClick={() => navigate(item.path)}
                    >
                      <span>{item.icon}</span> {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

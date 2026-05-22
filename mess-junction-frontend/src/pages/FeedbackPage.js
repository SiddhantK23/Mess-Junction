import { useState, useEffect } from "react";
import { feedbackAPI, subscriptionAPI } from "../services/api";
import toast from "react-hot-toast";

function StarRating({ value, onChange }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div style={{ display: "flex", gap: 6 }}>
      {[1, 2, 3, 4, 5].map(star => (
        <span
          key={star}
          style={{ fontSize: 28, cursor: "pointer", color: (hovered || value) >= star ? "var(--yellow)" : "var(--text3)", transition: "color 0.1s" }}
          onMouseEnter={() => setHovered(star)}
          onMouseLeave={() => setHovered(0)}
          onClick={() => onChange(star)}
        >★</span>
      ))}
    </div>
  );
}

export default function FeedbackPage() {
  const [feedback, setFeedback] = useState([]);
  const [stats, setStats] = useState(null);
  const [messId, setMessId] = useState(null);
  const [form, setForm] = useState({ rating: 0, comment: "", meal_type: "" });
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const subsRes = await subscriptionAPI.getMine();
    const active = subsRes.data.data.find(s => s.status === "active");
    if (active?.mess_id) {
      setMessId(active.mess_id);
      const fbRes = await feedbackAPI.get(active.mess_id);
      setFeedback(fbRes.data.data || []);
      setStats(fbRes.data.stats);
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.rating) return toast.error("Please select a rating");
    setSubmitting(true);
    try {
      await feedbackAPI.add({ mess_id: messId, ...form });
      toast.success("Feedback submitted! Thank you 🙏");
      setForm({ rating: 0, comment: "", meal_type: "" });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to submit");
    } finally { setSubmitting(false); }
  };

  const ratingBars = [5, 4, 3, 2, 1].map(r => ({
    star: r,
    count: feedback.filter(f => f.rating === r).length,
    pct: feedback.length ? Math.round((feedback.filter(f => f.rating === r).length / feedback.length) * 100) : 0,
  }));

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Feedback</div>
        <div className="page-subtitle">Rate your mess and view community feedback</div>
      </div>
      <div className="page-body">
        {loading ? <div className="spinner" /> : !messId ? (
          <div className="empty-state">
            <div className="empty-icon">⭐</div>
            <div className="empty-title">No active subscription</div>
            <div className="empty-desc">Subscribe to a mess to leave feedback</div>
          </div>
        ) : (
          <>
            <div className="grid-2" style={{ marginBottom: 24, alignItems: "start" }}>
              <div className="card">
                <div className="section-title">Leave a Review</div>
                <form onSubmit={submit}>
                  <div className="form-group">
                    <label className="form-label">Your Rating</label>
                    <StarRating value={form.rating} onChange={r => setForm(f => ({ ...f, rating: r }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Meal Type (optional)</label>
                    <select className="form-select" value={form.meal_type} onChange={e => setForm(f => ({ ...f, meal_type: e.target.value }))}>
                      <option value="">Overall</option>
                      <option value="breakfast">Breakfast</option>
                      <option value="lunch">Lunch</option>
                      <option value="dinner">Dinner</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Comment</label>
                    <textarea className="form-input" rows={4} style={{ resize: "vertical" }} placeholder="Share your experience…"
                      value={form.comment} onChange={e => setForm(f => ({ ...f, comment: e.target.value }))} />
                  </div>
                  <button className="btn btn-primary btn-full" type="submit" disabled={submitting}>
                    {submitting ? "Submitting…" : "Submit Feedback"}
                  </button>
                </form>
              </div>

              <div className="card">
                <div className="section-title">Rating Overview</div>
                {stats && (
                  <div style={{ textAlign: "center", marginBottom: 24 }}>
                    <div style={{ fontFamily: "var(--font-display)", fontSize: 64, fontWeight: 800, color: "var(--yellow)", lineHeight: 1 }}>
                      {Number(stats.avg_rating || 0).toFixed(1)}
                    </div>
                    <div style={{ color: "var(--text2)", fontSize: 14, marginTop: 4 }}>{stats.total} reviews</div>
                  </div>
                )}
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {ratingBars.map(r => (
                    <div key={r.star} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ fontSize: 12, color: "var(--text2)", width: 12 }}>{r.star}</div>
                      <span style={{ color: "var(--yellow)", fontSize: 12 }}>★</span>
                      <div style={{ flex: 1, background: "var(--bg3)", borderRadius: 4, height: 6, overflow: "hidden" }}>
                        <div style={{ width: `${r.pct}%`, height: "100%", background: "var(--yellow)", borderRadius: 4 }} />
                      </div>
                      <div style={{ fontSize: 12, color: "var(--text3)", width: 24, textAlign: "right" }}>{r.count}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="section-title">Community Reviews</div>
            {feedback.length === 0 ? (
              <div className="empty-state"><div className="empty-desc">No reviews yet. Be the first!</div></div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {feedback.map(f => (
                  <div key={f.id} className="card card-sm">
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                        <div style={{ width: 32, height: 32, borderRadius: "50%", background: "var(--accent-bg)", color: "var(--accent)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 12 }}>
                          {f.student_name?.[0]?.toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontWeight: 500, fontSize: 14 }}>{f.student_name}</div>
                          <div style={{ fontSize: 11, color: "var(--text3)" }}>{f.meal_type || "Overall"} · {new Date(f.created_at).toLocaleDateString("en-IN")}</div>
                        </div>
                      </div>
                      <div style={{ color: "var(--yellow)", fontSize: 14 }}>{"★".repeat(f.rating)}{"☆".repeat(5 - f.rating)}</div>
                    </div>
                    {f.comment && <p style={{ fontSize: 14, color: "var(--text2)", lineHeight: 1.5 }}>{f.comment}</p>}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

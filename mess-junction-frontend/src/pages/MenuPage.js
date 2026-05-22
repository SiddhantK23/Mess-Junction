import { useState, useEffect } from "react";
import { menuAPI, subscriptionAPI, feedbackAPI } from "../services/api";

export default function MenuPage() {
  const [menu, setMenu] = useState({});
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [notices, setNotices] = useState([]);
  const [messId, setMessId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    subscriptionAPI.getMine().then(r => {
      const active = r.data.data.find(s => s.status === "active");
      if (active) {
        // Get mess_id from meal plan
        setMessId(active.mess_id);
      }
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!messId) return;
    setLoading(true);
    Promise.all([
      menuAPI.getDaily(messId, date),
      feedbackAPI.getNotices(messId),
    ]).then(([menuRes, noticeRes]) => {
      setMenu(menuRes.data.data || {});
      setNotices(noticeRes.data.data || []);
    }).finally(() => setLoading(false));
  }, [messId, date]);

  const mealSections = [
    { key: "breakfast", label: "Breakfast", icon: "🌅", time: "7:30 – 9:00 AM" },
    { key: "lunch", label: "Lunch", icon: "☀️", time: "12:30 – 2:00 PM" },
    { key: "dinner", label: "Dinner", icon: "🌙", time: "7:30 – 9:00 PM" },
  ];

  return (
    <div>
      <div className="page-header">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div>
            <div className="page-title">Today's Menu</div>
            <div className="page-subtitle">See what's being served</div>
          </div>
          <input
            type="date"
            className="form-input"
            style={{ width: 180 }}
            value={date}
            onChange={e => setDate(e.target.value)}
          />
        </div>
      </div>

      <div className="page-body">
        {notices.length > 0 && (
          <div style={{ marginBottom: 24 }}>
            {notices.slice(0, 2).map(n => (
              <div key={n.id} className="alert alert-info" style={{ marginBottom: 10 }}>
                <strong>📢 {n.title}:</strong> {n.content}
              </div>
            ))}
          </div>
        )}

        {!messId && !loading && (
          <div className="empty-state">
            <div className="empty-icon">🍽</div>
            <div className="empty-title">No active subscription</div>
            <div className="empty-desc">Subscribe to a mess to see their menu</div>
          </div>
        )}

        {messId && loading && <div className="spinner" />}

        {messId && !loading && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {mealSections.map(section => {
              const items = menu[section.key] || [];
              return (
                <div key={section.key} className="card">
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{ fontSize: 28 }}>{section.icon}</div>
                      <div>
                        <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 18, color: "var(--text)" }}>{section.label}</div>
                        <div style={{ fontSize: 12, color: "var(--text3)" }}>{section.time}</div>
                      </div>
                    </div>
                    <span className="badge badge-orange">{items.length} items</span>
                  </div>

                  {items.length === 0 ? (
                    <div style={{ color: "var(--text3)", fontSize: 14, padding: "8px 0" }}>Menu not set for this meal.</div>
                  ) : (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                      {items.map((item, i) => (
                        <div key={i} style={{
                          background: "var(--bg3)",
                          border: "1px solid var(--border)",
                          borderRadius: "var(--radius-sm)",
                          padding: "10px 14px",
                          display: "flex", alignItems: "center", gap: 8,
                        }}>
                          <div style={{
                            width: 8, height: 8, borderRadius: 2,
                            background: item.is_veg ? "var(--green)" : "var(--red)",
                            flexShrink: 0, border: `1px solid ${item.is_veg ? "var(--green)" : "var(--red)"}`,
                          }} />
                          <span style={{ fontSize: 14, color: "var(--text)", fontWeight: 500 }}>{item.name}</span>
                          {item.description && (
                            <span style={{ fontSize: 12, color: "var(--text3)" }}>· {item.description}</span>
                          )}
                        </div>
                      ))}
                    </div>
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

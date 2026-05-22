import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { subscriptionAPI, leaveAPI, messAPI, feedbackAPI } from "../services/api";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

function AdminDashboard() {
  const [stats, setStats] = useState({ subs: [], leaves: [], mess: null });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [messRes] = await Promise.all([messAPI.getMyMess()]);
        const mess = messRes.data.data;
        if (mess) {
          const [subsRes, leavesRes] = await Promise.all([
            subscriptionAPI.getForMess(mess.id),
            leaveAPI.getForMess(mess.id),
          ]);
          setStats({ subs: subsRes.data.data, leaves: leavesRes.data.data, mess });
        }
      } finally { setLoading(false); }
    };
    load();
  }, []);

  if (loading) return <div className="spinner" />;

  const activeSubs = stats.subs.filter(s => s.status === "active").length;
  const pendingLeaves = stats.leaves.filter(l => l.status === "pending").length;
  const totalRevenue = stats.subs.filter(s => s.payment_status === "paid").reduce((a, b) => a + Number(b.total_amount), 0);

  const chartData = [
    { name: "Active", value: activeSubs, color: "#4caf7d" },
    { name: "Paused", value: stats.subs.filter(s => s.status === "paused").length, color: "#f5c542" },
    { name: "Cancelled", value: stats.subs.filter(s => s.status === "cancelled").length, color: "#e05252" },
  ];

  return (
    <>
      <div className="stats-grid">
        <div className="stat-card accent">
          <div className="stat-label">Active Subscribers</div>
          <div className="stat-value">{activeSubs}</div>
          <div className="stat-sub">of {stats.subs.length} total</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Revenue Collected</div>
          <div className="stat-value">₹{totalRevenue.toLocaleString()}</div>
          <div className="stat-sub">paid subscriptions</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Pending Leaves</div>
          <div className="stat-value">{pendingLeaves}</div>
          <div className="stat-sub">awaiting approval</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Reviews</div>
          <div className="stat-value">{stats.mess?.total_reviews || 0}</div>
          <div className="stat-sub">avg {Number(stats.mess?.avg_rating || 0).toFixed(1)} ★</div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="section-title">Subscription Breakdown</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData} barSize={32}>
              <XAxis dataKey="name" tick={{ fill: "#9a9590", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip contentStyle={{ background: "#1e1e1e", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, color: "#f0ede8" }} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {chartData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="section-title">Recent Subscriptions</div>
          {stats.subs.slice(0, 5).length === 0 ? (
            <div className="empty-state" style={{ padding: "20px 0" }}>
              <div className="empty-desc">No subscriptions yet</div>
            </div>
          ) : (
            <div>
              {stats.subs.slice(0, 5).map(s => (
                <div key={s.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid var(--border)" }}>
                  <div>
                    <div style={{ fontSize: 14, color: "var(--text)", fontWeight: 500 }}>{s.student_name}</div>
                    <div style={{ fontSize: 12, color: "var(--text3)" }}>{s.plan_name}</div>
                  </div>
                  <span className={`badge badge-${s.payment_status === "paid" ? "green" : s.payment_status === "pending" ? "yellow" : "red"}`}>
                    {s.payment_status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function StudentDashboard() {
  const [data, setData] = useState({ subs: [], leaves: [] });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        const [subsRes, leavesRes] = await Promise.all([subscriptionAPI.getMine(), leaveAPI.getMine()]);
        setData({ subs: subsRes.data.data, leaves: leavesRes.data.data });
      } finally { setLoading(false); }
    };
    load();
  }, []);

  if (loading) return <div className="spinner" />;

  const activeSub = data.subs.find(s => s.status === "active");
  const daysLeft = activeSub
    ? Math.max(0, Math.ceil((new Date(activeSub.end_date) - new Date()) / 86400000))
    : 0;

  return (
    <>
      {!activeSub && (
        <div className="alert alert-info" style={{ marginBottom: 24 }}>
          You don't have an active subscription.{" "}
          <span onClick={() => navigate("/messes")} style={{ cursor: "pointer", fontWeight: 600, textDecoration: "underline" }}>
            Browse messes to subscribe →
          </span>
        </div>
      )}

      <div className="stats-grid">
        <div className={`stat-card ${activeSub ? "accent" : ""}`}>
          <div className="stat-label">Subscription Status</div>
          <div className="stat-value" style={{ fontSize: 20, paddingTop: 4 }}>
            {activeSub ? <span className="badge badge-green">Active</span> : <span className="badge badge-red">None</span>}
          </div>
          <div className="stat-sub">{activeSub ? activeSub.mess_name : "No active plan"}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Days Remaining</div>
          <div className="stat-value">{daysLeft}</div>
          <div className="stat-sub">{activeSub ? `ends ${new Date(activeSub.end_date).toLocaleDateString("en-IN")}` : "—"}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Leaves Taken</div>
          <div className="stat-value">{data.leaves.filter(l => l.status === "approved").length}</div>
          <div className="stat-sub">{data.leaves.filter(l => l.status === "pending").length} pending</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Spent</div>
          <div className="stat-value">₹{data.subs.filter(s => s.payment_status === "paid").reduce((a, b) => a + Number(b.total_amount), 0).toLocaleString()}</div>
          <div className="stat-sub">all time</div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="section-title">Current Plan</div>
          {activeSub ? (
            <div>
              <div style={{ fontSize: 22, fontFamily: "var(--font-display)", fontWeight: 700, marginBottom: 8 }}>{activeSub.plan_name}</div>
              <div style={{ color: "var(--text2)", fontSize: 14, marginBottom: 16 }}>{activeSub.mess_name} · {activeSub.location}</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
                <span className="meal-chip">📅 {activeSub.duration_days} days</span>
                <span className="meal-chip">💰 ₹{Number(activeSub.total_amount).toLocaleString()}</span>
              </div>
              <div style={{ background: "var(--bg3)", borderRadius: 8, height: 6, overflow: "hidden" }}>
                <div style={{ width: `${Math.max(5, (daysLeft / activeSub.duration_days) * 100)}%`, height: "100%", background: daysLeft < 5 ? "var(--red)" : "var(--accent)", borderRadius: 8, transition: "width 0.5s ease" }} />
              </div>
              <div style={{ fontSize: 12, color: "var(--text3)", marginTop: 6 }}>{daysLeft} days left</div>
            </div>
          ) : (
            <div className="empty-state" style={{ padding: "20px 0" }}>
              <div className="empty-icon">🍽</div>
              <div className="empty-title">No active plan</div>
              <button className="btn btn-primary btn-sm" style={{ marginTop: 12 }} onClick={() => navigate("/messes")}>Find a Mess</button>
            </div>
          )}
        </div>

        <div className="card">
          <div className="section-title">Recent Leave Requests</div>
          {data.leaves.slice(0, 4).length === 0 ? (
            <div className="empty-state" style={{ padding: "20px 0" }}>
              <div className="empty-desc">No leaves requested yet</div>
            </div>
          ) : (
            data.leaves.slice(0, 4).map(l => (
              <div key={l.id} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid var(--border)" }}>
                <div>
                  <div style={{ fontSize: 14, color: "var(--text)" }}>{new Date(l.leave_date).toLocaleDateString("en-IN")}</div>
                  <div style={{ fontSize: 12, color: "var(--text3)" }}>{l.meal_type} · {l.reason || "No reason"}</div>
                </div>
                <span className={`badge badge-${l.status === "approved" ? "green" : l.status === "rejected" ? "red" : "yellow"}`}>{l.status}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}

export default function DashboardPage() {
  const { user, isAdmin } = useAuth();

  return (
    <div>
      <div className="page-header">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <div className="page-title">Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 17 ? "afternoon" : "evening"}, {user?.name?.split(" ")[0]} 👋</div>
            <div className="page-subtitle">{new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</div>
          </div>
        </div>
      </div>
      <div className="page-body">
        {isAdmin ? <AdminDashboard /> : <StudentDashboard />}
      </div>
    </div>
  );
}

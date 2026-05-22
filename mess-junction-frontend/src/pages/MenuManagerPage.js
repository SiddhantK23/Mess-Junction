import { useState, useEffect } from "react";
import { menuAPI, messAPI } from "../services/api";
import toast from "react-hot-toast";

export default function MenuManagerPage() {
  const [items, setItems] = useState([]);
  const [messId, setMessId] = useState(null);
  const [dailyMenu, setDailyMenu] = useState({});
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [tab, setTab] = useState("items");
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", meal_type: "lunch", is_veg: true });
  const [saving, setSaving] = useState(false);
  const [selectedItems, setSelectedItems] = useState({ breakfast: [], lunch: [], dinner: [] });

  const load = async () => {
    const messRes = await messAPI.getMyMess();
    const mess = messRes.data.data;
    if (mess) {
      setMessId(mess.id);
      const [itemsRes, dailyRes] = await Promise.all([
        menuAPI.getItems(mess.id),
        menuAPI.getDaily(mess.id, date),
      ]);
      setItems(itemsRes.data.data);
      const menu = dailyRes.data.data || {};
      setDailyMenu(menu);
      setSelectedItems({
        breakfast: (menu.breakfast || []).map(i => i.name),
        lunch: (menu.lunch || []).map(i => i.name),
        dinner: (menu.dinner || []).map(i => i.name),
      });
    }
  };

  useEffect(() => { load(); }, [date]);

  const addItem = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await menuAPI.addItem({ ...form, mess_id: messId });
      toast.success("Item added!");
      setModal(false);
      setForm({ name: "", description: "", meal_type: "lunch", is_veg: true });
      load();
    } catch (err) { toast.error("Failed"); }
    finally { setSaving(false); }
  };

  const saveDaily = async (mealType) => {
    const mealItems = items.filter(i => i.meal_type === mealType || i.meal_type === "snack");
    const selected = mealItems.filter(i => selectedItems[mealType]?.includes(i.name));
    if (selected.length === 0) return toast.error("Select at least one item");
    await menuAPI.setDaily({ mess_id: messId, menu_date: date, meal_type: mealType, menu_item_ids: selected.map(i => i.id) });
    toast.success(`${mealType} menu saved!`);
  };

  const mealTypes = ["breakfast", "lunch", "dinner"];

  return (
    <div>
      <div className="page-header">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div>
            <div className="page-title">Menu Manager</div>
            <div className="page-subtitle">Manage food items and daily menu schedule</div>
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            {tab === "daily" && <input type="date" className="form-input" style={{ width: 180 }} value={date} onChange={e => setDate(e.target.value)} />}
            {tab === "items" && <button className="btn btn-primary" onClick={() => setModal(true)}>+ Add Item</button>}
          </div>
        </div>
      </div>

      <div className="page-body">
        <div style={{ display: "flex", gap: 4, marginBottom: 24, background: "var(--bg3)", padding: 4, borderRadius: "var(--radius-sm)", width: "fit-content" }}>
          {[["items", "Menu Items"], ["daily", "Daily Schedule"]].map(([key, label]) => (
            <button key={key} className="btn" onClick={() => setTab(key)}
              style={{ background: tab === key ? "var(--card)" : "transparent", border: tab === key ? "1px solid var(--border)" : "1px solid transparent", color: tab === key ? "var(--text)" : "var(--text3)", borderRadius: "var(--radius-sm)" }}>
              {label}
            </button>
          ))}
        </div>

        {tab === "items" && (
          <div className="card" style={{ padding: 0 }}>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Name</th><th>Type</th><th>Category</th><th>Status</th></tr></thead>
                <tbody>
                  {items.map(item => (
                    <tr key={item.id}>
                      <td>
                        <div style={{ fontWeight: 500, color: "var(--text)" }}>{item.name}</div>
                        {item.description && <div style={{ fontSize: 12, color: "var(--text3)" }}>{item.description}</div>}
                      </td>
                      <td><span className="badge badge-blue">{item.meal_type}</span></td>
                      <td><span className={`meal-chip ${item.is_veg ? "veg" : "non-veg"}`}>{item.is_veg ? "🟢 Veg" : "🔴 Non-veg"}</span></td>
                      <td><span className={`badge ${item.is_available ? "badge-green" : "badge-red"}`}>{item.is_available ? "Available" : "Unavailable"}</span></td>
                    </tr>
                  ))}
                  {items.length === 0 && <tr><td colSpan={4} style={{ textAlign: "center", color: "var(--text3)" }}>No menu items yet</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "daily" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {mealTypes.map(mealType => {
              const typeItems = items.filter(i => i.meal_type === mealType);
              return (
                <div key={mealType} className="card">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                    <div style={{ fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 700, textTransform: "capitalize" }}>{mealType}</div>
                    <button className="btn btn-success btn-sm" onClick={() => saveDaily(mealType)}>Save {mealType}</button>
                  </div>
                  {typeItems.length === 0 ? (
                    <div style={{ color: "var(--text3)", fontSize: 14 }}>No items in this category. Add items first.</div>
                  ) : (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                      {typeItems.map(item => {
                        const isSelected = selectedItems[mealType]?.includes(item.name);
                        return (
                          <div key={item.id}
                            onClick={() => setSelectedItems(s => ({
                              ...s,
                              [mealType]: isSelected ? s[mealType].filter(n => n !== item.name) : [...(s[mealType] || []), item.name],
                            }))}
                            style={{
                              padding: "8px 14px", borderRadius: "var(--radius-sm)", cursor: "pointer",
                              border: `1px solid ${isSelected ? "var(--accent)" : "var(--border)"}`,
                              background: isSelected ? "var(--accent-bg)" : "var(--bg3)",
                              color: isSelected ? "var(--accent)" : "var(--text2)",
                              fontSize: 13, fontWeight: isSelected ? 600 : 400,
                              transition: "all 0.15s ease",
                            }}>
                            {item.is_veg ? "🟢" : "🔴"} {item.name}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-title">Add Menu Item</div>
            <form onSubmit={addItem}>
              <div className="form-group">
                <label className="form-label">Item Name *</label>
                <input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Paneer Butter Masala" required />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Meal Type</label>
                  <select className="form-select" value={form.meal_type} onChange={e => setForm(f => ({ ...f, meal_type: e.target.value }))}>
                    <option value="breakfast">Breakfast</option>
                    <option value="lunch">Lunch</option>
                    <option value="dinner">Dinner</option>
                    <option value="snack">Snack</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Type</label>
                  <select className="form-select" value={form.is_veg} onChange={e => setForm(f => ({ ...f, is_veg: e.target.value === "true" }))}>
                    <option value="true">🟢 Veg</option>
                    <option value="false">🔴 Non-veg</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <input className="form-input" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Optional short description" />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Adding…" : "Add Item"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

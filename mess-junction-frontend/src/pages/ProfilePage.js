import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { authAPI } from "../services/api";
import toast from "react-hot-toast";

export default function ProfilePage() {
  const { user, updateUser, logout } = useAuth();
  const [profileForm, setProfileForm] = useState({ name: user?.name || "", phone: user?.phone || "", address: user?.address || "" });
  const [passForm, setPassForm] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPass, setSavingPass] = useState(false);

  const saveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await authAPI.updateProfile(profileForm);
      updateUser(profileForm);
      toast.success("Profile updated!");
    } catch (err) { toast.error("Failed to update"); }
    finally { setSavingProfile(false); }
  };

  const changePass = async (e) => {
    e.preventDefault();
    if (passForm.newPassword !== passForm.confirm) return toast.error("Passwords don't match");
    if (passForm.newPassword.length < 6) return toast.error("Password must be at least 6 characters");
    setSavingPass(true);
    try {
      await authAPI.changePassword({ currentPassword: passForm.currentPassword, newPassword: passForm.newPassword });
      toast.success("Password changed!");
      setPassForm({ currentPassword: "", newPassword: "", confirm: "" });
    } catch (err) { toast.error(err.response?.data?.message || "Failed"); }
    finally { setSavingPass(false); }
  };

  const initials = user?.name?.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Profile</div>
        <div className="page-subtitle">Manage your account settings</div>
      </div>
      <div className="page-body">
        <div style={{ display: "flex", gap: 24, alignItems: "flex-start", marginBottom: 24 }}>
          <div style={{ width: 72, height: 72, borderRadius: "50%", background: "var(--accent-bg)", color: "var(--accent)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 800, flexShrink: 0 }}>
            {initials}
          </div>
          <div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 700 }}>{user?.name}</div>
            <div style={{ color: "var(--text2)", fontSize: 14 }}>{user?.email}</div>
            <span className="badge badge-orange" style={{ marginTop: 6 }}>{user?.role}</span>
          </div>
        </div>

        <div className="grid-2" style={{ alignItems: "start" }}>
          <div className="card">
            <div className="section-title">Personal Information</div>
            <form onSubmit={saveProfile}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-input" value={profileForm.name} onChange={e => setProfileForm(f => ({ ...f, name: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input className="form-input" value={user?.email} disabled style={{ opacity: 0.6, cursor: "not-allowed" }} />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input className="form-input" value={profileForm.phone} onChange={e => setProfileForm(f => ({ ...f, phone: e.target.value }))} placeholder="+91 98765 43210" />
              </div>
              <div className="form-group">
                <label className="form-label">Address</label>
                <textarea className="form-input" rows={2} value={profileForm.address} onChange={e => setProfileForm(f => ({ ...f, address: e.target.value }))} placeholder="Your room/address" />
              </div>
              <button className="btn btn-primary" type="submit" disabled={savingProfile}>{savingProfile ? "Saving…" : "Save Changes"}</button>
            </form>
          </div>

          <div>
            <div className="card" style={{ marginBottom: 16 }}>
              <div className="section-title">Change Password</div>
              <form onSubmit={changePass}>
                <div className="form-group">
                  <label className="form-label">Current Password</label>
                  <input className="form-input" type="password" value={passForm.currentPassword} onChange={e => setPassForm(f => ({ ...f, currentPassword: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label className="form-label">New Password</label>
                  <input className="form-input" type="password" value={passForm.newPassword} onChange={e => setPassForm(f => ({ ...f, newPassword: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Confirm New Password</label>
                  <input className="form-input" type="password" value={passForm.confirm} onChange={e => setPassForm(f => ({ ...f, confirm: e.target.value }))} required />
                </div>
                <button className="btn btn-primary" type="submit" disabled={savingPass}>{savingPass ? "Updating…" : "Change Password"}</button>
              </form>
            </div>

            <div className="card">
              <div className="section-title">Danger Zone</div>
              <p style={{ fontSize: 14, color: "var(--text2)", marginBottom: 16 }}>Once you log out, you'll need to sign in again with your credentials.</p>
              <button className="btn btn-danger" onClick={logout}>Sign Out of Account</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

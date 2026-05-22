import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Sidebar from "./components/Sidebar";
import "./index.css";

// Pages
import AuthPage from "./pages/AuthPage";
import DashboardPage from "./pages/DashboardPage";
import MessesPage from "./pages/MessesPage";
import MySubscriptionPage from "./pages/MySubscriptionPage";
import MenuPage from "./pages/MenuPage";
import LeavePage from "./pages/LeavePage";
import FeedbackPage from "./pages/FeedbackPage";
import ProfilePage from "./pages/ProfilePage";
import MyMessPage from "./pages/MyMessPage";
import MenuManagerPage from "./pages/MenuManagerPage";
import { MealPlansAdminPage, SubscriptionsAdminPage, LeaveRequestsAdminPage, NoticesAdminPage } from "./pages/AdminPages";

function ProtectedLayout({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">{children}</main>
    </div>
  );
}

function StudentOnly({ children }) {
  const { isAdmin } = useAuth();
  if (isAdmin) return <Navigate to="/dashboard" replace />;
  return children;
}

function AdminOnly({ children }) {
  const { isAdmin } = useAuth();
  if (!isAdmin) return <Navigate to="/dashboard" replace />;
  return children;
}

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <AuthPage />} />
      <Route path="/" element={<Navigate to={user ? "/dashboard" : "/login"} replace />} />

      {/* Shared */}
      <Route path="/dashboard" element={<ProtectedLayout><DashboardPage /></ProtectedLayout>} />
      <Route path="/profile" element={<ProtectedLayout><ProfilePage /></ProtectedLayout>} />

      {/* Student routes */}
      <Route path="/messes" element={<ProtectedLayout><StudentOnly><MessesPage /></StudentOnly></ProtectedLayout>} />
      <Route path="/my-subscription" element={<ProtectedLayout><StudentOnly><MySubscriptionPage /></StudentOnly></ProtectedLayout>} />
      <Route path="/menu" element={<ProtectedLayout><StudentOnly><MenuPage /></StudentOnly></ProtectedLayout>} />
      <Route path="/leaves" element={<ProtectedLayout><StudentOnly><LeavePage /></StudentOnly></ProtectedLayout>} />
      <Route path="/feedback" element={<ProtectedLayout><StudentOnly><FeedbackPage /></StudentOnly></ProtectedLayout>} />

      {/* Admin routes */}
      <Route path="/my-mess" element={<ProtectedLayout><AdminOnly><MyMessPage /></AdminOnly></ProtectedLayout>} />
      <Route path="/meal-plans" element={<ProtectedLayout><AdminOnly><MealPlansAdminPage /></AdminOnly></ProtectedLayout>} />
      <Route path="/menu-manager" element={<ProtectedLayout><AdminOnly><MenuManagerPage /></AdminOnly></ProtectedLayout>} />
      <Route path="/subscriptions" element={<ProtectedLayout><AdminOnly><SubscriptionsAdminPage /></AdminOnly></ProtectedLayout>} />
      <Route path="/leave-requests" element={<ProtectedLayout><AdminOnly><LeaveRequestsAdminPage /></AdminOnly></ProtectedLayout>} />
      <Route path="/notices" element={<ProtectedLayout><AdminOnly><NoticesAdminPage /></AdminOnly></ProtectedLayout>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: "#1e1e1e",
              color: "#f0ede8",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: "10px",
              fontSize: "14px",
              fontFamily: "'DM Sans', sans-serif",
            },
            success: { iconTheme: { primary: "#4caf7d", secondary: "#1e1e1e" } },
            error: { iconTheme: { primary: "#e05252", secondary: "#1e1e1e" } },
          }}
        />
      </BrowserRouter>
    </AuthProvider>
  );
}

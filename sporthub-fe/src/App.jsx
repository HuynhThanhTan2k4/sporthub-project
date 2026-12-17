import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import MainLayout from "./layouts/main-layout";
import HomePage from "./pages/home/home";
import SearchResultsPage from "./pages/search-results/search-results";
import FieldDetailPage from "./pages/field-detail/field-detail";
import BookingPage from "./pages/booking/booking";
import { AuthProvider } from "./contexts/auth-context";
import ThemeProvider from "./contexts/theme-context";

function ScrollToLocation() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}

import {
  Building2,
  CalendarCheck2,
  LayoutDashboard,
  MessageSquare,
  Settings,
  Users,
} from "lucide-react";
import ProtectedRoute from "./components/auth/protected-route";
import WorkspaceLayout from "./layouts/workspace-layout";
import AccountProfilePage from "./pages/account/account-profile";
import AccountBookingsPage from "./pages/account/account-bookings";
import AdminDashboardPage from "./pages/admin/admin-dashboard";
import AdminFieldsPage from "./pages/admin/admin-fields";
import AdminBookingsPage from "./pages/admin/admin-bookings";
import AdminUsersPage from "./pages/admin/admin-users";
import AdminOperationsPage from "./pages/admin/admin-operations";
import AdminSystemPage from "./pages/admin/admin-system";
import OwnerPortalPage from "./pages/owner/owner-portal";

const ADMIN_NAV_ITEMS = [
  { to: "/admin", label: "Tổng quan", icon: LayoutDashboard, end: true },
  { to: "/admin/fields", label: "Quản lý cụm sân", icon: Building2 },
  { to: "/admin/bookings", label: "Quản lý đơn đặt", icon: CalendarCheck2 },
  { to: "/admin/users", label: "Người dùng & Chủ sân", icon: Users },
  { to: "/admin/operations", label: "Kiểm duyệt & Liên hệ", icon: MessageSquare },
  { to: "/admin/system", label: "Cấu hình & Audit Logs", icon: Settings },
];

const OWNER_NAV_ITEMS = [
  { to: "/owner", label: "Tổng quan chủ sân", icon: LayoutDashboard, end: true },
  { to: "/owner/fields", label: "Sân của tôi", icon: Building2 },
  { to: "/owner/bookings", label: "Lịch đặt & Đối soát", icon: CalendarCheck2 },
];

function AdminRoutes() {
  return (
    <ProtectedRoute allowedRoles={["ADMIN", "STAFF"]}>
      <WorkspaceLayout
        title="SportHub Admin"
        subtitle="Trung tâm điều hành & đối soát hệ thống"
        navItems={ADMIN_NAV_ITEMS}
      >
        <Routes>
          <Route index element={<AdminDashboardPage />} />
          <Route path="fields" element={<AdminFieldsPage />} />
          <Route path="bookings" element={<AdminBookingsPage />} />
          <Route path="users" element={<AdminUsersPage />} />
          <Route path="operations" element={<AdminOperationsPage />} />
          <Route
            path="system"
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <AdminSystemPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </WorkspaceLayout>
    </ProtectedRoute>
  );
}

function OwnerRoutes() {
  return (
    <ProtectedRoute allowedRoles={["FIELD_OWNER", "ADMIN", "STAFF"]}>
      <WorkspaceLayout
        title="Kênh Chủ Sân"
        subtitle="Quản lý sân con, bảng giá 90p và đối soát lịch đặt"
        navItems={OWNER_NAV_ITEMS}
      >
        <Routes>
          <Route index element={<OwnerPortalPage section="overview" />} />
          <Route path="fields" element={<OwnerPortalPage section="fields" />} />
          <Route path="bookings" element={<OwnerPortalPage section="bookings" />} />
          <Route path="*" element={<Navigate to="/owner" replace />} />
        </Routes>
      </WorkspaceLayout>
    </ProtectedRoute>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
      <ScrollToLocation />
      <Routes>
        <Route path="/admin/*" element={<AdminRoutes />} />
        <Route path="/owner/*" element={<OwnerRoutes />} />
        <Route
          path="*"
          element={
            <MainLayout>
              <Routes>
                <Route path="/" element={<Navigate to="/home" replace />} />
                <Route path="/home" element={<HomePage />} />
                <Route path="/fields" element={<SearchResultsPage />} />
                <Route path="/fields/:id" element={<FieldDetailPage />} />
                <Route path="/booking" element={<BookingPage />} />
                <Route
                  path="/account/profile"
                  element={
                    <ProtectedRoute>
                      <AccountProfilePage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/account/bookings"
                  element={
                    <ProtectedRoute>
                      <AccountBookingsPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="*" element={<Navigate to="/home" replace />} />
              </Routes>
            </MainLayout>
          }
        />
      </Routes>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
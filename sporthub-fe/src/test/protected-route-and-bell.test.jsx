import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthContext } from "../hooks/use-auth";
import ProtectedRoute from "../components/auth/protected-route";
import UserMenu from "../components/navigation/user-menu";

function renderWithAuth(ui, authValue, initialEntries = ["/"]) {
  return render(
    <AuthContext.Provider value={authValue}>
      <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
    </AuthContext.Provider>
  );
}

describe("ProtectedRoute RBAC & UserMenu Notification Bell", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("blocks unauthenticated guest and non-admin PLAYER from /admin while allowing ADMIN", () => {
    const guestAuth = { user: null, isLoading: false, openAuthModal: vi.fn() };
    const { unmount } = renderWithAuth(
      <Routes>
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["ADMIN", "STAFF"]}>
              <div>Admin Secret</div>
            </ProtectedRoute>
          }
        />
      </Routes>,
      guestAuth,
      ["/admin"]
    );
    expect(screen.queryByText("Admin Secret")).not.toBeInTheDocument();
    expect(screen.getByText(/Vui lòng đăng nhập/i)).toBeInTheDocument();
    unmount();

    const playerAuth = { user: { id: 2, role: "PLAYER", fullName: "Cầu thủ" }, isLoading: false };
    const { unmount: unmount2 } = renderWithAuth(
      <Routes>
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["ADMIN", "STAFF"]}>
              <div>Admin Secret</div>
            </ProtectedRoute>
          }
        />
      </Routes>,
      playerAuth,
      ["/admin"]
    );
    expect(screen.queryByText("Admin Secret")).not.toBeInTheDocument();
    expect(screen.getByText(/Không có quyền truy cập/i)).toBeInTheDocument();
    unmount2();

    const adminAuth = { user: { id: 1, role: "ADMIN", fullName: "Quản trị" }, isLoading: false };
    renderWithAuth(
      <Routes>
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["ADMIN", "STAFF"]}>
              <div>Admin Secret</div>
            </ProtectedRoute>
          }
        />
      </Routes>,
      adminAuth,
      ["/admin"]
    );
    expect(screen.getByText("Admin Secret")).toBeInTheDocument();
  });

  it("loads live notifications in UserMenu bell, marks one as read, and shows real role links", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation((url, opts = {}) => {
      if (String(url).includes("/notifications/10/read") && opts.method === "PATCH") {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({
            id: 10,
            type: "OWNER_APPROVAL_REQUEST",
            title: "Chủ sân mới chờ duyệt",
            message: "Chủ sân A vừa đăng ký",
            targetUrl: "/admin/users",
            isRead: true,
            createdAt: "2026-12-18T02:00:00Z",
          }),
        });
      }
      if (String(url).includes("/notifications")) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({
            unreadCount: 1,
            items: [
              {
                id: 10,
                type: "OWNER_APPROVAL_REQUEST",
                title: "Chủ sân mới chờ duyệt",
                message: "Chủ sân A vừa đăng ký",
                targetUrl: "/admin/users",
                isRead: false,
                createdAt: "2026-12-18T02:00:00Z",
              },
            ],
          }),
        });
      }
      return Promise.resolve({ ok: true, status: 200, json: async () => ({}) });
    });

    const user = userEvent.setup();
    renderWithAuth(
      <UserMenu
        user={{ id: 1, username: "admin1", fullName: "Admin Root", role: "ADMIN" }}
        onLogout={vi.fn()}
      />,
      { user: { id: 1, role: "ADMIN" }, token: "tok123" }
    );

    await waitFor(() => {
      expect(screen.getByText("1")).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: "Thông báo" }));
    expect(screen.getByText("Chủ sân mới chờ duyệt")).toBeInTheDocument();

    await user.click(screen.getByText("Chủ sân mới chờ duyệt"));
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining("/notifications/10/read"),
        expect.objectContaining({ method: "PATCH" })
      );
    });

    await user.click(screen.getByRole("button", { name: "Menu tài khoản" }));
    expect(screen.getByRole("link", { name: /Trang quản trị/i })).toHaveAttribute("href", "/admin");
    expect(screen.getByRole("link", { name: /Thông tin tài khoản/i })).toHaveAttribute("href", "/account/profile");
  });
});

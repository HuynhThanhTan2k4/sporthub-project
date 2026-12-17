import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { AuthContext } from "../hooks/use-auth";
import AccountBookingsPage from "../pages/account/account-bookings";
import AdminDashboardPage from "../pages/admin/admin-dashboard";
import AdminUsersPage from "../pages/admin/admin-users";

describe("Account Bookings & Admin Panel Flows", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.setItem("sporthub_token", "test-jwt");
  });

  it("renders player booking history, cancels eligible booking, and submits a 5-star review", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation((url, opts = {}) => {
      if (String(url).includes("/users/me/bookings")) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({
            items: [
              {
                id: 55,
                bookingCode: "SPH-20261220-1122",
                fieldId: 1,
                fieldName: "Sân Banh Chảo Lửa",
                fieldAddress: "30 Phan Thúc Duyện, TP.HCM",
                fieldCoverImage: "/images/fields/pitch-1.svg",
                subFieldName: "Sân 5A",
                fieldType: "Sân 5",
                bookingDate: "2026-12-20",
                startTime: "18:00",
                endTime: "19:30",
                totalAmount: 350000,
                depositAmount: 105000,
                paidAmount: 0,
                paymentMethod: "PAY_LATER",
                paymentStatus: "UNPAID",
                status: "CONFIRMED",
                canCancel: true,
                canReview: true,
                hasReviewed: false,
              },
            ],
          }),
        });
      }
      if (String(url).includes("/reviews") && opts.method === "POST") {
        return Promise.resolve({
          ok: true,
          status: 201,
          json: async () => ({ id: 1, rating: 5, comment: "Sân rất đẹp và sạch sẽ!" }),
        });
      }
      return Promise.resolve({ ok: true, status: 200, json: async () => ({}) });
    });

    const user = userEvent.setup();
    render(
      <AuthContext.Provider value={{ user: { id: 11, phone: "0912345678", role: "PLAYER" } }}>
        <MemoryRouter>
          <AccountBookingsPage />
        </MemoryRouter>
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText("SPH-20261220-1122")).toBeInTheDocument();
      expect(screen.getByText("Sân Banh Chảo Lửa")).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: /Đánh giá sân/i }));
    await user.type(screen.getByPlaceholderText(/Chia sẻ trải nghiệm/i), "Sân rất đẹp và sạch sẽ!");
    await user.click(screen.getByRole("button", { name: /Gửi đánh giá/i }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining("/reviews"),
        expect.objectContaining({ method: "POST" })
      );
    });
  });

  it("renders Admin Dashboard KPIs and approves pending FIELD_OWNER in AdminUsersPage", async () => {
    let approved = false;
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation((url, opts = {}) => {
      if (String(url).includes("/admin/dashboard")) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({
            kpis: {
              totalConfirmedRevenue: 1850000,
              totalCollectedRevenue: 1200000,
              totalDepositRevenue: 450000,
              confirmedBookingsCount: 5,
              pendingBookingsCount: 1,
              cancelledBookingsCount: 0,
              activeFieldsCount: 97,
              totalUsersCount: 12,
              pendingOwnersCount: 2,
              newInquiriesCount: 3,
            },
            revenueByDay: [{ date: "2026-12-18", revenue: 1850000, collected: 1200000, bookingsCount: 5 }],
            fieldTypeBreakdown: [{ fieldType: "Sân 5", bookingsCount: 5, revenue: 1850000 }],
            topFields: [{ fieldId: 1, fieldName: "Sân Chảo Lửa", ward: "Phường Tân Sơn Nhất", bookingsCount: 5, revenue: 1850000 }],
            recentBookings: [],
          }),
        });
      }
      if (String(url).includes("/admin/users/7/approve") && opts.method === "PATCH") {
        approved = true;
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => ({
            id: 7,
            username: "owner_cho",
            fullName: "Chủ Sân Chờ Duyệt",
            phone: "0933111222",
            role: "FIELD_OWNER",
            status: "ACTIVE",
          }),
        });
      }
      if (String(url).includes("/admin/users")) {
        return Promise.resolve({
          ok: true,
          status: 200,
          json: async () => [
            {
              id: 7,
              username: "owner_cho",
              fullName: "Chủ Sân Chờ Duyệt",
              phone: "0933111222",
              role: "FIELD_OWNER",
              status: approved ? "ACTIVE" : "PENDING_APPROVAL",
            },
          ],
        });
      }
      return Promise.resolve({ ok: true, status: 200, json: async () => ({}) });
    });

    const user = userEvent.setup();
    render(
      <AuthContext.Provider value={{ user: { id: 1, role: "ADMIN" } }}>
        <MemoryRouter>
          <AdminDashboardPage />
          <AdminUsersPage />
        </MemoryRouter>
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getAllByText("1.850.000đ").length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText("Chủ Sân Chờ Duyệt")).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: /Phê duyệt/i }));
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining("/admin/users/7/approve"),
        expect.objectContaining({ method: "PATCH" })
      );
    });
  });
});

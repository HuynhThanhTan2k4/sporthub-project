import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import ThemeProvider from "../contexts/theme-context";
import ThemeToggle from "../components/ui/theme-toggle";
import { AuthContext } from "../hooks/use-auth";
import WorkspaceLayout from "../layouts/workspace-layout";
import CustomSelect from "../components/ui/custom-select";
import CustomCheckbox from "../components/ui/custom-checkbox";
import ConfirmDialog from "../components/ui/confirm-dialog";

describe("Theme Engine & Viewport-Locked WorkspaceLayout", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove("dark");
    delete document.documentElement.dataset.theme;
  });

  it("reads persisted dark theme, toggles to light, and updates html class + localStorage", async () => {
    localStorage.setItem("sporthub_theme", "dark");
    const user = userEvent.setup();

    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>
    );

    expect(document.documentElement.classList.contains("dark")).toBe(true);
    const toggleBtn = screen.getByRole("button", { name: "Chuyển sang giao diện sáng" });
    await user.click(toggleBtn);

    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(localStorage.getItem("sporthub_theme")).toBe("light");
    expect(
      screen.getByRole("button", { name: "Chuyển sang giao diện tối" })
    ).toBeInTheDocument();
  });

  it("locks WorkspaceLayout sidebar to viewport height (h-dvh) with independent main scroll", () => {
    const { container } = render(
      <ThemeProvider>
        <AuthContext.Provider
          value={{ user: { id: 1, fullName: "Admin Root", role: "ADMIN" }, logout: vi.fn() }}
        >
          <MemoryRouter>
            <WorkspaceLayout
              title="SportHub Admin"
              navItems={[{ to: "/admin", label: "Tổng quan", end: true }]}
            >
              <div>Nội dung bảng dài</div>
            </WorkspaceLayout>
          </MemoryRouter>
        </AuthContext.Provider>
      </ThemeProvider>
    );

    const aside = container.querySelector("aside");
    const main = container.querySelector("main");

    expect(aside).toHaveClass("h-dvh", "shrink-0");
    expect(main).toHaveClass("overflow-y-auto");
    expect(
      screen.getByRole("button", { name: /Chuyển sang giao diện (tối|sáng)/i })
    ).toBeInTheDocument();
  });

  it("renders CustomSelect, CustomCheckbox, and ConfirmDialog without native select", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onCheck = vi.fn();
    const onConfirm = vi.fn();

    const { container } = render(
      <MemoryRouter>
        <CustomSelect
          ariaLabel="Lọc trạng thái sân"
          value=""
          onChange={onSelect}
          options={[
            { value: "", label: "Tất cả trạng thái" },
            { value: "ACTIVE", label: "Hoạt động", dotClass: "bg-emerald-500" },
            { value: "INACTIVE", label: "Tạm ngưng", dotClass: "bg-amber-500" },
          ]}
        />
        <CustomCheckbox label="Giờ vàng" checked={false} onChange={onCheck} />
        <ConfirmDialog
          isOpen
          title="Xác nhận xóa"
          message="Bạn chắc chắn muốn xóa?"
          onConfirm={onConfirm}
          onCancel={vi.fn()}
        />
      </MemoryRouter>
    );

    expect(container.querySelector("select")).toBeNull();

    await user.click(screen.getByRole("button", { name: "Lọc trạng thái sân" }));
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    await user.click(screen.getByRole("option", { name: "Hoạt động" }));
    expect(onSelect).toHaveBeenCalledWith("ACTIVE");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();

    await user.click(screen.getByText("Giờ vàng"));
    expect(onCheck).toHaveBeenCalledWith(true, expect.anything());

    await user.click(screen.getByRole("button", { name: "Xác nhận" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});

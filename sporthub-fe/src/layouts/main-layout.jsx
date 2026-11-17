import Navbar from "./navbar";
import Footer from "./footer";

export default function MainLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      {/* ===== 1. THANH ĐIỀU HƯỚNG ===== */}
      <Navbar />

      {/* ===== 2. VÙNG NỘI DUNG TRANG ===== */}
      <main className="flex-1">{children}</main>

      {/* ===== 3. CHÂN TRANG ===== */}
      <Footer />
    </div>
  );
}

import HeroSection from "./sections/hero-section";
import FieldTypesSection from "./sections/field-types-section";
import FeaturedFieldsSection from "./sections/field-section";
import BookingStepsSection from "./sections/booking-steps-section";
import ReviewSection from "./sections/review-section";
import ContactSection from "./sections/contact-section";

export default function HomePage() {
  return (
    <div>
      {/* ===== 1. HERO & TÌM KIẾM NHANH ===== */}
      <HeroSection />

      {/* ===== 2. DANH MỤC LOẠI SÂN ===== */}
      <FieldTypesSection />

      {/* ===== 3. SÂN BÓNG NỔI BẬT ===== */}
      <FeaturedFieldsSection />

      {/* ===== 4. HƯỚNG DẪN ĐẶT SÂN 4 BƯỚC ===== */}
      <BookingStepsSection />

      {/* ===== 5. ĐÁNH GIÁ & CAM KẾT MINH BẠCH ===== */}
      <ReviewSection />

      {/* ===== 6. KẾT NỐI & ĐĂNG KÝ ĐỐI TÁC ===== */}
      <ContactSection />
    </div>
  );
}
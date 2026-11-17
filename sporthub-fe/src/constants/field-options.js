export const FIELDS_PER_PAGE = 10;

// ===== 1. DANH SÁCH LOẠI SÂN =====
export const FIELD_TYPE_OPTIONS = [
  { value: "Sân 5", label: "Sân 5 người" },
  { value: "Sân 7", label: "Sân 7 người" },
  { value: "Sân 11", label: "Sân 11 người" },
];

// ===== 2. DANH SÁCH KHUNG GIỜ BẮT ĐẦU =====
export const TIME_OPTIONS = [
  "05:00", "06:00", "07:00", "08:00", "09:00", "10:00",
  "14:00", "15:00", "16:00", "17:00", "17:30",
  "18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00", "21:30",
];

// ===== 4. DANH SÁCH TIÊU CHÍ SẮP XẾP =====
export const SORT_OPTIONS = [
  { value: "rating", label: "Đánh giá cao nhất" },
  { value: "reviews", label: "Nhiều đánh giá nhất" },
];
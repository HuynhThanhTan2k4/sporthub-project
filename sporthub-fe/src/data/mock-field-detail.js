import { TODAY_DATE } from "../utils/date-utils";

// ===== 1. DỮ LIỆU DỰ PHÒNG KHI F5 TRỰC TIẾP /fields/:id (CHƯA CÓ API GET /api/fields/{id}) =====
export const FALLBACK_FIELD = {
  id: 1,
  name: "Sân bóng Chảo Lửa",
  address: "30 Phan Thúc Duyện, Phường Tân Sơn Nhất, TP.HCM",
  ward: "Phường Tân Sơn Nhất",
  legacyArea: "Quận Tân Bình",
  phone: "0909 123 456",
  rating: 4.8,
  reviewsCount: 246,
  coverImage:
    "https://images.unsplash.com/photo-1575361204480-aadea25e6e68?auto=format&fit=crop&w=1200&q=80",
  googleMapsUrl: "https://maps.google.com/?q=San+bong+Chao+Lua+TPHCM",
  fieldTypes: ["Sân 5", "Sân 7", "Sân 11"],
};

// ===== 2. KHUNG GIỜ CỐ ĐỊNH 90 PHÚT =====
export const SCHEDULE_SLOTS_90M = [
  { id: "0600-0730", startTime: "06:00", endTime: "07:30", isPeakHour: false },
  { id: "0730-0900", startTime: "07:30", endTime: "09:00", isPeakHour: false },
  { id: "0900-1030", startTime: "09:00", endTime: "10:30", isPeakHour: false },
  { id: "1400-1530", startTime: "14:00", endTime: "15:30", isPeakHour: false },
  { id: "1530-1700", startTime: "15:30", endTime: "17:00", isPeakHour: false },
  { id: "1700-1830", startTime: "17:00", endTime: "18:30", isPeakHour: true },
  { id: "1830-2000", startTime: "18:30", endTime: "20:00", isPeakHour: true },
  { id: "2000-2130", startTime: "20:00", endTime: "21:30", isPeakHour: true },
  { id: "2130-2300", startTime: "21:30", endTime: "23:00", isPeakHour: false },
];

// ===== 3. CẤU HÌNH MẪU SÂN CON & GIÁ THEO TỪNG LOẠI SÂN =====
const SUB_FIELD_TEMPLATES = {
  "Sân 5": {
    label: "Sân 5 người",
    regularPrice: 320000,
    peakPrice: 480000,
    subFields: [
      { id: "5A", name: "Sân 5A" },
      { id: "5B", name: "Sân 5B" },
      { id: "5C", name: "Sân 5C" },
      { id: "5D", name: "Sân 5D" },
    ],
  },
  "Sân 7": {
    label: "Sân 7 người",
    regularPrice: 560000,
    peakPrice: 840000,
    subFields: [
      { id: "7A", name: "Sân 7A" },
      { id: "7B", name: "Sân 7B" },
      { id: "7C", name: "Sân 7C" },
    ],
  },
  "Sân 11": {
    label: "Sân 11 người",
    regularPrice: 1200000,
    peakPrice: 1800000,
    subFields: [{ id: "11A", name: "Sân 11A" }],
  },
};

// ===== 4. TẠO NHÓM SÂN CON THEO fieldTypes CỦA CỤM SÂN =====
export function buildSubFieldGroups(fieldTypes = []) {
  const activeTypes =
    Array.isArray(fieldTypes) && fieldTypes.length > 0
      ? fieldTypes.filter((type) => SUB_FIELD_TEMPLATES[type])
      : ["Sân 5", "Sân 7"];

  return activeTypes.map((type) => {
    const template = SUB_FIELD_TEMPLATES[type];
    return {
      type,
      label: template.label,
      regularPrice: template.regularPrice,
      peakPrice: template.peakPrice,
      subFields: template.subFields.map((item) => ({
        ...item,
        type,
        regularPrice: template.regularPrice,
        peakPrice: template.peakPrice,
      })),
    };
  });
}

// ===== 5. SINH TRẠNG THÁI Ô LỊCH MINH HỌA ỔN ĐỊNH THEO NGÀY =====
export function getMockSlotStatus(fieldId, dateString, subFieldId, slotIndex, slot) {
  if (dateString === TODAY_DATE && slotIndex < 2) {
    return "PAST";
  }

  const seed = `${fieldId}-${dateString}-${subFieldId}-${slot.id}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 997;
  }

  if (slot.isPeakHour) {
    if (hash % 10 < 3) return "BOOKED";
    if (hash % 10 === 3) return "HOLDING";
    return "AVAILABLE";
  }

  if (hash % 11 < 2) return "BOOKED";
  if (hash % 17 === 0) return "HOLDING";
  return "AVAILABLE";
}

export function formatCurrencyVnd(amount) {
  return `${amount.toLocaleString("vi-VN")}đ`;
}

export function formatShortPrice(amount) {
  return `${Math.round(amount / 1000)}k`;
}


// ===== 6. GHÉP LỊCH TRẠNG THÁI CHO TỪNG NHÓM SÂN (SAU NÀY THAY BẰNG DỮ LIỆU API) =====
export function buildGroupSchedules(fieldId, dateString, groups = []) {
  return groups.map((group) => {
    const rows = group.subFields.map((subField) => ({
      subField,
      statuses: SCHEDULE_SLOTS_90M.map((slot, slotIdx) =>
        getMockSlotStatus(fieldId, dateString, subField.id, slotIdx, slot)
      ),
    }));
    const availableCount = rows
      .flatMap((row) => row.statuses)
      .filter((status) => status === "AVAILABLE").length;

    return { group, rows, availableCount };
  });
}

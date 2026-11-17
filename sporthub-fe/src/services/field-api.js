import apiClient from "./api-client";

// ===== 1. CHUẨN HÓA DỮ LIỆU TỪ BACKEND CHO FIELDCARD =====
function normalizeField(rawField) {
  return {
    id: rawField.id,
    name: rawField.name,
    coverImage: rawField.coverImage,
    address: rawField.address,
    ward: rawField.ward || "",
    legacyArea: rawField.legacyArea || "",
    phone: rawField.phone,
    rating: rawField.rating,
    reviewsCount: rawField.reviewsCount,
    googleMapsUrl: rawField.googleMapsUrl,
    fieldTypes: Array.isArray(rawField.fieldTypes) ? rawField.fieldTypes : [],
  };
}

// ===== 2. LẤY & LỌC DANH SÁCH SÂN BÓNG (GET /api/fields) =====
export async function getFields({ q = "", wards = [], types = [] } = {}) {
  const params = new URLSearchParams();

  if (q.trim()) {
    params.set("q", q.trim());
  }
  wards.forEach((ward) => {
    if (ward && ward.trim()) params.append("ward", ward.trim());
  });
  types.forEach((type) => {
    if (type && type.trim()) params.append("type", type.trim());
  });

  const query = params.toString();
  const rawFields = await apiClient.get(query ? `/fields?${query}` : "/fields", {
    skipAuth: true,
  });
  return Array.isArray(rawFields) ? rawFields.map(normalizeField) : [];
}

// ===== 3. LẤY TOP 3 SÂN BÓNG NỔI BẬT CHO TRANG CHỦ (GET /api/fields/featured) =====
export async function getFeaturedFields() {
  const rawFields = await apiClient.get("/fields/featured", { skipAuth: true });
  return Array.isArray(rawFields) ? rawFields.map(normalizeField) : [];
}

// ===== 4. LẤY DANH SÁCH PHƯỜNG/XÃ ĐANG CÓ SÂN (GET /api/fields/wards) =====
export async function getFieldWards() {
  const rawWards = await apiClient.get("/fields/wards", { skipAuth: true });
  return Array.isArray(rawWards) ? rawWards : [];
}
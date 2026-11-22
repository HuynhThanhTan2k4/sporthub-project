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
  if (!Array.isArray(rawFields)) {
    throw new Error("Dữ liệu danh sách sân bóng từ máy chủ không đúng định dạng.");
  }

  return rawFields.map(normalizeField);
}

let pendingFeaturedPromise = null;

// ===== 3. LẤY TOP 3 SÂN BÓNG NỔI BẬT CHO TRANG CHỦ =====
export function getFeaturedFields() {
  if (!pendingFeaturedPromise) {
    pendingFeaturedPromise = apiClient
      .get("/fields/featured", { skipAuth: true })
      .then((rawFields) => {
        if (!Array.isArray(rawFields)) {
          throw new Error("Dữ liệu sân bóng nổi bật từ máy chủ không đúng định dạng.");
        }
        return rawFields.map(normalizeField);
      })
      .finally(() => {
        pendingFeaturedPromise = null;
      });
  }

  return pendingFeaturedPromise;
}

// ===== 4. LẤY DANH SÁCH PHƯỜNG/XÃ ĐANG CÓ SÂN =====
export async function getFieldWards() {
  const rawWards = await apiClient.get("/fields/wards", {
    skipAuth: true,
  });

  if (!Array.isArray(rawWards)) {
    throw new Error("Dữ liệu danh sách phường/xã từ máy chủ không đúng định dạng.");
  }

  return rawWards;
}
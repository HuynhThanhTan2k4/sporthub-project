// ===== 1. CHUẨN HÓA CHUỖI TIẾNG VIỆT KHÔNG DẤU =====
export function normalizeVietnameseText(value = "") {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");
}

// ===== 2. KHỚP TỪ KHÓA (CHẶN DÍNH SỐ PHÍA SAU KHI TỪ KHÓA KẾT THÚC BẰNG SỐ) =====
export function matchesNormalizedKeyword(rawText = "", normalizedKeyword = "") {
  if (!normalizedKeyword) return true;
  const normalizedText = normalizeVietnameseText(rawText);

  if (/\d$/.test(normalizedKeyword)) {
    const escaped = normalizedKeyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(?:^|[^\\p{L}\\d])${escaped}(?:$|[^\\d])`, "u").test(normalizedText);
  }

  return normalizedText.includes(normalizedKeyword);
}

// ===== 3. LỌC DANH SÁCH PHƯỜNG THEO TÊN PHƯỜNG HOẶC QUẬN CŨ (LEGACY AREA) =====
export function filterWardOptions(wardOptions = [], rawKeyword = "") {
  const keyword = normalizeVietnameseText(rawKeyword);
  if (!keyword) return wardOptions;

  return wardOptions.filter(
    (item) =>
      matchesNormalizedKeyword(item.ward, keyword) ||
      matchesNormalizedKeyword(item.legacyArea, keyword)
  );
}
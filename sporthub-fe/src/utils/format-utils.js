// ===== ĐỊNH DẠNG TIỀN TỆ VND DÙNG CHUNG CHO LUỒNG ĐẶT SÂN =====
export function formatCurrencyVnd(amount) {
  return `${Number(amount || 0).toLocaleString("vi-VN")}đ`;
}

export function formatShortPrice(amount) {
  return `${Math.round(Number(amount || 0) / 1000)}k`;
}
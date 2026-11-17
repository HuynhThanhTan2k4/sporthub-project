import apiClient from "./api-client";

// ===== 1. ĐĂNG KÝ TÀI KHOẢN MỚI (POST /api/auth/register) =====
export async function registerUser(payload) {
  return apiClient.post("/auth/register", payload);
}

// ===== 2. ĐĂNG NHẬP (POST /api/auth/login) -> TRẢ VỀ { message, token, user } =====
export async function loginUser(payload) {
  return apiClient.post("/auth/login", payload);
}

// ===== 3. LẤY HỒ SƠ NGƯỜI DÙNG HIỆN TẠI (GET /api/users/me) =====
export async function getCurrentUser(token) {
  if (!token) return null;
  try {
    return await apiClient.get("/users/me", { token });
  } catch (error) {
    if (error.status === 401) return null;
    throw error;
  }
}

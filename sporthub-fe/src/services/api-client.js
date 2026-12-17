// ===== LỚP GỌI API DÙNG CHUNG (DỰA TRÊN FETCH BẢN ĐỊA) =====
// Đọc Base URL từ biến môi trường Vite, mặc định là "/api" để đi qua Vite dev proxy
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/+$/, "");

/**
 * Chuẩn hóa URL để tránh lặp prefix hoặc lỗi thừa dấu gạch chéo
 * @param {string} endpoint - Đường dẫn API tương đối hoặc tuyệt đối
 * @returns {string} URL đã được chuẩn hóa
 */
function normalizeUrl(endpoint = "") {
  if (endpoint.startsWith("http://") || endpoint.startsWith("https://")) {
    return endpoint;
  }

  const cleanPath = endpoint.replace(/^\/+/, "");
  const cleanPrefix = API_BASE_URL.replace(/^\/+/, "");

  // Tránh lặp prefix ví dụ /api/api/...
  if (cleanPrefix && cleanPath.startsWith(cleanPrefix)) {
    return `/${cleanPath}`;
  }

  return `${API_BASE_URL}/${cleanPath}`;
}

/**
 * Xử lý và trích xuất dữ liệu JSON từ Response
 * Giữ nguyên hợp đồng lỗi: ném Error kèm .status và .data
 */
async function parseResponse(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const errorMessage =
      response.status >= 500 && response.status < 600
        ? `Lỗi hệ thống (${response.status}).`
        : data.message || `Yêu cầu thất bại (${response.status}).`;
    const error = new Error(errorMessage);
    error.status = response.status;
    error.data = data;
    throw error;
  }
  return data;
}

/**
 * Hàm gọi API trung tâm của toàn bộ ứng dụng
 * @param {string} endpoint - Đường dẫn API, ví dụ: "/auth/login", "/users/me"
 * @param {object} options - Cấu hình fetch bổ sung (method, body, headers, token, skipAuth)
 */
export async function apiClient(endpoint, options = {}) {
  const {
    method = "GET",
    headers = {},
    body,
    token,
    skipAuth = false,
    ...restOptions
  } = options;

  const url = normalizeUrl(endpoint);
  const requestHeaders = { ...headers };

  // 1. Tự động gắn Content-Type json nếu body là plain object
  if (
    body &&
    !(body instanceof FormData) &&
    typeof body === "object" &&
    !requestHeaders["Content-Type"]
  ) {
    requestHeaders["Content-Type"] = "application/json";
  }

  // 2. Tự động gắn token xác thực Bearer (ưu tiên token truyền vào, sau đó tới localStorage)
  const authToken = token || (!skipAuth ? localStorage.getItem("sporthub_token") : null);
  if (authToken && !requestHeaders["Authorization"]) {
    requestHeaders["Authorization"] = `Bearer ${authToken}`;
  }

  const config = {
    method,
    headers: requestHeaders,
    ...restOptions,
  };

  // 3. Chuẩn hóa body nếu cần gửi JSON string
  if (body !== undefined) {
    config.body =
      body instanceof FormData || typeof body === "string"
        ? body
        : JSON.stringify(body);
  }

  const response = await fetch(url, config);
  return parseResponse(response);
}

// ===== CÁC HÀM TIỆN ÍCH METHOD RÚT GỌN =====
apiClient.get = (endpoint, options) => apiClient(endpoint, { ...options, method: "GET" });
apiClient.post = (endpoint, body, options) => apiClient(endpoint, { ...options, method: "POST", body });
apiClient.put = (endpoint, body, options) => apiClient(endpoint, { ...options, method: "PUT", body });
apiClient.patch = (endpoint, body, options) => apiClient(endpoint, { ...options, method: "PATCH", body });
apiClient.delete = (endpoint, options) => apiClient(endpoint, { ...options, method: "DELETE" });

export default apiClient;
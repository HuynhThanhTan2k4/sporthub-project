import apiClient from "./api-client";

export async function registerUser(payload) {
  return apiClient.post("/auth/register", payload);
}

export async function loginUser(payload) {
  return apiClient.post("/auth/login", payload);
}

export async function getCurrentUser(token) {
  if (!token) return null;
  try {
    return await apiClient.get("/users/me", { token });
  } catch (error) {
    if (error.status === 401) return null;
    throw error;
  }
}

export async function updateMyProfile(payload) {
  return apiClient.put("/users/me", payload);
}

export async function changeMyPassword(payload) {
  return apiClient.put("/users/me/password", payload);
}

export async function getMyBookings() {
  return apiClient.get("/users/me/bookings");
}

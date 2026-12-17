import apiClient from "./api-client";

export async function getNotifications() {
  return apiClient.get("/notifications");
}

export async function markNotificationRead(id) {
  return apiClient.patch(`/notifications/${id}/read`);
}

export async function markAllNotificationsRead() {
  return apiClient.patch("/notifications/read-all");
}

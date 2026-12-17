import apiClient from "./api-client";

function toQuery(params = {}) {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && String(v).trim() !== "") {
      sp.set(k, String(v).trim());
    }
  });
  const q = sp.toString();
  return q ? `?${q}` : "";
}

// ===== MEDIA UPLOAD =====
export async function uploadFieldImage(file) {
  const formData = new FormData();
  formData.append("file", file);
  return apiClient.post("/media/upload", formData);
}

// ===== ADMIN ENDPOINTS =====
export async function getAdminDashboard(params = {}) {
  return apiClient.get(`/admin/dashboard${toQuery(params)}`);
}

export async function getAdminFields(params = {}) {
  return apiClient.get(`/admin/fields${toQuery(params)}`);
}

export async function getAdminFieldWorkspace(fieldId) {
  return apiClient.get(`/admin/fields/${fieldId}/manage`);
}

export async function createAdminField(payload) {
  return apiClient.post("/admin/fields", payload);
}

export async function updateAdminField(fieldId, payload) {
  return apiClient.put(`/admin/fields/${fieldId}`, payload);
}

export async function bulkUpdateAdminFieldStatus(fieldIds, status) {
  return apiClient.patch("/admin/fields/bulk-status", { fieldIds, status });
}

export async function deleteAdminField(fieldId) {
  return apiClient.delete(`/admin/fields/${fieldId}`);
}

export async function createAdminSubField(fieldId, payload) {
  return apiClient.post(`/admin/fields/${fieldId}/sub-fields`, payload);
}

export async function updateAdminSubField(fieldId, subId, payload) {
  return apiClient.put(`/admin/fields/${fieldId}/sub-fields/${subId}`, payload);
}

export async function deleteAdminSubField(fieldId, subId) {
  return apiClient.delete(`/admin/fields/${fieldId}/sub-fields/${subId}`);
}

export async function createAdminPricingRule(fieldId, payload) {
  return apiClient.post(`/admin/fields/${fieldId}/pricing-rules`, payload);
}

export async function updateAdminPricingRule(fieldId, ruleId, payload) {
  return apiClient.put(`/admin/fields/${fieldId}/pricing-rules/${ruleId}`, payload);
}

export async function deleteAdminPricingRule(fieldId, ruleId) {
  return apiClient.delete(`/admin/fields/${fieldId}/pricing-rules/${ruleId}`);
}

export async function getAdminBookings(params = {}) {
  return apiClient.get(`/admin/bookings${toQuery(params)}`);
}

export async function reconcileAdminBookingPayment(bookingId, payload) {
  return apiClient.patch(`/admin/bookings/${bookingId}/payment`, payload);
}

export async function cancelAdminBooking(bookingId, reason) {
  return apiClient.patch(`/admin/bookings/${bookingId}/cancel`, { reason });
}

export async function expireOverdueAdminBookings() {
  return apiClient.post("/admin/bookings/expire-overdue");
}

export async function getAdminUsers(params = {}) {
  return apiClient.get(`/admin/users${toQuery(params)}`);
}

export async function createAdminUser(payload) {
  return apiClient.post("/admin/users", payload);
}

export async function approveAdminUser(userId) {
  return apiClient.patch(`/admin/users/${userId}/approve`);
}

export async function changeAdminUserStatus(userId, status) {
  return apiClient.patch(`/admin/users/${userId}/status`, { status });
}

export async function changeAdminUserRole(userId, role) {
  return apiClient.patch(`/admin/users/${userId}/role`, { role });
}

export async function getAdminReviews() {
  return apiClient.get("/admin/reviews");
}

export async function toggleAdminReviewVisibility(reviewId, isVisible) {
  return apiClient.patch(`/admin/reviews/${reviewId}/visibility`, { isVisible });
}

export async function deleteAdminReview(reviewId) {
  return apiClient.delete(`/admin/reviews/${reviewId}`);
}

export async function getAdminInquiries(params = {}) {
  return apiClient.get(`/admin/inquiries${toQuery(params)}`);
}

export async function updateAdminInquiry(id, payload) {
  return apiClient.patch(`/admin/inquiries/${id}`, payload);
}

export async function getAdminNewsletter() {
  return apiClient.get("/admin/newsletter");
}

export async function getAdminSettings() {
  return apiClient.get("/admin/settings");
}

export async function updateAdminSettings(updates) {
  return apiClient.put("/admin/settings", updates);
}

export async function getAdminAuditLogs(params = {}) {
  return apiClient.get(`/admin/audit-logs${toQuery(params)}`);
}

export async function downloadAdminCsv(resource, params = {}, filename = "export.csv") {
  const base = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/+$/, "");
  const token = localStorage.getItem("sporthub_token");
  const response = await fetch(`${base}/admin/exports/${resource}${toQuery(params)}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!response.ok) {
    throw new Error("Không thể xuất tệp CSV. Vui lòng thử lại.");
  }
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// ===== OWNER ENDPOINTS =====
export async function getOwnerDashboard() {
  return apiClient.get("/owner/dashboard");
}

export async function getOwnerFields(params = {}) {
  return apiClient.get(`/owner/fields${toQuery(params)}`);
}

export async function getOwnerFieldWorkspace(fieldId) {
  return apiClient.get(`/owner/fields/${fieldId}/manage`);
}

export async function createOwnerField(payload) {
  return apiClient.post("/owner/fields", payload);
}

export async function updateOwnerField(fieldId, payload) {
  return apiClient.put(`/owner/fields/${fieldId}`, payload);
}

export async function createOwnerSubField(fieldId, payload) {
  return apiClient.post(`/owner/fields/${fieldId}/sub-fields`, payload);
}

export async function updateOwnerSubField(fieldId, subId, payload) {
  return apiClient.put(`/owner/fields/${fieldId}/sub-fields/${subId}`, payload);
}

export async function deleteOwnerSubField(fieldId, subId) {
  return apiClient.delete(`/owner/fields/${fieldId}/sub-fields/${subId}`);
}

export async function createOwnerPricingRule(fieldId, payload) {
  return apiClient.post(`/owner/fields/${fieldId}/pricing-rules`, payload);
}

export async function updateOwnerPricingRule(fieldId, ruleId, payload) {
  return apiClient.put(`/owner/fields/${fieldId}/pricing-rules/${ruleId}`, payload);
}

export async function deleteOwnerPricingRule(fieldId, ruleId) {
  return apiClient.delete(`/owner/fields/${fieldId}/pricing-rules/${ruleId}`);
}

export async function getOwnerBookings(params = {}) {
  return apiClient.get(`/owner/bookings${toQuery(params)}`);
}

export async function reconcileOwnerBookingPayment(bookingId, payload) {
  return apiClient.patch(`/owner/bookings/${bookingId}/payment`, payload);
}

export async function cancelOwnerBooking(bookingId, reason) {
  return apiClient.patch(`/owner/bookings/${bookingId}/cancel`, { reason });
}

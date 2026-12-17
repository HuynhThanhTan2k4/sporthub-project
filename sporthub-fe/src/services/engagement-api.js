import apiClient from "./api-client";

export async function getFeaturedReviews() {
  return apiClient.get("/reviews/featured", { skipAuth: true });
}

export async function getFieldReviews(fieldId) {
  return apiClient.get(`/fields/${fieldId}/reviews`, { skipAuth: true });
}

export async function createReview(payload) {
  return apiClient.post("/reviews", payload);
}

export async function submitContactInquiry(payload) {
  return apiClient.post("/inquiries", payload, { skipAuth: true });
}

export async function subscribeNewsletter(email) {
  return apiClient.post("/newsletter/subscribe", { email }, { skipAuth: true });
}

export async function getPublicSettings() {
  return apiClient.get("/settings/public", { skipAuth: true });
}

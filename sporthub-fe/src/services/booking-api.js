import apiClient from "./api-client";

export async function holdBooking(payload) {
  return apiClient.post("/bookings/hold", payload);
}

export async function getBookingByCode(bookingCode, phone = "") {
  const query = phone ? `?phone=${encodeURIComponent(phone)}` : "";
  return apiClient.get(`/bookings/${encodeURIComponent(bookingCode)}${query}`);
}

export async function confirmBookingPayment(bookingCode, payload) {
  return apiClient.post(`/bookings/${encodeURIComponent(bookingCode)}/confirm`, payload);
}

export async function cancelBookingOrder(bookingCode, payload) {
  return apiClient.post(`/bookings/${encodeURIComponent(bookingCode)}/cancel`, payload);
}

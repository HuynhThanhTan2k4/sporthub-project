package com.sporthub;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MvcResult;
import tools.jackson.databind.JsonNode;

import java.time.LocalDate;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class BookingLifecycleAndEngagementIntegrationTest extends AbstractIntegrationTest {

    private record SeededPitch(Long ownerId, Long fieldId, Long subFieldId, Long normalRuleId, Long peakRuleId) {}

    private SeededPitch seedPitchData() {
        Long ownerId = seedUser("owner1", "0902000001", "owner1@sporthub.vn", "FIELD_OWNER", "ACTIVE");
        Long fieldId = jdbcTemplate.queryForObject("""
                INSERT INTO fields (owner_id, name, street_address, ward, city, legacy_area, phone, cover_image, rating, reviews_count, status)
                VALUES (?, 'Sân Bóng Chảo Lửa', '30 Phan Thúc Duyện', 'Phường Tân Sơn Nhất', 'TP.HCM', 'Quận Tân Bình', '0909111222', '/images/fields/pitch-1.svg', 4.5, 2, 'ACTIVE')
                RETURNING id
                """, Long.class, ownerId);

        Long subFieldId = jdbcTemplate.queryForObject("""
                INSERT INTO sub_fields (field_id, name, field_type, status)
                VALUES (?, 'Sân 5A', 'Sân 5', 'ACTIVE')
                RETURNING id
                """, Long.class, fieldId);

        Long normalRuleId = jdbcTemplate.queryForObject("""
                INSERT INTO pricing_rules (field_id, field_type, start_time, end_time, price, is_peak_hour, allow_pay_later, deposit_percent, is_active)
                VALUES (?, 'Sân 5', '08:00', '09:30', 300000, FALSE, TRUE, 30, TRUE)
                RETURNING id
                """, Long.class, fieldId);

        Long peakRuleId = jdbcTemplate.queryForObject("""
                INSERT INTO pricing_rules (field_id, field_type, start_time, end_time, price, is_peak_hour, allow_pay_later, deposit_percent, is_active)
                VALUES (?, 'Sân 5', '18:30', '20:00', 450000, TRUE, FALSE, 30, TRUE)
                RETURNING id
                """, Long.class, fieldId);

        return new SeededPitch(ownerId, fieldId, subFieldId, normalRuleId, peakRuleId);
    }

    @Test
    void peakBookingHoldConfirmHistoryNotificationAndReviewLifecycleWorks() throws Exception {
        SeededPitch pitch = seedPitchData();
        seedUser("player1", "0912345678", "p1@sporthub.vn", "PLAYER", "ACTIVE");
        seedUser("player2", "0988777666", "p2@sporthub.vn", "PLAYER", "ACTIVE");

        String player1Token = loginAndGetToken("player1", "secret123");
        String player2Token = loginAndGetToken("player2", "secret123");
        String ownerToken = loginAndGetToken("owner1", "secret123");
        String playDate = LocalDate.now().plusDays(3).toString();

        // 1. Hold peak-hour slot -> 201 Created, deposit 30% of 450000 = 135000, VietQR info included
        MvcResult holdRes = mockMvc.perform(post("/api/bookings/hold")
                        .header("Authorization", "Bearer " + player1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "subFieldId": %d,
                                  "pricingRuleId": %d,
                                  "bookingDate": "%s",
                                  "customerName": "Nguyễn Văn Cầu Thủ",
                                  "customerPhone": "0912345678",
                                  "customerEmail": "p1@sporthub.vn",
                                  "note": "Mượn áo bib cho 2 đội"
                                }
                                """.formatted(pitch.subFieldId(), pitch.peakRuleId(), playDate)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.paymentStatus").value("UNPAID"))
                .andExpect(jsonPath("$.totalAmount").value(450000))
                .andExpect(jsonPath("$.depositAmount").value(135000))
                .andExpect(jsonPath("$.bankQr.accountNo").value("0901234567"))
                .andExpect(jsonPath("$.bankQr.vietQrUrl").exists())
                .andReturn();

        JsonNode holdJson = jsonMapper.readTree(holdRes.getResponse().getContentAsString());
        String bookingCode = holdJson.get("bookingCode").asString();
        long bookingId = holdJson.get("id").asLong();

        // 2. Duplicate hold on the same active slot -> 409 Conflict
        mockMvc.perform(post("/api/bookings/hold")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "subFieldId": %d,
                                  "pricingRuleId": %d,
                                  "bookingDate": "%s",
                                  "customerName": "Khách Tranh Chỗ",
                                  "customerPhone": "0977111222"
                                }
                                """.formatted(pitch.subFieldId(), pitch.peakRuleId(), playDate)))
                .andExpect(status().isConflict());

        // 3. Peak hour rejects PAY_LATER -> 422 Unprocessable Entity
        mockMvc.perform(post("/api/bookings/" + bookingCode + "/confirm")
                        .header("Authorization", "Bearer " + player1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "paymentMethod": "PAY_LATER",
                                  "customerPhone": "0912345678"
                                }
                                """))
                .andExpect(status().isUnprocessableEntity());

        // 4. Confirm with QR_DEPOSIT -> 200 OK, CONFIRMED + PARTIALLY_PAID, notifies Owner
        mockMvc.perform(post("/api/bookings/" + bookingCode + "/confirm")
                        .header("Authorization", "Bearer " + player1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "paymentMethod": "QR_DEPOSIT",
                                  "customerPhone": "0912345678"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CONFIRMED"))
                .andExpect(jsonPath("$.paymentStatus").value("PARTIALLY_PAID"))
                .andExpect(jsonPath("$.paidAmount").value(135000));

        // Owner receives booking notification
        mockMvc.perform(get("/api/notifications")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.unreadCount").value(1));

        // 5. Player booking history lists the confirmed booking with canReview = true
        mockMvc.perform(get("/api/users/me/bookings")
                        .header("Authorization", "Bearer " + player1Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].bookingCode").value(bookingCode))
                .andExpect(jsonPath("$.items[0].fieldName").value("Sân Bóng Chảo Lửa"))
                .andExpect(jsonPath("$.items[0].canReview").value(true));

        // 6. Review IDOR check: player2 cannot review player1's booking -> 403
        mockMvc.perform(post("/api/reviews")
                        .header("Authorization", "Bearer " + player2Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "bookingId": %d,
                                  "rating": 5,
                                  "comment": "Giả mạo đánh giá"
                                }
                                """.formatted(bookingId)))
                .andExpect(status().isForbidden());

        // 7. Player1 submits review -> 201 Created & duplicate review -> 409 Conflict
        mockMvc.perform(post("/api/reviews")
                        .header("Authorization", "Bearer " + player1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "bookingId": %d,
                                  "rating": 5,
                                  "comment": "Mặt cỏ cực đẹp, đèn sáng rõ!"
                                }
                                """.formatted(bookingId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.rating").value(5));

        mockMvc.perform(post("/api/reviews")
                        .header("Authorization", "Bearer " + player1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "bookingId": %d,
                                  "rating": 4,
                                  "comment": "Đánh giá lần 2"
                                }
                                """.formatted(bookingId)))
                .andExpect(status().isConflict());

        mockMvc.perform(get("/api/reviews/featured"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].comment").value("Mặt cỏ cực đẹp, đèn sáng rõ!"));
    }

    @Test
    void concurrentHoldsExpirationCancelAndSearchDateTimeFilterWorkAccurately() throws Exception {
        SeededPitch pitch = seedPitchData();
        // Add a second field in a different ward with NO 18:30 rule
        jdbcTemplate.update("""
                INSERT INTO fields (owner_id, name, street_address, ward, city, phone, rating, reviews_count, status)
                VALUES (?, 'Sân Bóng Hoa Lư', '2 Đinh Tiên Hoàng', 'Phường Sài Gòn', 'TP.HCM', '0909333444', 4.6, 10, 'ACTIVE')
                """, pitch.ownerId());

        String playDate = LocalDate.now().plusDays(4).toString();

        // 1. q AND ward fix: searching "Chảo Lửa" in "Phường Sài Gòn" must return []
        mockMvc.perform(get("/api/fields")
                        .param("q", "Chảo Lửa")
                        .param("ward", "Phường Sài Gòn"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));

        // 2. Concurrent double-hold test using 2 threads -> exactly 1 succeeds (201), 1 conflicts (409)
        ExecutorService pool = Executors.newFixedThreadPool(2);
        Callable<Integer> holdTask = () -> mockMvc.perform(post("/api/bookings/hold")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "subFieldId": %d,
                                  "pricingRuleId": %d,
                                  "bookingDate": "%s",
                                  "customerName": "Concurrent Player",
                                  "customerPhone": "0912345678"
                                }
                                """.formatted(pitch.subFieldId(), pitch.normalRuleId(), playDate)))
                .andReturn().getResponse().getStatus();

        Future<Integer> f1 = pool.submit(holdTask);
        Future<Integer> f2 = pool.submit(holdTask);
        int s1 = f1.get();
        int s2 = f2.get();
        pool.shutdown();

        assertThat(java.util.List.of(s1, s2)).containsExactlyInAnyOrder(201, 409);

        // 3. While normal slot 08:00 is held on the ONLY sub-field of Chảo Lửa,
        // searching /api/fields?date=playDate&time=08:00 excludes Chảo Lửa!
        mockMvc.perform(get("/api/fields")
                        .param("date", playDate)
                        .param("time", "08:00"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));

        // 4. Cancel the held booking -> slot becomes available again!
        String heldCode = jdbcTemplate.queryForObject("SELECT booking_code FROM bookings LIMIT 1", String.class);

        // Wrong phone cannot cancel (IDOR) -> 403
        mockMvc.perform(post("/api/bookings/" + heldCode + "/cancel")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "customerPhone": "0999999999", "reason": "Hack" }
                                """))
                .andExpect(status().isForbidden());

        // Matching phone cancels cleanly -> 200
        mockMvc.perform(post("/api/bookings/" + heldCode + "/cancel")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "customerPhone": "0912345678", "reason": "Đổi khung giờ" }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));

        // Searching /api/fields?date=playDate&time=08:00 now finds Chảo Lửa (1 result)!
        mockMvc.perform(get("/api/fields")
                        .param("date", playDate)
                        .param("time", "08:00"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].name").value("Sân Bóng Chảo Lửa"));

        // 5. Contact Inquiry & Newsletter endpoints
        mockMvc.perform(post("/api/inquiries")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "senderRole": "FIELD_OWNER",
                                  "fullName": "Lê Chủ Sân",
                                  "phone": "0908111222",
                                  "message": "Tôi có cụm 6 sân cỏ nhân tạo tại Thủ Đức muốn hợp tác."
                                }
                                """))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/newsletter/subscribe")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "email": "captain@sporthub.vn" }
                                """))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/newsletter/subscribe")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "email": "captain@sporthub.vn" }
                                """))
                .andExpect(status().isConflict());
    }
}

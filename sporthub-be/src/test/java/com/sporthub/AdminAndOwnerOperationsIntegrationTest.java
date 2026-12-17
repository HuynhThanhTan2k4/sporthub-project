package com.sporthub;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MvcResult;
import tools.jackson.databind.JsonNode;

import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class AdminAndOwnerOperationsIntegrationTest extends AbstractIntegrationTest {

    @Test
    void rbacMatrixPartnerApprovalSelfLockGuardAndAuditLogsWorkEndToEnd() throws Exception {
        Long adminId = seedUser("admin_root", "0903000001", "root@sporthub.vn", "ADMIN", "ACTIVE");
        seedUser("staff_ops", "0903000002", "staff@sporthub.vn", "STAFF", "ACTIVE");
        seedUser("player_reg", "0903000003", "player@sporthub.vn", "PLAYER", "ACTIVE");
        Long pendingOwnerId = seedUser("owner_pending", "0903000004", "owner@sporthub.vn", "FIELD_OWNER", "PENDING_APPROVAL");

        String adminToken = loginAndGetToken("admin_root", "secret123");
        String staffToken = loginAndGetToken("staff_ops", "secret123");
        String playerToken = loginAndGetToken("player_reg", "secret123");

        // 1. PLAYER blocked from Admin endpoints -> 403 Forbidden
        mockMvc.perform(get("/api/admin/dashboard")
                        .header("Authorization", "Bearer " + playerToken))
                .andExpect(status().isForbidden());

        // 2. STAFF can access dashboard & approve pending FIELD_OWNER
        mockMvc.perform(get("/api/admin/dashboard")
                        .header("Authorization", "Bearer " + staffToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.kpis.pendingOwnersCount").value(1));

        mockMvc.perform(patch("/api/admin/users/" + pendingOwnerId + "/approve")
                        .header("Authorization", "Bearer " + staffToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ACTIVE"));

        // Approved owner can now log in immediately!
        String ownerToken = loginAndGetToken("owner_pending", "secret123");
        assertThat(ownerToken).isNotBlank();

        // 3. STAFF is forbidden from Super-Admin-only endpoints (change role, settings, audit-logs) -> 403
        mockMvc.perform(patch("/api/admin/users/" + pendingOwnerId + "/role")
                        .header("Authorization", "Bearer " + staffToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "role": "ADMIN" }
                                """))
                .andExpect(status().isForbidden());

        mockMvc.perform(put("/api/admin/settings")
                        .header("Authorization", "Bearer " + staffToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "payment.account_no": "9999999999" }
                                """))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/admin/audit-logs")
                        .header("Authorization", "Bearer " + staffToken))
                .andExpect(status().isForbidden());

        // 4. ADMIN cannot lock or demote themselves -> 422 Unprocessable Entity
        mockMvc.perform(patch("/api/admin/users/" + adminId + "/status")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "status": "LOCKED" }
                                """))
                .andExpect(status().isUnprocessableEntity());

        mockMvc.perform(patch("/api/admin/users/" + adminId + "/role")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "role": "PLAYER" }
                                """))
                .andExpect(status().isUnprocessableEntity());

        // 5. ADMIN updates settings & inspects audit logs -> sees both USER_APPROVE_OWNER and SETTING_UPDATE
        mockMvc.perform(put("/api/admin/settings")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "payment.account_no": "8888666699" }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$['payment.account_no']").value("8888666699"));

        mockMvc.perform(get("/api/admin/audit-logs")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items.length()").value(2));
    }

    @Test
    void fieldCrudMediaUploadOwnerIdorBookingReconciliationAndCsvExportWork() throws Exception {
        seedUser("admin1", "0904000001", "a@sporthub.vn", "ADMIN", "ACTIVE");
        Long owner1Id = seedUser("owner1", "0904000002", "o1@sporthub.vn", "FIELD_OWNER", "ACTIVE");
        seedUser("owner2", "0904000003", "o2@sporthub.vn", "FIELD_OWNER", "ACTIVE");

        String adminToken = loginAndGetToken("admin1", "secret123");
        String owner1Token = loginAndGetToken("owner1", "secret123");
        String owner2Token = loginAndGetToken("owner2", "secret123");

        // 1. Media Upload validation: reject .exe -> 400; accept .png -> 201
        MockMultipartFile badFile = new MockMultipartFile(
                "file", "malware.exe", "application/octet-stream", new byte[]{1, 2, 3}
        );
        mockMvc.perform(multipart("/api/media/upload")
                        .file(badFile)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isBadRequest());

        byte[] minimalPng = new byte[]{
                (byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D
        };
        MockMultipartFile goodImage = new MockMultipartFile(
                "file", "pitch-cover.png", "image/png", minimalPng
        );
        MvcResult uploadRes = mockMvc.perform(multipart("/api/media/upload")
                        .file(goodImage)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.url").exists())
                .andReturn();
        String uploadedUrl = jsonMapper.readTree(uploadRes.getResponse().getContentAsString()).get("url").asString();
        assertThat(uploadedUrl).startsWith("/uploads/fields/");

        // 2. Admin creates Field assigned to owner1
        MvcResult createFieldRes = mockMvc.perform(post("/api/admin/fields")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "ownerId": %d,
                                  "name": "Cụm Sân Thống Nhất Mới",
                                  "streetAddress": "138 Đào Duy Từ",
                                  "ward": "Phường Diên Hồng",
                                  "city": "TP.HCM",
                                  "legacyArea": "Quận 10",
                                  "phone": "0909555666",
                                  "coverImage": "%s",
                                  "description": "Cụm sân chuẩn FIFA đèn LED chống chói"
                                }
                                """.formatted(owner1Id, uploadedUrl)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Cụm Sân Thống Nhất Mới"))
                .andReturn();
        long fieldId = jsonMapper.readTree(createFieldRes.getResponse().getContentAsString()).get("id").asLong();

        // 3. Owner1 adds SubField & PricingRule via /api/owner/*; Owner2 trying to touch Owner1's field -> 403 IDOR!
        mockMvc.perform(post("/api/owner/fields/" + fieldId + "/sub-fields")
                        .header("Authorization", "Bearer " + owner2Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "name": "Sân Hack", "fieldType": "Sân 5", "status": "ACTIVE" }
                                """))
                .andExpect(status().isForbidden());

        MvcResult sfRes = mockMvc.perform(post("/api/owner/fields/" + fieldId + "/sub-fields")
                        .header("Authorization", "Bearer " + owner1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "name": "Sân 7A", "fieldType": "Sân 7", "status": "ACTIVE" }
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        long subFieldId = jsonMapper.readTree(sfRes.getResponse().getContentAsString()).get("id").asLong();

        MvcResult prRes = mockMvc.perform(post("/api/owner/fields/" + fieldId + "/pricing-rules")
                        .header("Authorization", "Bearer " + owner1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fieldType": "Sân 7",
                                  "startTime": "19:00",
                                  "endTime": "20:30",
                                  "price": 600000,
                                  "isPeakHour": true,
                                  "allowPayLater": true,
                                  "depositPercent": 30,
                                  "isActive": true
                                }
                                """))
                .andExpect(status().isCreated())
                // Peak hour automatically forces allowPayLater = false
                .andExpect(jsonPath("$.allowPayLater").value(false))
                .andReturn();
        long ruleId = jsonMapper.readTree(prRes.getResponse().getContentAsString()).get("id").asLong();

        // 4. Create & confirm a booking, then Admin reconciles remaining payment -> PAID & Dashboard reflects revenue
        String playDate = LocalDate.now().plusDays(2).toString();
        MvcResult holdRes = mockMvc.perform(post("/api/bookings/hold")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "subFieldId": %d,
                                  "pricingRuleId": %d,
                                  "bookingDate": "%s",
                                  "customerName": "Trần Đội Trưởng",
                                  "customerPhone": "0915222333"
                                }
                                """.formatted(subFieldId, ruleId, playDate)))
                .andExpect(status().isCreated())
                .andReturn();
        JsonNode holdJson = jsonMapper.readTree(holdRes.getResponse().getContentAsString());
        String code = holdJson.get("bookingCode").asString();
        long bookingId = holdJson.get("id").asLong();

        mockMvc.perform(post("/api/bookings/" + code + "/confirm")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "paymentMethod": "QR_DEPOSIT", "customerPhone": "0915222333" }
                                """))
                .andExpect(status().isOk());

        // Admin reconciles full payment at pitch -> PAID (600,000)
        mockMvc.perform(patch("/api/admin/bookings/" + bookingId + "/payment")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                { "paymentStatus": "PAID", "paidAmount": 600000 }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.paymentStatus").value("PAID"))
                .andExpect(jsonPath("$.paidAmount").value(600000));

        // Verify Dashboard real KPIs
        mockMvc.perform(get("/api/admin/dashboard")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.kpis.totalConfirmedRevenue").value(600000))
                .andExpect(jsonPath("$.kpis.totalCollectedRevenue").value(600000))
                .andExpect(jsonPath("$.kpis.confirmedBookingsCount").value(1));

        // 5. Verify UTF-8 BOM CSV export for bookings
        MvcResult csvRes = mockMvc.perform(get("/api/admin/exports/bookings")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Type", org.hamcrest.Matchers.containsString("text/csv")))
                .andReturn();

        String csvText = csvRes.getResponse().getContentAsString(java.nio.charset.StandardCharsets.UTF_8);
        assertThat(csvText).startsWith("\uFEFF");
        assertThat(csvText).contains(code);
        assertThat(csvText).contains("Trần Đội Trưởng");
    }
}

package com.sporthub;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class RbacProfileAndNotificationIntegrationTest extends AbstractIntegrationTest {

    @Test
    void updateProfileAndChangePasswordWorkAndEnforceConflictAndValidation() throws Exception {
        seedUser("player1", "0912345678", "p1@sporthub.vn", "PLAYER", "ACTIVE");
        seedUser("player2", "0987654321", "p2@sporthub.vn", "PLAYER", "ACTIVE");

        String token = loginAndGetToken("player1", "secret123");

        // 1. Happy path: update profile + avatarUrl
        mockMvc.perform(put("/api/users/me")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName": "Nguyễn Minh Quân",
                                  "phone": "0911222333",
                                  "email": "quan@sporthub.vn",
                                  "avatarUrl": "https://cdn.sporthub.vn/avatars/q.png"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName").value("Nguyễn Minh Quân"))
                .andExpect(jsonPath("$.phone").value("0911222333"))
                .andExpect(jsonPath("$.email").value("quan@sporthub.vn"))
                .andExpect(jsonPath("$.avatarUrl").value("https://cdn.sporthub.vn/avatars/q.png"));

        // 2. Conflict (409): duplicate phone belonging to player2
        mockMvc.perform(put("/api/users/me")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "fullName": "Nguyễn Minh Quân",
                                  "phone": "0987654321",
                                  "email": "quan@sporthub.vn"
                                }
                                """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").exists());

        // 3. Password change validation: wrong current password -> 400
        mockMvc.perform(put("/api/users/me/password")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "currentPassword": "wrongPassword",
                                  "newPassword": "newPassword123",
                                  "confirmPassword": "newPassword123"
                                }
                                """))
                .andExpect(status().isBadRequest());

        // 4. Happy path: change password -> login with new password works
        mockMvc.perform(put("/api/users/me/password")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "currentPassword": "secret123",
                                  "newPassword": "newPassword123",
                                  "confirmPassword": "newPassword123"
                                }
                                """))
                .andExpect(status().isOk());

        String newToken = loginAndGetToken("0911222333", "newPassword123");
        assertThat(newToken).isNotBlank();
    }

    @Test
    void fieldOwnerRegistrationNotifiesAdminsAndEnforcesNotificationIdorAndReadLifecycle() throws Exception {
        seedUser("admin1", "0901000001", "admin1@sporthub.vn", "ADMIN", "ACTIVE");
        seedUser("staff1", "0901000002", "staff1@sporthub.vn", "STAFF", "ACTIVE");
        seedUser("player1", "0901000003", "player1@sporthub.vn", "PLAYER", "ACTIVE");

        // Register a new FIELD_OWNER -> should notify ADMIN & STAFF automatically
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "username": "owner_new",
                                  "fullName": "Chủ Sân Phú Thọ",
                                  "phone": "0933444555",
                                  "password": "secret123",
                                  "confirmPassword": "secret123",
                                  "role": "FIELD_OWNER"
                                }
                                """))
                .andExpect(status().isCreated());

        String adminToken = loginAndGetToken("admin1", "secret123");
        String playerToken = loginAndGetToken("player1", "secret123");

        // Unauthenticated notification access -> 401
        mockMvc.perform(get("/api/notifications"))
                .andExpect(status().isUnauthorized());

        // Admin receives unread notification
        MvcResult listRes = mockMvc.perform(get("/api/notifications")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.unreadCount").value(1))
                .andExpect(jsonPath("$.items[0].type").value("OWNER_APPROVAL_REQUEST"))
                .andExpect(jsonPath("$.items[0].isRead").value(false))
                .andReturn();

        long notifId = jsonMapper.readTree(listRes.getResponse().getContentAsString())
                .get("items").get(0).get("id").asLong();

        // IDOR check: player1 tries to mark admin1's notification as read -> 403 Forbidden
        mockMvc.perform(patch("/api/notifications/" + notifId + "/read")
                        .header("Authorization", "Bearer " + playerToken))
                .andExpect(status().isForbidden());

        // Admin marks own notification as read -> unreadCount becomes 0
        mockMvc.perform(patch("/api/notifications/" + notifId + "/read")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.isRead").value(true));

        mockMvc.perform(get("/api/notifications")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.unreadCount").value(0));

        // Insert 2 more notifications for admin and test read-all
        Long adminId = jdbcTemplate.queryForObject("SELECT id FROM users WHERE username = 'admin1'", Long.class);
        jdbcTemplate.update(
                "INSERT INTO notifications (user_id, type, title, message) VALUES (?, 'SYSTEM', 'T1', 'M1'), (?, 'SYSTEM', 'T2', 'M2')",
                adminId, adminId
        );

        mockMvc.perform(patch("/api/notifications/read-all")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.unreadCount").value(0));
    }

    @Test
    void lockedAccountIsImmediatelyRejectedEvenWithValidUnexpiredJwt() throws Exception {
        Long userId = seedUser("victim", "0909998887", null, "PLAYER", "ACTIVE");
        String token = loginAndGetToken("victim", "secret123");

        // Admin locks the user in DB while token is still unexpired
        jdbcTemplate.update("UPDATE users SET status = 'LOCKED' WHERE id = ?", userId);

        mockMvc.perform(get("/api/notifications")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isUnauthorized());
    }
}

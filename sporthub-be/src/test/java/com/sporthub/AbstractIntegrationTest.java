package com.sporthub;

import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
public abstract class AbstractIntegrationTest {

    @Autowired
    protected MockMvc mockMvc;

    @Autowired
    protected JdbcTemplate jdbcTemplate;

    @Autowired
    protected PasswordEncoder passwordEncoder;

    protected final JsonMapper jsonMapper = JsonMapper.builder().build();

    @BeforeEach
    void resetTestDatabase() {
        jdbcTemplate.execute("""
                TRUNCATE TABLE
                    system_settings,
                    audit_logs,
                    notifications,
                    reviews,
                    contact_inquiries,
                    newsletter_subscribers,
                    bookings,
                    pricing_rules,
                    sub_fields,
                    fields,
                    users
                RESTART IDENTITY CASCADE
                """);

        jdbcTemplate.execute("""
                INSERT INTO system_settings (setting_key, setting_value, description) VALUES
                    ('payment.bank_name', 'MB Bank (Ngân hàng Quân Đội)', 'Tên ngân hàng hiển thị khi thanh toán QR'),
                    ('payment.bank_bin', '970422', 'Mã BIN ngân hàng chuẩn VietQR Napas'),
                    ('payment.account_no', '0901234567', 'Số tài khoản nhận cọc đặt sân'),
                    ('payment.account_name', 'SPORTHUB VIET NAM', 'Tên chủ tài khoản nhận thanh toán'),
                    ('booking.hold_seconds', '180', 'Thời gian giữ chỗ tạm thời cho đơn PENDING (giây)'),
                    ('booking.cancel_before_minutes', '120', 'Số phút tối thiểu trước giờ bóng lăn cho phép khách tự hủy đơn trả sau'),
                    ('platform.hotline', '028 3896 8641', 'Hotline hỗ trợ khách hàng & đối tác'),
                    ('platform.email', 'lienhe@sporthub.vn', 'Email liên hệ chính thức')
                """);
    }

    protected Long seedUser(String username, String phone, String email, String role, String status) {
        String hash = passwordEncoder.encode("secret123");
        return jdbcTemplate.queryForObject("""
                INSERT INTO users (username, full_name, email, phone, password_hash, account_role, status)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                RETURNING id
                """,
                Long.class,
                username,
                "User " + username,
                email,
                phone,
                hash,
                role,
                status
        );
    }

    protected String loginAndGetToken(String account, String password) throws Exception {
        MvcResult res = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(jsonMapper.writeValueAsString(
                                Map.of("account", account, "password", password)
                        )))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode json = jsonMapper.readTree(res.getResponse().getContentAsString());
        return json.get("token").asString();
    }
}

package com.sporthub.auth.service;

import com.sporthub.auth.dto.LoginRequest;
import com.sporthub.auth.dto.LoginResponse;
import com.sporthub.auth.dto.RegisterRequest;
import com.sporthub.notification.service.NotificationService;
import com.sporthub.security.JwtService;
import com.sporthub.user.dto.UserResponse;
import com.sporthub.user.entity.User;
import com.sporthub.user.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Locale;
import java.util.Objects;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final NotificationService notificationService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            NotificationService notificationService
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.notificationService = notificationService;
    }

    @Transactional
    public Long register(RegisterRequest request) {
        if (!Objects.equals(request.getPassword(), request.getConfirmPassword())) {
            throw new IllegalArgumentException("Mật khẩu xác nhận không khớp.");
        }

        String username = request.getUsername().trim();
        String phone = request.getPhone().trim();

        if (userRepository.existsByUsername(username)) {
            throw new IllegalArgumentException("Tên đăng nhập đã được sử dụng.");
        }

        if (userRepository.existsByPhone(phone)) {
            throw new IllegalArgumentException("Số điện thoại đã được sử dụng.");
        }

        String email = request.getEmail();
        if (email != null && !email.isBlank()) {
            email = email.trim().toLowerCase(Locale.ROOT);
            if (userRepository.existsByEmail(email)) {
                throw new IllegalArgumentException("Email đã được sử dụng.");
            }
        } else {
            email = null;
        }

        OffsetDateTime now = OffsetDateTime.now(ZoneOffset.UTC);
        User user = new User();
        user.setUsername(username);
        user.setFullName(request.getFullName().trim());
        user.setEmail(email);
        user.setPhone(phone);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setRole(request.getRole());
        String accountStatus = "FIELD_OWNER".equals(request.getRole()) ? "PENDING_APPROVAL" : "ACTIVE";
        user.setStatus(accountStatus);
        user.setCreatedAt(now);
        user.setUpdatedAt(now);

        User saved = userRepository.save(user);

        if ("FIELD_OWNER".equals(saved.getRole())) {
            notificationService.notifyRoles(
                    List.of("ADMIN", "STAFF"),
                    "OWNER_APPROVAL_REQUEST",
                    "Chủ sân mới chờ phê duyệt",
                    "Tài khoản @" + saved.getUsername() + " (" + saved.getFullName() + " - " + saved.getPhone() + ") vừa đăng ký vai trò Chủ sân bóng.",
                    "/admin/users"
            );
        } else {
            notificationService.notifyUser(
                    saved.getId(),
                    "WELCOME",
                    "Chào mừng bạn đến với SPORTHUB",
                    "Tài khoản của bạn đã sẵn sàng. Khám phá lịch sân trống và đặt ca 90 phút ngay hôm nay!",
                    "/fields"
            );
        }

        return saved.getId();
    }

    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request) {
        String account = request.getAccount().trim();

        User user = userRepository
                .findByUsernameOrPhone(account, account)
                .orElseThrow(() -> new SecurityException("Tài khoản hoặc mật khẩu không đúng."));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new SecurityException("Tài khoản hoặc mật khẩu không đúng.");
        }

        if ("PENDING_APPROVAL".equals(user.getStatus())) {
            throw new SecurityException("Tài khoản Chủ sân đang chờ Ban quản trị phê duyệt. Vui lòng liên hệ hỗ trợ.");
        }

        if (!"ACTIVE".equals(user.getStatus())) {
            throw new SecurityException("Tài khoản đã bị khóa hoặc không thể đăng nhập.");
        }

        String token = jwtService.generateToken(user.getId(), user.getRole());
        return new LoginResponse("Đăng nhập thành công.", token, UserResponse.from(user));
    }
}

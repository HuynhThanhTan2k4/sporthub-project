package com.sporthub.user.service;

import com.sporthub.common.exception.ConflictException;
import com.sporthub.user.dto.ChangePasswordRequest;
import com.sporthub.user.dto.UpdateProfileRequest;
import com.sporthub.user.dto.UserResponse;
import com.sporthub.user.entity.User;
import com.sporthub.user.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.Locale;
import java.util.Objects;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(Long userId) {
        User user = requireActiveUser(userId);
        return UserResponse.from(user);
    }

    @Transactional
    public UserResponse updateProfile(Long userId, UpdateProfileRequest request) {
        User user = requireActiveUser(userId);

        String cleanPhone = request.phone().trim();
        if (userRepository.existsByPhoneAndIdNot(cleanPhone, userId)) {
            throw new ConflictException("Số điện thoại này đã được tài khoản khác sử dụng.");
        }

        String cleanEmail = null;
        if (request.email() != null && !request.email().isBlank()) {
            cleanEmail = request.email().trim().toLowerCase(Locale.ROOT);
            if (userRepository.existsByEmailAndIdNot(cleanEmail, userId)) {
                throw new ConflictException("Email này đã được tài khoản khác sử dụng.");
            }
        }

        String cleanAvatar = (request.avatarUrl() == null || request.avatarUrl().isBlank())
                ? null
                : request.avatarUrl().trim();

        user.setFullName(request.fullName().trim());
        user.setPhone(cleanPhone);
        user.setEmail(cleanEmail);
        user.setAvatarUrl(cleanAvatar);
        user.setUpdatedAt(OffsetDateTime.now(ZoneOffset.UTC));

        return UserResponse.from(userRepository.save(user));
    }

    @Transactional
    public void changePassword(Long userId, ChangePasswordRequest request) {
        User user = requireActiveUser(userId);

        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Mật khẩu hiện tại không chính xác.");
        }
        if (!Objects.equals(request.newPassword(), request.confirmPassword())) {
            throw new IllegalArgumentException("Xác nhận mật khẩu mới không trùng khớp.");
        }

        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        user.setUpdatedAt(OffsetDateTime.now(ZoneOffset.UTC));
        userRepository.save(user);
    }

    private User requireActiveUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new SecurityException("Tài khoản không còn tồn tại."));
        if (!"ACTIVE".equals(user.getStatus())) {
            throw new SecurityException("Tài khoản không thể sử dụng.");
        }
        return user;
    }
}

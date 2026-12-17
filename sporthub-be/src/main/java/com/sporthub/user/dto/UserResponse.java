package com.sporthub.user.dto;

import com.sporthub.user.entity.User;
import java.time.OffsetDateTime;

public record UserResponse(
        Long id,
        String username,
        String fullName,
        String phone,
        String email,
        String role,
        String status,
        String avatarUrl,
        OffsetDateTime createdAt) {

    public static UserResponse from(User user) {
        return new UserResponse(
                user.getId(),
                user.getUsername(),
                user.getFullName(),
                user.getPhone(),
                user.getEmail(),
                user.getRole(),
                user.getStatus(),
                user.getAvatarUrl(),
                user.getCreatedAt()
        );
    }
}

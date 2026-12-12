package com.sporthub.user.dto;

public record UserResponse(
        Long id,
        String username,
        String fullName,
        String phone,
        String email,
        String role) {}

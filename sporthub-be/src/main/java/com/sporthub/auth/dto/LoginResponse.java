package com.sporthub.auth.dto;

import com.sporthub.user.dto.UserResponse;

public record LoginResponse(String message, String token, UserResponse user) {}

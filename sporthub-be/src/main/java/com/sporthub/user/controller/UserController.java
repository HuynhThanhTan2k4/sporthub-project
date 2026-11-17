package com.sporthub.user.controller;

import com.sporthub.user.dto.UserResponse;
import com.sporthub.user.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    // ===== 1. LẤY THÔNG TIN HỒ SƠ NGƯỜI DÙNG ĐANG ĐĂNG NHẬP =====
    @GetMapping("/me")
    public ResponseEntity<UserResponse> getCurrentUser(@AuthenticationPrincipal Jwt jwt) {
        Long userId = Long.valueOf(jwt.getSubject());
        UserResponse user = userService.getCurrentUser(userId);
        return ResponseEntity.ok(user);
    }
}

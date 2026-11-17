package com.sporthub.auth.controller;

import com.sporthub.auth.dto.LoginRequest;
import com.sporthub.auth.dto.LoginResponse;
import com.sporthub.auth.dto.RegisterRequest;
import com.sporthub.auth.dto.RegisterResponse;
import com.sporthub.auth.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    // ===== 1. API ĐĂNG KÝ TÀI KHOẢN =====
    @PostMapping("/register")
    public ResponseEntity<RegisterResponse> register(@Valid @RequestBody RegisterRequest request) {
        Long userId = authService.register(request);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(new RegisterResponse("Đăng ký tài khoản thành công.", userId));
    }

    // ===== 2. API ĐĂNG NHẬP (TRẢ VỀ TOKEN & USER INFO) =====
    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        LoginResponse response = authService.login(request);
        return ResponseEntity.ok(response);
    }
}

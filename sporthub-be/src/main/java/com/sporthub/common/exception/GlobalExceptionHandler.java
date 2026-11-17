package com.sporthub.common.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.Map;

/**
 * Bộ xử lý lỗi tập trung toàn bộ ứng dụng SPORTHUB
 * Gom tất cả ngoại lệ về một nơi duy nhất, định dạng lỗi chuẩn { "message": "..." } cho Frontend
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    // ===== 1. BẮT LỖI LOGIC NGHIỆP VỤ (VÍ DỤ: TRÙNG USERNAME/PHONE, SAI MẬT KHẨU XÁC NHẬN) =====
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> handleBadRequest(IllegalArgumentException e) {
        return ResponseEntity
                .badRequest()
                .body(Map.of("message", e.getMessage()));
    }

    // ===== 2. BẮT LỖI XÁC THỰC & BẢO MẬT (VÍ DỤ: SAI TÀI KHOẢN HOẶC MẬT KHẨU) =====
    @ExceptionHandler(SecurityException.class)
    public ResponseEntity<Map<String, String>> handleUnauthorized(SecurityException e) {
        return ResponseEntity
                .status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("message", e.getMessage()));
    }

    // ===== 3. BẮT LỖI RÀNG BUỘC DỮ LIỆU ĐẦU VÀO (@Valid DTO BỊ TRỐNG HOẶC SAI FORMAT) =====
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> handleValidation(MethodArgumentNotValidException e) {
        String thongDiepLoi = e.getBindingResult().getFieldErrors().stream()
                .findFirst()
                .map(loi -> loi.getDefaultMessage())
                .orElse("Dữ liệu gửi lên không hợp lệ.");

        return ResponseEntity
                .badRequest()
                .body(Map.of("message", thongDiepLoi));
    }
}

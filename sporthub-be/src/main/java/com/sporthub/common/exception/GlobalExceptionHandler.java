package com.sporthub.common.exception;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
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

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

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
        String errorMessage = e.getBindingResult().getFieldErrors().stream()
                .findFirst()
                .map(error -> error.getDefaultMessage())
                .orElse("Dữ liệu gửi lên không hợp lệ.");

        return ResponseEntity
                .badRequest()
                .body(Map.of("message", errorMessage));
    }

    // ===== 4. BẮT LỖI REQUEST BODY JSON KHÔNG ĐỌC ĐƯỢC =====
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, String>> handleInvalidJson(HttpMessageNotReadableException e) {
        return ResponseEntity
                .badRequest()
                .body(Map.of("message", "Dữ liệu JSON gửi lên không hợp lệ."));
    }

    // ===== 5. BẮT LỖI HỆ THỐNG CHƯA XỬ LÝ (500) =====
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, String>> handleUnexpectedError(Exception e) {
        log.error("Lỗi hệ thống không mong muốn", e);
        return ResponseEntity
                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("message", "Hệ thống đang gặp sự cố. Vui lòng thử lại sau."));
    }
}
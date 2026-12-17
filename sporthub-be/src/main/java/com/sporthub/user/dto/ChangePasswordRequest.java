package com.sporthub.user.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ChangePasswordRequest(
        @NotBlank(message = "Vui lòng nhập mật khẩu hiện tại.")
        String currentPassword,

        @NotBlank(message = "Mật khẩu mới không được để trống.")
        @Size(min = 6, max = 100, message = "Mật khẩu mới phải có ít nhất 6 ký tự.")
        String newPassword,

        @NotBlank(message = "Vui lòng nhập xác nhận mật khẩu mới.")
        String confirmPassword
) {}

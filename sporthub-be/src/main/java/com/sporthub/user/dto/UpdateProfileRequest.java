package com.sporthub.user.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UpdateProfileRequest(
        @NotBlank(message = "Họ và tên không được để trống.")
        @Size(min = 2, max = 150, message = "Họ và tên từ 2 đến 150 ký tự.")
        String fullName,

        @NotBlank(message = "Số điện thoại không được để trống.")
        @Pattern(regexp = "^0[35789][0-9]{8}$", message = "Số điện thoại không hợp lệ (gồm 10 số di động Việt Nam).")
        String phone,

        @Email(message = "Email không hợp lệ.")
        @Size(max = 254, message = "Email tối đa 254 ký tự.")
        String email,

        @Size(max = 500, message = "Đường dẫn ảnh đại diện tối đa 500 ký tự.")
        String avatarUrl
) {}

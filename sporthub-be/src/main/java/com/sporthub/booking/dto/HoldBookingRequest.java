package com.sporthub.booking.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record HoldBookingRequest(
        @NotNull(message = "Vui lòng chọn sân con.")
        Long subFieldId,

        @NotNull(message = "Vui lòng chọn khung giờ thi đấu.")
        Long pricingRuleId,

        @NotNull(message = "Vui lòng chọn ngày thi đấu.")
        LocalDate bookingDate,

        @NotBlank(message = "Vui lòng nhập họ và tên người đặt.")
        @Size(min = 2, max = 150, message = "Họ và tên từ 2 đến 150 ký tự.")
        String customerName,

        @NotBlank(message = "Vui lòng nhập số điện thoại liên hệ.")
        @Pattern(regexp = "^0[35789][0-9]{8}$", message = "Số điện thoại không hợp lệ (gồm 10 chữ số).")
        String customerPhone,

        @Email(message = "Email không hợp lệ.")
        @Size(max = 254, message = "Email tối đa 254 ký tự.")
        String customerEmail,

        @Size(max = 500, message = "Ghi chú tối đa 500 ký tự.")
        String note
) {}

package com.sporthub.booking.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record ConfirmBookingRequest(
        @NotBlank(message = "Vui lòng chọn phương thức thanh toán.")
        @Pattern(regexp = "PAY_LATER|QR_DEPOSIT|QR_FULL", message = "Phương thức thanh toán không hợp lệ.")
        String paymentMethod,

        String customerPhone
) {}

package com.sporthub.booking.dto;

import jakarta.validation.constraints.Size;

public record CancelBookingRequest(
        String customerPhone,

        @Size(max = 300, message = "Lý do hủy tối đa 300 ký tự.")
        String reason
) {}

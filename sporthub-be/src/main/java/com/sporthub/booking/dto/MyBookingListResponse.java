package com.sporthub.booking.dto;

import java.time.OffsetDateTime;
import java.util.List;

public record MyBookingListResponse(
        List<MyBookingItem> items
) {
    public record MyBookingItem(
            Long id,
            String bookingCode,
            Long fieldId,
            String fieldName,
            String fieldAddress,
            String fieldCoverImage,
            String subFieldName,
            String fieldType,
            String bookingDate,
            String startTime,
            String endTime,
            int totalAmount,
            int depositAmount,
            int paidAmount,
            String paymentMethod,
            String paymentStatus,
            String status,
            String cancelReason,
            OffsetDateTime expiresAt,
            OffsetDateTime createdAt,
            boolean canCancel,
            boolean canReview,
            boolean hasReviewed
    ) {}
}

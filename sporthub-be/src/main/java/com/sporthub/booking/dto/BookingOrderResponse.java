package com.sporthub.booking.dto;

import com.sporthub.setting.service.SystemSettingService.BankQrInfo;
import java.time.OffsetDateTime;

public record BookingOrderResponse(
        Long id,
        String bookingCode,
        Long fieldId,
        String fieldName,
        String fieldAddress,
        Long subFieldId,
        String subFieldName,
        String fieldType,
        String bookingDate,
        String startTime,
        String endTime,
        boolean isPeakHour,
        boolean allowPayLater,
        int depositPercent,
        int totalAmount,
        int depositAmount,
        int paidAmount,
        String paymentMethod,
        String paymentStatus,
        String status,
        String customerName,
        String customerPhone,
        String customerEmail,
        String note,
        OffsetDateTime expiresAt,
        OffsetDateTime confirmedAt,
        OffsetDateTime cancelledAt,
        String cancelReason,
        OffsetDateTime createdAt,
        BankQrInfo bankQr,
        BankQrInfo fullBankQr
) {}

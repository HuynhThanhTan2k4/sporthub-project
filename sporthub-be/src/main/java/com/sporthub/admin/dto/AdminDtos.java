package com.sporthub.admin.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;

public final class AdminDtos {

    private AdminDtos() {}

    public record UpsertFieldRequest(
            Long ownerId,

            @NotBlank(message = "Tên cụm sân không được để trống.")
            @Size(max = 150, message = "Tên cụm sân tối đa 150 ký tự.")
            String name,

            @NotBlank(message = "Địa chỉ đường không được để trống.")
            @Size(max = 200, message = "Địa chỉ tối đa 200 ký tự.")
            String streetAddress,

            @NotBlank(message = "Phường/Xã không được để trống.")
            @Size(max = 100, message = "Phường/Xã tối đa 100 ký tự.")
            String ward,

            @Size(max = 100, message = "Thành phố tối đa 100 ký tự.")
            String city,

            @Size(max = 100, message = "Khu vực cũ tối đa 100 ký tự.")
            String legacyArea,

            @NotBlank(message = "Số điện thoại liên hệ không được để trống.")
            @Size(max = 20, message = "Số điện thoại tối đa 20 ký tự.")
            String phone,

            @Size(max = 500, message = "Đường dẫn ảnh tối đa 500 ký tự.")
            String coverImage,

            @Size(max = 500, message = "Link Google Maps tối đa 500 ký tự.")
            String googleMapsUrl,

            @Size(max = 1000, message = "Mô tả tối đa 1000 ký tự.")
            String description,

            @Pattern(regexp = "ACTIVE|INACTIVE", message = "Trạng thái sân chỉ được là ACTIVE hoặc INACTIVE.")
            String status
    ) {}

    public record ManagedFieldResponse(
            Long id,
            Long ownerId,
            String ownerName,
            String ownerPhone,
            String name,
            String streetAddress,
            String ward,
            String city,
            String legacyArea,
            String fullAddress,
            String phone,
            String coverImage,
            String googleMapsUrl,
            String description,
            String status,
            BigDecimal rating,
            int reviewsCount,
            int subFieldsCount,
            int pricingRulesCount,
            List<String> fieldTypes
    ) {}

    public record BulkFieldStatusRequest(
            @NotEmpty(message = "Vui lòng chọn ít nhất một cụm sân.")
            List<Long> fieldIds,

            @NotBlank
            @Pattern(regexp = "ACTIVE|INACTIVE", message = "Trạng thái không hợp lệ.")
            String status
    ) {}

    public record UpsertSubFieldRequest(
            @NotBlank(message = "Tên sân con không được để trống.")
            @Size(max = 50, message = "Tên sân con tối đa 50 ký tự.")
            String name,

            @NotBlank(message = "Loại sân không được để trống.")
            @Pattern(regexp = "Sân 5|Sân 7|Sân 11", message = "Loại sân phải là Sân 5, Sân 7 hoặc Sân 11.")
            String fieldType,

            @Pattern(regexp = "ACTIVE|MAINTENANCE", message = "Trạng thái sân con phải là ACTIVE hoặc MAINTENANCE.")
            String status
    ) {}

    public record SubFieldDto(
            Long id,
            Long fieldId,
            String name,
            String fieldType,
            String status
    ) {}

    public record UpsertPricingRuleRequest(
            @NotBlank(message = "Loại sân không được để trống.")
            @Pattern(regexp = "Sân 5|Sân 7|Sân 11", message = "Loại sân phải là Sân 5, Sân 7 hoặc Sân 11.")
            String fieldType,

            @NotBlank(message = "Giờ bắt đầu không được để trống.")
            @Pattern(regexp = "^([01]\\d|2[0-3]):[0-5]\\d$", message = "Giờ bắt đầu phải theo định dạng HH:mm.")
            String startTime,

            @NotBlank(message = "Giờ kết thúc không được để trống.")
            @Pattern(regexp = "^([01]\\d|2[0-3]):[0-5]\\d$", message = "Giờ kết thúc phải theo định dạng HH:mm.")
            String endTime,

            @NotNull(message = "Giá thuê không được để trống.")
            @Min(value = 0, message = "Giá thuê phải >= 0.")
            Integer price,

            Boolean isPeakHour,
            Boolean allowPayLater,

            @Min(value = 0, message = "Phần trăm cọc tối thiểu 0%.")
            @Max(value = 100, message = "Phần trăm cọc tối đa 100%.")
            Integer depositPercent,

            Boolean isActive
    ) {}

    public record PricingRuleDto(
            Long id,
            Long fieldId,
            String fieldType,
            String startTime,
            String endTime,
            int price,
            boolean isPeakHour,
            boolean allowPayLater,
            int depositPercent,
            boolean isActive
    ) {}

    public record FieldWorkspaceResponse(
            ManagedFieldResponse field,
            List<SubFieldDto> subFields,
            List<PricingRuleDto> pricingRules
    ) {}

    public record ManagedBookingItem(
            Long id,
            String bookingCode,
            Long fieldId,
            String fieldName,
            Long subFieldId,
            String subFieldName,
            String fieldType,
            String bookingDate,
            String startTime,
            String endTime,
            String customerName,
            String customerPhone,
            String customerEmail,
            String note,
            int totalAmount,
            int depositAmount,
            int paidAmount,
            String paymentMethod,
            String paymentStatus,
            String status,
            String cancelReason,
            OffsetDateTime expiresAt,
            OffsetDateTime confirmedAt,
            OffsetDateTime createdAt
    ) {}

    public record ReconcilePaymentRequest(
            @NotBlank
            @Pattern(regexp = "UNPAID|PARTIALLY_PAID|PAID", message = "Trạng thái thanh toán không hợp lệ.")
            String paymentStatus,

            @NotNull(message = "Vui lòng nhập số tiền đã thu.")
            @Min(value = 0, message = "Số tiền đã thu phải >= 0.")
            Integer paidAmount
    ) {}

    public record AdminCancelBookingRequest(
            @NotBlank(message = "Vui lòng nhập lý do hủy đơn.")
            @Size(max = 300, message = "Lý do hủy tối đa 300 ký tự.")
            String reason
    ) {}

    public record AdminCreateUserRequest(
            @NotBlank(message = "Tên đăng nhập không được để trống.")
            @Size(min = 3, max = 30, message = "Tên đăng nhập từ 3 đến 30 ký tự.")
            @Pattern(regexp = "^[a-zA-Z0-9._]+$", message = "Tên đăng nhập chỉ chứa chữ cái, số, (.) và (_).")
            String username,

            @NotBlank(message = "Họ và tên không được để trống.")
            @Size(min = 2, max = 150, message = "Họ và tên từ 2 đến 150 ký tự.")
            String fullName,

            @NotBlank(message = "Số điện thoại không được để trống.")
            @Pattern(regexp = "^0[35789][0-9]{8}$", message = "Số điện thoại không hợp lệ.")
            String phone,

            @Email(message = "Email không hợp lệ.")
            String email,

            @NotBlank(message = "Mật khẩu không được để trống.")
            @Size(min = 6, max = 100, message = "Mật khẩu tối thiểu 6 ký tự.")
            String password,

            @NotBlank(message = "Vai trò không được để trống.")
            @Pattern(regexp = "PLAYER|FIELD_OWNER|STAFF|ADMIN", message = "Vai trò không hợp lệ.")
            String role
    ) {}

    public record ChangeUserStatusRequest(
            @NotBlank
            @Pattern(regexp = "ACTIVE|LOCKED|PENDING_APPROVAL", message = "Trạng thái tài khoản không hợp lệ.")
            String status
    ) {}

    public record ChangeUserRoleRequest(
            @NotBlank
            @Pattern(regexp = "PLAYER|FIELD_OWNER|STAFF|ADMIN", message = "Vai trò tài khoản không hợp lệ.")
            String role
    ) {}

    public record UpdateInquiryRequest(
            @NotBlank
            @Pattern(regexp = "NEW|IN_PROGRESS|RESOLVED|REJECTED", message = "Trạng thái xử lý không hợp lệ.")
            String status,

            @Size(max = 500, message = "Ghi chú tối đa 500 ký tự.")
            String adminNote
    ) {}
}

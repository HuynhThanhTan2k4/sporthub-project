package com.sporthub.booking.service;

import com.sporthub.booking.dto.*;
import com.sporthub.booking.dto.MyBookingListResponse.MyBookingItem;
import com.sporthub.booking.entity.Booking;
import com.sporthub.booking.repository.BookingRepository;
import com.sporthub.common.exception.ConflictException;
import com.sporthub.common.exception.ForbiddenException;
import com.sporthub.common.exception.UnprocessableEntityException;
import com.sporthub.field.entity.Field;
import com.sporthub.field.entity.PricingRule;
import com.sporthub.field.entity.SubField;
import com.sporthub.field.repository.FieldRepository;
import com.sporthub.field.repository.PricingRuleRepository;
import com.sporthub.field.repository.SubFieldRepository;
import com.sporthub.field.service.FieldService;
import com.sporthub.notification.service.NotificationService;
import com.sporthub.review.repository.ReviewRepository;
import com.sporthub.setting.service.SystemSettingService;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class BookingService {

    private static final ZoneId VN_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("HH:mm");
    private static final DateTimeFormatter CODE_DATE_FMT = DateTimeFormatter.ofPattern("yyyyMMdd");

    private final BookingRepository bookingRepository;
    private final SubFieldRepository subFieldRepository;
    private final PricingRuleRepository pricingRuleRepository;
    private final FieldRepository fieldRepository;
    private final FieldService fieldService;
    private final SystemSettingService settingService;
    private final NotificationService notificationService;
    private final ReviewRepository reviewRepository;

    public BookingService(
            BookingRepository bookingRepository,
            SubFieldRepository subFieldRepository,
            PricingRuleRepository pricingRuleRepository,
            FieldRepository fieldRepository,
            FieldService fieldService,
            SystemSettingService settingService,
            NotificationService notificationService,
            ReviewRepository reviewRepository
    ) {
        this.bookingRepository = bookingRepository;
        this.subFieldRepository = subFieldRepository;
        this.pricingRuleRepository = pricingRuleRepository;
        this.fieldRepository = fieldRepository;
        this.fieldService = fieldService;
        this.settingService = settingService;
        this.notificationService = notificationService;
        this.reviewRepository = reviewRepository;
    }

    @Transactional
    public BookingOrderResponse holdBooking(HoldBookingRequest request, Long currentUserId) {
        ZonedDateTime nowVn = ZonedDateTime.now(VN_ZONE);
        OffsetDateTime nowOffset = nowVn.toOffsetDateTime();

        // Dọn các đơn PENDING đã hết hạn trước khi kiểm tra/chèn để giải phóng Partial Unique Index
        bookingRepository.expireOverduePendingBookings(nowOffset);

        SubField subField = subFieldRepository.findById(request.subFieldId())
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy sân con."));
        if (!"ACTIVE".equals(subField.getStatus())) {
            throw new UnprocessableEntityException("Sân con hiện đang bảo trì, vui lòng chọn sân khác.");
        }

        Field field = fieldRepository.findById(subField.getFieldId())
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy cụm sân bóng."));
        if (!"ACTIVE".equals(field.getStatus())) {
            throw new UnprocessableEntityException("Cụm sân hiện đã tạm ngưng nhận đặt trực tuyến.");
        }

        PricingRule rule = pricingRuleRepository.findById(request.pricingRuleId())
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy khung giờ thi đấu."));
        if (!Boolean.TRUE.equals(rule.getIsActive())
                || !rule.getFieldId().equals(field.getId())
                || !rule.getFieldType().equals(subField.getFieldType())) {
            throw new UnprocessableEntityException("Khung giờ không hợp lệ cho sân con đã chọn.");
        }

        LocalDate targetDate = request.bookingDate();
        if (targetDate.isBefore(nowVn.toLocalDate())
                || (targetDate.isEqual(nowVn.toLocalDate()) && !rule.getStartTime().isAfter(nowVn.toLocalTime()))) {
            throw new UnprocessableEntityException("Khung giờ bạn chọn đã qua thời gian bắt đầu.");
        }

        int totalAmount = rule.getPrice();
        int depositPercent = rule.getDepositPercent() != null ? rule.getDepositPercent() : 30;
        int depositAmount = (int) (Math.round((totalAmount * (depositPercent / 100.0)) / 1000.0) * 1000);
        int holdSeconds = Math.max(60, settingService.getInt("booking.hold_seconds", 180));

        Booking booking = new Booking();
        booking.setBookingCode(generateUniqueCode(targetDate));
        booking.setSubFieldId(subField.getId());
        booking.setUserId(currentUserId);
        booking.setBookingDate(targetDate);
        booking.setStartTime(rule.getStartTime());
        booking.setEndTime(rule.getEndTime());
        booking.setCustomerName(request.customerName().trim());
        booking.setCustomerPhone(request.customerPhone().trim());
        booking.setCustomerEmail(request.customerEmail() == null || request.customerEmail().isBlank()
                ? null : request.customerEmail().trim());
        booking.setNote(request.note() == null || request.note().isBlank() ? null : request.note().trim());
        booking.setTotalAmount(totalAmount);
        booking.setDepositAmount(depositAmount);
        booking.setPaidAmount(0);
        booking.setPaymentStatus("UNPAID");
        booking.setStatus("PENDING");
        booking.setExpiresAt(nowOffset.plusSeconds(holdSeconds));
        booking.setCreatedAt(nowOffset);
        booking.setUpdatedAt(nowOffset);

        try {
            Booking saved = bookingRepository.saveAndFlush(booking);
            return toOrderResponse(saved, field, subField, rule);
        } catch (DataIntegrityViolationException ex) {
            throw new ConflictException("Khung giờ này vừa có người chơi khác đặt giữ chỗ. Vui lòng chọn ca khác.");
        }
    }

    @Transactional(readOnly = true)
    public BookingOrderResponse getBookingByCode(String bookingCode, Long currentUserId, String currentRole, String phone) {
        Booking booking = bookingRepository.findByBookingCode(bookingCode)
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy đơn đặt sân."));
        SubField subField = subFieldRepository.findById(booking.getSubFieldId()).orElseThrow();
        Field field = fieldRepository.findById(subField.getFieldId()).orElseThrow();

        verifyReadOrMutateAccess(booking, field, currentUserId, currentRole, phone);

        PricingRule rule = findMatchingRule(field.getId(), subField.getFieldType(), booking.getStartTime());
        return toOrderResponse(booking, field, subField, rule);
    }

    @Transactional
    public BookingOrderResponse confirmBooking(
            String bookingCode,
            ConfirmBookingRequest request,
            Long currentUserId,
            String currentRole
    ) {
        OffsetDateTime now = OffsetDateTime.now(VN_ZONE);
        Booking booking = bookingRepository.findByBookingCode(bookingCode)
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy đơn đặt sân."));

        SubField subField = subFieldRepository.findById(booking.getSubFieldId()).orElseThrow();
        Field field = fieldRepository.findById(subField.getFieldId()).orElseThrow();
        verifyReadOrMutateAccess(booking, field, currentUserId, currentRole, request.customerPhone());

        if (!"PENDING".equals(booking.getStatus())) {
            throw new UnprocessableEntityException("Đơn đặt sân không còn ở trạng thái chờ thanh toán.");
        }

        if (booking.getExpiresAt() != null && !booking.getExpiresAt().isAfter(now)) {
            booking.setStatus("EXPIRED");
            booking.setUpdatedAt(now);
            bookingRepository.save(booking);
            throw new UnprocessableEntityException("Đơn giữ chỗ đã quá thời hạn thanh toán 3 phút.");
        }

        PricingRule rule = findMatchingRule(field.getId(), subField.getFieldType(), booking.getStartTime());
        boolean isPeakHour = rule != null && Boolean.TRUE.equals(rule.getIsPeakHour());
        boolean allowPayLater = rule == null || Boolean.TRUE.equals(rule.getAllowPayLater());

        String method = request.paymentMethod();
        if ("PAY_LATER".equals(method) && (isPeakHour || !allowPayLater)) {
            throw new UnprocessableEntityException("Khung giờ vàng bắt buộc đặt cọc hoặc thanh toán toàn bộ qua QR.");
        }

        booking.setPaymentMethod(method);
        if ("PAY_LATER".equals(method)) {
            booking.setPaymentStatus("UNPAID");
            booking.setPaidAmount(0);
        } else if ("QR_DEPOSIT".equals(method)) {
            booking.setPaymentStatus("PARTIALLY_PAID");
            booking.setPaidAmount(booking.getDepositAmount());
        } else {
            booking.setPaymentStatus("PAID");
            booking.setPaidAmount(booking.getTotalAmount());
        }

        booking.setStatus("CONFIRMED");
        booking.setConfirmedAt(now);
        booking.setUpdatedAt(now);
        Booking saved = bookingRepository.save(booking);

        String slotInfo = subField.getName() + " (" + booking.getStartTime().format(TIME_FMT)
                + " - " + booking.getEndTime().format(TIME_FMT) + ", " + booking.getBookingDate() + ")";

        if (saved.getUserId() != null) {
            notificationService.notifyUser(
                    saved.getUserId(),
                    "BOOKING_CONFIRMED",
                    "Đặt sân thành công — " + saved.getBookingCode(),
                    "Đã xác nhận lịch " + slotInfo + " tại " + field.getName() + ".",
                    "/account/bookings"
            );
        }

        notificationService.notifyUser(
                field.getOwnerId(),
                "NEW_FIELD_BOOKING",
                "Đơn đặt sân mới — " + saved.getBookingCode(),
                "Khách " + saved.getCustomerName() + " (" + saved.getCustomerPhone() + ") vừa đặt " + slotInfo + ".",
                "/owner"
        );

        return toOrderResponse(saved, field, subField, rule);
    }

    @Transactional
    public BookingOrderResponse cancelBooking(
            String bookingCode,
            CancelBookingRequest request,
            Long currentUserId,
            String currentRole
    ) {
        ZonedDateTime nowVn = ZonedDateTime.now(VN_ZONE);
        OffsetDateTime now = nowVn.toOffsetDateTime();

        Booking booking = bookingRepository.findByBookingCode(bookingCode)
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy đơn đặt sân."));
        SubField subField = subFieldRepository.findById(booking.getSubFieldId()).orElseThrow();
        Field field = fieldRepository.findById(subField.getFieldId()).orElseThrow();

        String phone = request == null ? null : request.customerPhone();
        verifyReadOrMutateAccess(booking, field, currentUserId, currentRole, phone);

        if ("CANCELLED".equals(booking.getStatus()) || "EXPIRED".equals(booking.getStatus())) {
            throw new UnprocessableEntityException("Đơn đặt sân này đã bị hủy hoặc hết hạn trước đó.");
        }

        boolean isPrivileged = "ADMIN".equals(currentRole)
                || "STAFF".equals(currentRole)
                || ("FIELD_OWNER".equals(currentRole) && field.getOwnerId().equals(currentUserId));

        if ("CONFIRMED".equals(booking.getStatus()) && !isPrivileged) {
            if (booking.getPaidAmount() != null && booking.getPaidAmount() > 0) {
                throw new UnprocessableEntityException(
                        "Đơn đã thanh toán QR không thể tự hủy trực tuyến. Vui lòng liên hệ hotline hỗ trợ để đối soát hoàn cọc."
                );
            }
            int cancelWindowMinutes = settingService.getInt("booking.cancel_before_minutes", 120);
            ZonedDateTime matchStart = ZonedDateTime.of(booking.getBookingDate(), booking.getStartTime(), VN_ZONE);
            if (nowVn.plusMinutes(cancelWindowMinutes).isAfter(matchStart)) {
                throw new UnprocessableEntityException(
                        "Chỉ có thể tự hủy đơn trả sau trước giờ bóng lăn tối thiểu " + cancelWindowMinutes + " phút."
                );
            }
        }

        String reason = (request != null && request.reason() != null && !request.reason().isBlank())
                ? request.reason().trim()
                : "Người dùng hủy đặt sân";

        booking.setStatus("CANCELLED");
        booking.setCancelledAt(now);
        booking.setCancelReason(reason);
        booking.setUpdatedBy(currentUserId);
        booking.setUpdatedAt(now);
        Booking saved = bookingRepository.save(booking);

        if ("CONFIRMED".equals(booking.getStatus()) || field.getOwnerId() != null) {
            notificationService.notifyUser(
                    field.getOwnerId(),
                    "BOOKING_CANCELLED",
                    "Đơn " + saved.getBookingCode() + " đã hủy",
                    "Ca " + subField.getName() + " ngày " + saved.getBookingDate() + " đã được giải phóng (" + reason + ").",
                    "/owner"
            );
        }

        PricingRule rule = findMatchingRule(field.getId(), subField.getFieldType(), booking.getStartTime());
        return toOrderResponse(saved, field, subField, rule);
    }

    @Transactional(readOnly = true)
    public MyBookingListResponse getMyBookings(Long userId) {
        List<Booking> bookings = bookingRepository.findByUserIdOrderByCreatedAtDesc(userId);
        if (bookings.isEmpty()) {
            return new MyBookingListResponse(List.of());
        }

        List<Long> subFieldIds = bookings.stream().map(Booking::getSubFieldId).distinct().toList();
        Map<Long, SubField> subFieldMap = new HashMap<>();
        subFieldRepository.findAllById(subFieldIds).forEach(sf -> subFieldMap.put(sf.getId(), sf));

        List<Long> fieldIds = subFieldMap.values().stream().map(SubField::getFieldId).distinct().toList();
        Map<Long, Field> fieldMap = new HashMap<>();
        fieldRepository.findAllById(fieldIds).forEach(f -> fieldMap.put(f.getId(), f));

        List<Long> bookingIds = bookings.stream().map(Booking::getId).toList();
        Set<Long> reviewedBookingIds = reviewRepository.findReviewedBookingIds(bookingIds);

        ZonedDateTime nowVn = ZonedDateTime.now(VN_ZONE);
        int cancelWindow = settingService.getInt("booking.cancel_before_minutes", 120);

        List<MyBookingItem> items = bookings.stream().map(b -> {
            SubField sf = subFieldMap.get(b.getSubFieldId());
            Field f = sf == null ? null : fieldMap.get(sf.getFieldId());
            boolean hasReviewed = reviewedBookingIds.contains(b.getId());

            String effectiveStatus = b.getStatus();
            if ("PENDING".equals(effectiveStatus) && b.getExpiresAt() != null && !b.getExpiresAt().isAfter(nowVn.toOffsetDateTime())) {
                effectiveStatus = "EXPIRED";
            }

            ZonedDateTime matchStart = ZonedDateTime.of(b.getBookingDate(), b.getStartTime(), VN_ZONE);
            boolean canCancel = "PENDING".equals(effectiveStatus)
                    || ("CONFIRMED".equals(effectiveStatus)
                        && (b.getPaidAmount() == null || b.getPaidAmount() == 0)
                        && !nowVn.plusMinutes(cancelWindow).isAfter(matchStart));
            boolean canReview = "CONFIRMED".equals(effectiveStatus) && !hasReviewed;

            return new MyBookingItem(
                    b.getId(),
                    b.getBookingCode(),
                    f != null ? f.getId() : null,
                    f != null ? f.getName() : "Cụm sân",
                    f != null ? fieldService.formatFullAddress(f) : "",
                    f != null ? f.getCoverImage() : null,
                    sf != null ? sf.getName() : "",
                    sf != null ? sf.getFieldType() : "",
                    b.getBookingDate().toString(),
                    b.getStartTime().format(TIME_FMT),
                    b.getEndTime().format(TIME_FMT),
                    b.getTotalAmount(),
                    b.getDepositAmount(),
                    b.getPaidAmount(),
                    b.getPaymentMethod(),
                    b.getPaymentStatus(),
                    effectiveStatus,
                    b.getCancelReason(),
                    b.getExpiresAt(),
                    b.getCreatedAt(),
                    canCancel,
                    canReview,
                    hasReviewed
            );
        }).toList();

        return new MyBookingListResponse(items);
    }

    private void verifyReadOrMutateAccess(
            Booking booking,
            Field field,
            Long currentUserId,
            String currentRole,
            String providedPhone
    ) {
        if ("ADMIN".equals(currentRole) || "STAFF".equals(currentRole)) {
            return;
        }
        if ("FIELD_OWNER".equals(currentRole) && currentUserId != null && currentUserId.equals(field.getOwnerId())) {
            return;
        }
        if (currentUserId != null && booking.getUserId() != null && currentUserId.equals(booking.getUserId())) {
            return;
        }
        if (providedPhone != null && providedPhone.trim().equals(booking.getCustomerPhone())) {
            return;
        }
        throw new ForbiddenException("Bạn không có quyền thao tác trên đơn đặt sân này.");
    }

    private PricingRule findMatchingRule(Long fieldId, String fieldType, LocalTime startTime) {
        return pricingRuleRepository.findByFieldIdAndIsActiveTrueOrderByStartTimeAsc(fieldId)
                .stream()
                .filter(r -> fieldType.equals(r.getFieldType()) && startTime.equals(r.getStartTime()))
                .findFirst()
                .orElse(null);
    }

    private String generateUniqueCode(LocalDate date) {
        String datePart = date.format(CODE_DATE_FMT);
        for (int attempt = 0; attempt < 10; attempt++) {
            int rand = ThreadLocalRandom.current().nextInt(1000, 10000);
            String candidate = "SPH-" + datePart + "-" + rand;
            if (!bookingRepository.existsByBookingCode(candidate)) {
                return candidate;
            }
        }
        return "SPH-" + datePart + "-" + (System.currentTimeMillis() % 100000);
    }

    private BookingOrderResponse toOrderResponse(Booking b, Field field, SubField subField, PricingRule rule) {
        boolean isPeak = rule != null && Boolean.TRUE.equals(rule.getIsPeakHour());
        boolean allowPayLater = rule == null || Boolean.TRUE.equals(rule.getAllowPayLater());
        int depPercent = (rule != null && rule.getDepositPercent() != null) ? rule.getDepositPercent() : 30;

        SystemSettingService.BankQrInfo depositQr = settingService.buildBankQr(b.getBookingCode(), b.getDepositAmount());
        SystemSettingService.BankQrInfo fullQr = settingService.buildBankQr(b.getBookingCode(), b.getTotalAmount());

        return new BookingOrderResponse(
                b.getId(),
                b.getBookingCode(),
                field.getId(),
                field.getName(),
                fieldService.formatFullAddress(field),
                subField.getId(),
                subField.getName(),
                subField.getFieldType(),
                b.getBookingDate().toString(),
                b.getStartTime().format(TIME_FMT),
                b.getEndTime().format(TIME_FMT),
                isPeak,
                allowPayLater,
                depPercent,
                b.getTotalAmount(),
                b.getDepositAmount(),
                b.getPaidAmount(),
                b.getPaymentMethod(),
                b.getPaymentStatus(),
                b.getStatus(),
                b.getCustomerName(),
                b.getCustomerPhone(),
                b.getCustomerEmail(),
                b.getNote(),
                b.getExpiresAt(),
                b.getConfirmedAt(),
                b.getCancelledAt(),
                b.getCancelReason(),
                b.getCreatedAt(),
                depositQr,
                fullQr
        );
    }
}

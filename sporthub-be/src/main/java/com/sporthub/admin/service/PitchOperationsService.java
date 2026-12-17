package com.sporthub.admin.service;

import com.sporthub.admin.dto.AdminDtos.*;
import com.sporthub.audit.service.AuditService;
import com.sporthub.booking.entity.Booking;
import com.sporthub.booking.repository.BookingRepository;
import com.sporthub.common.exception.ForbiddenException;
import com.sporthub.common.exception.UnprocessableEntityException;
import com.sporthub.common.util.TextNormalizer;
import com.sporthub.field.entity.Field;
import com.sporthub.field.entity.PricingRule;
import com.sporthub.field.entity.SubField;
import com.sporthub.field.repository.FieldRepository;
import com.sporthub.field.repository.PricingRuleRepository;
import com.sporthub.field.repository.SubFieldRepository;
import com.sporthub.field.service.FieldService;
import com.sporthub.notification.service.NotificationService;
import com.sporthub.user.entity.User;
import com.sporthub.user.repository.UserRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class PitchOperationsService {

    private static final ZoneId VN_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("HH:mm");

    private final FieldRepository fieldRepository;
    private final SubFieldRepository subFieldRepository;
    private final PricingRuleRepository pricingRuleRepository;
    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final FieldService fieldService;
    private final AuditService auditService;
    private final NotificationService notificationService;

    public PitchOperationsService(
            FieldRepository fieldRepository,
            SubFieldRepository subFieldRepository,
            PricingRuleRepository pricingRuleRepository,
            BookingRepository bookingRepository,
            UserRepository userRepository,
            FieldService fieldService,
            AuditService auditService,
            NotificationService notificationService
    ) {
        this.fieldRepository = fieldRepository;
        this.subFieldRepository = subFieldRepository;
        this.pricingRuleRepository = pricingRuleRepository;
        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
        this.fieldService = fieldService;
        this.auditService = auditService;
        this.notificationService = notificationService;
    }

    @Transactional(readOnly = true)
    public List<ManagedFieldResponse> listFieldsForManagement(
            Long actorId, String actorRole, String q, String ward, String status, Long ownerId
    ) {
        Long effectiveOwner = "FIELD_OWNER".equals(actorRole) ? actorId : ownerId;
        List<Field> allFields = effectiveOwner != null
                ? fieldRepository.findByOwnerIdOrderByIdDesc(effectiveOwner)
                : fieldRepository.findAll(Sort.by(Sort.Direction.DESC, "id"));

        String normQ = TextNormalizer.normalize(q);
        String cleanWard = ward == null ? "" : ward.trim();
        String cleanStatus = status == null ? "" : status.trim().toUpperCase(Locale.ROOT);

        List<Field> filtered = allFields.stream()
                .filter(f -> cleanStatus.isEmpty() || cleanStatus.equalsIgnoreCase(f.getStatus()))
                .filter(f -> cleanWard.isEmpty() || cleanWard.equalsIgnoreCase(f.getWard()))
                .filter(f -> normQ.isEmpty()
                        || TextNormalizer.normalize(f.getName()).contains(normQ)
                        || TextNormalizer.normalize(f.getStreetAddress()).contains(normQ)
                        || TextNormalizer.normalize(f.getWard()).contains(normQ)
                        || TextNormalizer.normalize(f.getLegacyArea()).contains(normQ))
                .toList();

        if (filtered.isEmpty()) {
            return List.of();
        }

        Map<Long, User> ownerMap = new HashMap<>();
        userRepository.findAllById(filtered.stream().map(Field::getOwnerId).distinct().toList())
                .forEach(u -> ownerMap.put(u.getId(), u));

        List<Long> fieldIds = filtered.stream().map(Field::getId).toList();
        Map<Long, List<String>> typesMap = fieldService.loadSortedFieldTypes(fieldIds);

        return filtered.stream().map(f -> toManagedField(f, ownerMap.get(f.getOwnerId()), typesMap.getOrDefault(f.getId(), List.of()))).toList();
    }

    @Transactional(readOnly = true)
    public FieldWorkspaceResponse getFieldWorkspace(Long fieldId, Long actorId, String actorRole) {
        Field field = requireAuthorizedField(fieldId, actorId, actorRole);
        User owner = userRepository.findById(field.getOwnerId()).orElse(null);
        List<String> types = fieldService.loadSortedFieldTypes(List.of(fieldId)).getOrDefault(fieldId, List.of());

        List<SubFieldDto> subFields = subFieldRepository.findByFieldIdOrderByNameAsc(fieldId)
                .stream()
                .map(this::toSubFieldDto)
                .toList();
        List<PricingRuleDto> rules = pricingRuleRepository.findByFieldIdOrderByFieldTypeAscStartTimeAsc(fieldId)
                .stream()
                .map(this::toPricingRuleDto)
                .toList();

        return new FieldWorkspaceResponse(toManagedField(field, owner, types), subFields, rules);
    }

    @Transactional
    public ManagedFieldResponse createField(UpsertFieldRequest req, Long actorId, String actorRole) {
        Long ownerId = "FIELD_OWNER".equals(actorRole)
                ? actorId
                : (req.ownerId() != null ? req.ownerId() : actorId);

        User owner = userRepository.findById(ownerId)
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy chủ sân được gán."));

        OffsetDateTime now = OffsetDateTime.now(ZoneOffset.UTC);
        Field field = new Field();
        field.setOwnerId(ownerId);
        field.setName(req.name().trim());
        field.setStreetAddress(req.streetAddress().trim());
        field.setWard(req.ward().trim());
        field.setCity(req.city() == null || req.city().isBlank() ? "TP.HCM" : req.city().trim());
        field.setLegacyArea(req.legacyArea() == null || req.legacyArea().isBlank() ? null : req.legacyArea().trim());
        field.setPhone(req.phone().trim());
        field.setCoverImage(req.coverImage() == null || req.coverImage().isBlank()
                ? "/images/fields/pitch-1.svg" : req.coverImage().trim());
        field.setGoogleMapsUrl(req.googleMapsUrl() == null || req.googleMapsUrl().isBlank()
                ? null : req.googleMapsUrl().trim());
        field.setDescription(req.description() == null || req.description().isBlank() ? null : req.description().trim());
        field.setStatus(req.status() == null || req.status().isBlank() ? "ACTIVE" : req.status());
        field.setRating(new BigDecimal("5.0"));
        field.setReviewsCount(0);
        field.setCreatedAt(now);
        field.setUpdatedAt(now);

        Field saved = fieldRepository.save(field);
        auditService.log(actorId, "FIELD_CREATE", "FIELD", String.valueOf(saved.getId()),
                "Tạo cụm sân mới: " + saved.getName(), Map.of("ownerId", ownerId, "ward", saved.getWard()));

        return toManagedField(saved, owner, List.of());
    }

    @Transactional
    public ManagedFieldResponse updateField(Long fieldId, UpsertFieldRequest req, Long actorId, String actorRole) {
        Field field = requireAuthorizedField(fieldId, actorId, actorRole);

        if (!"FIELD_OWNER".equals(actorRole) && req.ownerId() != null) {
            userRepository.findById(req.ownerId())
                    .orElseThrow(() -> new NoSuchElementException("Không tìm thấy chủ sân được gán."));
            field.setOwnerId(req.ownerId());
        }

        field.setName(req.name().trim());
        field.setStreetAddress(req.streetAddress().trim());
        field.setWard(req.ward().trim());
        if (req.city() != null && !req.city().isBlank()) field.setCity(req.city().trim());
        field.setLegacyArea(req.legacyArea() == null || req.legacyArea().isBlank() ? null : req.legacyArea().trim());
        field.setPhone(req.phone().trim());
        if (req.coverImage() != null && !req.coverImage().isBlank()) {
            field.setCoverImage(req.coverImage().trim());
        }
        field.setGoogleMapsUrl(req.googleMapsUrl() == null || req.googleMapsUrl().isBlank()
                ? null : req.googleMapsUrl().trim());
        field.setDescription(req.description() == null || req.description().isBlank() ? null : req.description().trim());
        if (req.status() != null && !req.status().isBlank()) {
            field.setStatus(req.status());
        }
        field.setUpdatedAt(OffsetDateTime.now(ZoneOffset.UTC));

        Field saved = fieldRepository.save(field);
        User owner = userRepository.findById(saved.getOwnerId()).orElse(null);
        List<String> types = fieldService.loadSortedFieldTypes(List.of(fieldId)).getOrDefault(fieldId, List.of());

        auditService.log(actorId, "FIELD_UPDATE", "FIELD", String.valueOf(saved.getId()),
                "Cập nhật cụm sân: " + saved.getName(), Map.of("status", saved.getStatus()));

        return toManagedField(saved, owner, types);
    }

    @Transactional
    public int bulkUpdateFieldStatus(BulkFieldStatusRequest req, Long actorId) {
        List<Field> fields = fieldRepository.findAllById(req.fieldIds());
        OffsetDateTime now = OffsetDateTime.now(ZoneOffset.UTC);
        for (Field f : fields) {
            f.setStatus(req.status());
            f.setUpdatedAt(now);
        }
        fieldRepository.saveAll(fields);
        auditService.log(actorId, "FIELD_BULK_STATUS", "FIELD", req.fieldIds().toString(),
                "Cập nhật hàng loạt " + fields.size() + " cụm sân sang " + req.status(),
                Map.of("count", fields.size(), "status", req.status()));
        return fields.size();
    }

    @Transactional
    public void deleteField(Long fieldId, Long actorId) {
        Field field = fieldRepository.findById(fieldId)
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy cụm sân bóng."));

        List<SubField> subs = subFieldRepository.findByFieldIdOrderByNameAsc(fieldId);
        if (!subs.isEmpty()) {
            List<Long> subIds = subs.stream().map(SubField::getId).toList();
            boolean hasBookings = bookingRepository.findAll().stream().anyMatch(b -> subIds.contains(b.getSubFieldId()));
            if (hasBookings) {
                field.setStatus("INACTIVE");
                field.setUpdatedAt(OffsetDateTime.now(ZoneOffset.UTC));
                fieldRepository.save(field);
                auditService.log(actorId, "FIELD_SOFT_DEACTIVATE", "FIELD", String.valueOf(fieldId),
                        "Tạm ngưng cụm sân (có lịch sử đơn): " + field.getName(), null);
                return;
            }
        }

        fieldRepository.delete(field);
        auditService.log(actorId, "FIELD_DELETE", "FIELD", String.valueOf(fieldId),
                "Xóa cụm sân: " + field.getName(), null);
    }

    @Transactional
    public SubFieldDto createSubField(Long fieldId, UpsertSubFieldRequest req, Long actorId, String actorRole) {
        requireAuthorizedField(fieldId, actorId, actorRole);
        SubField sf = new SubField();
        sf.setFieldId(fieldId);
        sf.setName(req.name().trim());
        sf.setFieldType(req.fieldType());
        sf.setStatus(req.status() == null || req.status().isBlank() ? "ACTIVE" : req.status());
        SubField saved = subFieldRepository.saveAndFlush(sf);
        auditService.log(actorId, "SUBFIELD_CREATE", "SUB_FIELD", String.valueOf(saved.getId()),
                "Thêm sân con " + saved.getName() + " (" + saved.getFieldType() + ")", Map.of("fieldId", fieldId));
        return toSubFieldDto(saved);
    }

    @Transactional
    public SubFieldDto updateSubField(Long fieldId, Long subFieldId, UpsertSubFieldRequest req, Long actorId, String actorRole) {
        requireAuthorizedField(fieldId, actorId, actorRole);
        SubField sf = subFieldRepository.findById(subFieldId)
                .filter(item -> item.getFieldId().equals(fieldId))
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy sân con."));
        sf.setName(req.name().trim());
        sf.setFieldType(req.fieldType());
        if (req.status() != null && !req.status().isBlank()) sf.setStatus(req.status());
        SubField saved = subFieldRepository.saveAndFlush(sf);
        auditService.log(actorId, "SUBFIELD_UPDATE", "SUB_FIELD", String.valueOf(saved.getId()),
                "Cập nhật sân con " + saved.getName(), Map.of("status", saved.getStatus()));
        return toSubFieldDto(saved);
    }

    @Transactional
    public void deleteSubField(Long fieldId, Long subFieldId, Long actorId, String actorRole) {
        requireAuthorizedField(fieldId, actorId, actorRole);
        SubField sf = subFieldRepository.findById(subFieldId)
                .filter(item -> item.getFieldId().equals(fieldId))
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy sân con."));
        subFieldRepository.delete(sf);
        auditService.log(actorId, "SUBFIELD_DELETE", "SUB_FIELD", String.valueOf(subFieldId),
                "Xóa sân con " + sf.getName(), Map.of("fieldId", fieldId));
    }

    @Transactional
    public PricingRuleDto createPricingRule(Long fieldId, UpsertPricingRuleRequest req, Long actorId, String actorRole) {
        requireAuthorizedField(fieldId, actorId, actorRole);
        LocalTime start = LocalTime.parse(req.startTime(), TIME_FMT);
        LocalTime end = LocalTime.parse(req.endTime(), TIME_FMT);
        if (!end.isAfter(start)) {
            throw new IllegalArgumentException("Giờ kết thúc phải sau giờ bắt đầu.");
        }

        boolean isPeak = Boolean.TRUE.equals(req.isPeakHour());
        boolean allowPayLater = isPeak ? false : !Boolean.FALSE.equals(req.allowPayLater());
        short deposit = req.depositPercent() != null ? req.depositPercent().shortValue() : (short) 30;

        PricingRule rule = new PricingRule();
        rule.setFieldId(fieldId);
        rule.setFieldType(req.fieldType());
        rule.setStartTime(start);
        rule.setEndTime(end);
        rule.setPrice(req.price());
        rule.setIsPeakHour(isPeak);
        rule.setAllowPayLater(allowPayLater);
        rule.setDepositPercent(deposit);
        rule.setIsActive(req.isActive() == null || req.isActive());

        PricingRule saved = pricingRuleRepository.saveAndFlush(rule);
        auditService.log(actorId, "PRICING_CREATE", "PRICING_RULE", String.valueOf(saved.getId()),
                "Thêm khung giá " + req.startTime() + "-" + req.endTime() + " (" + req.fieldType() + ")",
                Map.of("fieldId", fieldId, "price", saved.getPrice(), "isPeakHour", isPeak));
        return toPricingRuleDto(saved);
    }

    @Transactional
    public PricingRuleDto updatePricingRule(Long fieldId, Long ruleId, UpsertPricingRuleRequest req, Long actorId, String actorRole) {
        requireAuthorizedField(fieldId, actorId, actorRole);
        PricingRule rule = pricingRuleRepository.findById(ruleId)
                .filter(item -> item.getFieldId().equals(fieldId))
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy khung giá."));

        LocalTime start = LocalTime.parse(req.startTime(), TIME_FMT);
        LocalTime end = LocalTime.parse(req.endTime(), TIME_FMT);
        if (!end.isAfter(start)) {
            throw new IllegalArgumentException("Giờ kết thúc phải sau giờ bắt đầu.");
        }

        boolean isPeak = Boolean.TRUE.equals(req.isPeakHour());
        boolean allowPayLater = isPeak ? false : !Boolean.FALSE.equals(req.allowPayLater());

        rule.setFieldType(req.fieldType());
        rule.setStartTime(start);
        rule.setEndTime(end);
        rule.setPrice(req.price());
        rule.setIsPeakHour(isPeak);
        rule.setAllowPayLater(allowPayLater);
        if (req.depositPercent() != null) rule.setDepositPercent(req.depositPercent().shortValue());
        if (req.isActive() != null) rule.setIsActive(req.isActive());

        PricingRule saved = pricingRuleRepository.saveAndFlush(rule);
        auditService.log(actorId, "PRICING_UPDATE", "PRICING_RULE", String.valueOf(saved.getId()),
                "Cập nhật khung giá " + req.startTime() + "-" + req.endTime(), Map.of("price", saved.getPrice()));
        return toPricingRuleDto(saved);
    }

    @Transactional
    public void deletePricingRule(Long fieldId, Long ruleId, Long actorId, String actorRole) {
        requireAuthorizedField(fieldId, actorId, actorRole);
        PricingRule rule = pricingRuleRepository.findById(ruleId)
                .filter(item -> item.getFieldId().equals(fieldId))
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy khung giá."));
        pricingRuleRepository.delete(rule);
        auditService.log(actorId, "PRICING_DELETE", "PRICING_RULE", String.valueOf(ruleId),
                "Xóa khung giá #" + ruleId, Map.of("fieldId", fieldId));
    }

    @Transactional
    public List<ManagedBookingItem> listManagedBookings(
            Long actorId,
            String actorRole,
            String q,
            String status,
            String paymentStatus,
            Long fieldId,
            LocalDate dateFrom,
            LocalDate dateTo
    ) {
        OffsetDateTime now = OffsetDateTime.now(VN_ZONE);
        bookingRepository.expireOverduePendingBookings(now);

        List<Booking> all = bookingRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"));
        if (all.isEmpty()) {
            return List.of();
        }

        Map<Long, SubField> subFieldMap = new HashMap<>();
        subFieldRepository.findAllById(all.stream().map(Booking::getSubFieldId).distinct().toList())
                .forEach(sf -> subFieldMap.put(sf.getId(), sf));

        Map<Long, Field> fieldMap = new HashMap<>();
        fieldRepository.findAllById(subFieldMap.values().stream().map(SubField::getFieldId).distinct().toList())
                .forEach(f -> fieldMap.put(f.getId(), f));

        String cleanQ = q == null ? "" : q.trim().toLowerCase(Locale.ROOT);
        String cleanStatus = status == null ? "" : status.trim().toUpperCase(Locale.ROOT);
        String cleanPay = paymentStatus == null ? "" : paymentStatus.trim().toUpperCase(Locale.ROOT);

        return all.stream()
                .filter(b -> {
                    SubField sf = subFieldMap.get(b.getSubFieldId());
                    Field f = sf == null ? null : fieldMap.get(sf.getFieldId());
                    if (f == null) return false;
                    if ("FIELD_OWNER".equals(actorRole) && !f.getOwnerId().equals(actorId)) return false;
                    if (fieldId != null && !f.getId().equals(fieldId)) return false;
                    if (!cleanStatus.isEmpty() && !cleanStatus.equalsIgnoreCase(b.getStatus())) return false;
                    if (!cleanPay.isEmpty() && !cleanPay.equalsIgnoreCase(b.getPaymentStatus())) return false;
                    if (dateFrom != null && b.getBookingDate().isBefore(dateFrom)) return false;
                    if (dateTo != null && b.getBookingDate().isAfter(dateTo)) return false;
                    if (!cleanQ.isEmpty()) {
                        return b.getBookingCode().toLowerCase(Locale.ROOT).contains(cleanQ)
                                || b.getCustomerPhone().toLowerCase(Locale.ROOT).contains(cleanQ)
                                || b.getCustomerName().toLowerCase(Locale.ROOT).contains(cleanQ)
                                || f.getName().toLowerCase(Locale.ROOT).contains(cleanQ);
                    }
                    return true;
                })
                .map(b -> {
                    SubField sf = subFieldMap.get(b.getSubFieldId());
                    Field f = fieldMap.get(sf.getFieldId());
                    return toManagedBookingItem(b, f, sf);
                })
                .toList();
    }

    @Transactional
    public ManagedBookingItem reconcileBookingPayment(
            Long bookingId, ReconcilePaymentRequest req, Long actorId, String actorRole
    ) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy đơn đặt sân."));
        SubField sf = subFieldRepository.findById(booking.getSubFieldId()).orElseThrow();
        Field field = requireAuthorizedField(sf.getFieldId(), actorId, actorRole);

        if ("CANCELLED".equals(booking.getStatus()) || "EXPIRED".equals(booking.getStatus())) {
            throw new UnprocessableEntityException("Không thể đối soát thanh toán cho đơn đã hủy hoặc hết hạn.");
        }
        if (req.paidAmount() > booking.getTotalAmount()) {
            throw new IllegalArgumentException("Số tiền đã thu không thể lớn hơn tổng tiền sân.");
        }

        OffsetDateTime now = OffsetDateTime.now(VN_ZONE);
        booking.setPaymentStatus(req.paymentStatus());
        booking.setPaidAmount(req.paidAmount());
        if ("PENDING".equals(booking.getStatus())) {
            booking.setStatus("CONFIRMED");
            booking.setConfirmedAt(now);
            if (booking.getPaymentMethod() == null) {
                booking.setPaymentMethod("PAID".equals(req.paymentStatus()) ? "QR_FULL" : "QR_DEPOSIT");
            }
        }
        booking.setUpdatedBy(actorId);
        booking.setUpdatedAt(now);

        Booking saved = bookingRepository.save(booking);
        if (saved.getUserId() != null) {
            notificationService.notifyUser(
                    saved.getUserId(),
                    "PAYMENT_VERIFIED",
                    "Đối soát thanh toán — " + saved.getBookingCode(),
                    "Đơn đặt sân tại " + field.getName() + " đã được cập nhật trạng thái thanh toán: " + req.paymentStatus() + ".",
                    "/account/bookings"
            );
        }

        auditService.log(actorId, "BOOKING_RECONCILE_PAYMENT", "BOOKING", saved.getBookingCode(),
                "Đối soát thanh toán " + saved.getBookingCode() + " -> " + req.paymentStatus() + " (" + req.paidAmount() + "đ)",
                Map.of("paymentStatus", req.paymentStatus(), "paidAmount", req.paidAmount()));

        return toManagedBookingItem(saved, field, sf);
    }

    @Transactional
    public ManagedBookingItem cancelBookingByStaff(Long bookingId, String reason, Long actorId, String actorRole) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy đơn đặt sân."));
        SubField sf = subFieldRepository.findById(booking.getSubFieldId()).orElseThrow();
        Field field = requireAuthorizedField(sf.getFieldId(), actorId, actorRole);

        if ("CANCELLED".equals(booking.getStatus()) || "EXPIRED".equals(booking.getStatus())) {
            throw new UnprocessableEntityException("Đơn đặt sân này đã đóng trước đó.");
        }

        OffsetDateTime now = OffsetDateTime.now(VN_ZONE);
        String cleanReason = reason == null || reason.isBlank() ? "Quản trị viên hủy đơn" : reason.trim();
        booking.setStatus("CANCELLED");
        booking.setCancelledAt(now);
        booking.setCancelReason(cleanReason);
        booking.setUpdatedBy(actorId);
        booking.setUpdatedAt(now);
        Booking saved = bookingRepository.save(booking);

        if (saved.getUserId() != null) {
            notificationService.notifyUser(
                    saved.getUserId(),
                    "BOOKING_CANCELLED",
                    "Đơn " + saved.getBookingCode() + " đã bị hủy",
                    "Đơn đặt tại " + field.getName() + " đã bị hủy. Lý do: " + cleanReason,
                    "/account/bookings"
            );
        }

        auditService.log(actorId, "BOOKING_CANCEL", "BOOKING", saved.getBookingCode(),
                "Hủy đơn " + saved.getBookingCode() + ": " + cleanReason, null);

        return toManagedBookingItem(saved, field, sf);
    }

    @Transactional
    public int expireOverdueBookings(Long actorId) {
        int count = bookingRepository.expireOverduePendingBookings(OffsetDateTime.now(VN_ZONE));
        if (count > 0) {
            auditService.log(actorId, "BOOKING_EXPIRE_BATCH", "BOOKING", "-",
                    "Chuyển quá hạn " + count + " đơn giữ chỗ PENDING", Map.of("expiredCount", count));
        }
        return count;
    }

    public Field requireAuthorizedField(Long fieldId, Long actorId, String actorRole) {
        Field field = fieldRepository.findById(fieldId)
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy cụm sân bóng."));
        if ("FIELD_OWNER".equals(actorRole) && !field.getOwnerId().equals(actorId)) {
            throw new ForbiddenException("Bạn chỉ có quyền thao tác trên cụm sân thuộc sở hữu của mình.");
        }
        return field;
    }

    private ManagedFieldResponse toManagedField(Field f, User owner, List<String> fieldTypes) {
        int subCount = subFieldRepository.findByFieldIdOrderByNameAsc(f.getId()).size();
        int ruleCount = pricingRuleRepository.findByFieldIdOrderByFieldTypeAscStartTimeAsc(f.getId()).size();
        return new ManagedFieldResponse(
                f.getId(),
                f.getOwnerId(),
                owner != null ? owner.getFullName() : "Chưa rõ",
                owner != null ? owner.getPhone() : "",
                f.getName(),
                f.getStreetAddress(),
                f.getWard(),
                f.getCity(),
                f.getLegacyArea(),
                fieldService.formatFullAddress(f),
                f.getPhone(),
                f.getCoverImage(),
                f.getGoogleMapsUrl(),
                f.getDescription(),
                f.getStatus(),
                f.getRating(),
                f.getReviewsCount() != null ? f.getReviewsCount() : 0,
                subCount,
                ruleCount,
                fieldTypes
        );
    }

    private SubFieldDto toSubFieldDto(SubField sf) {
        return new SubFieldDto(sf.getId(), sf.getFieldId(), sf.getName(), sf.getFieldType(), sf.getStatus());
    }

    private PricingRuleDto toPricingRuleDto(PricingRule pr) {
        return new PricingRuleDto(
                pr.getId(),
                pr.getFieldId(),
                pr.getFieldType(),
                pr.getStartTime().format(TIME_FMT),
                pr.getEndTime().format(TIME_FMT),
                pr.getPrice(),
                Boolean.TRUE.equals(pr.getIsPeakHour()),
                Boolean.TRUE.equals(pr.getAllowPayLater()),
                pr.getDepositPercent() != null ? pr.getDepositPercent() : 30,
                Boolean.TRUE.equals(pr.getIsActive())
        );
    }

    public ManagedBookingItem toManagedBookingItem(Booking b, Field f, SubField sf) {
        return new ManagedBookingItem(
                b.getId(),
                b.getBookingCode(),
                f.getId(),
                f.getName(),
                sf.getId(),
                sf.getName(),
                sf.getFieldType(),
                b.getBookingDate().toString(),
                b.getStartTime().format(TIME_FMT),
                b.getEndTime().format(TIME_FMT),
                b.getCustomerName(),
                b.getCustomerPhone(),
                b.getCustomerEmail(),
                b.getNote(),
                b.getTotalAmount(),
                b.getDepositAmount(),
                b.getPaidAmount(),
                b.getPaymentMethod(),
                b.getPaymentStatus(),
                b.getStatus(),
                b.getCancelReason(),
                b.getExpiresAt(),
                b.getConfirmedAt(),
                b.getCreatedAt()
        );
    }
}

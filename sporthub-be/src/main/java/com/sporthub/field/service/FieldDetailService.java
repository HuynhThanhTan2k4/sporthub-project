package com.sporthub.field.service;

import com.sporthub.booking.entity.Booking;
import com.sporthub.booking.repository.BookingRepository;
import com.sporthub.field.dto.FieldDetailResponse;
import com.sporthub.field.dto.FieldScheduleResponse;
import com.sporthub.field.dto.FieldScheduleResponse.ScheduleGroup;
import com.sporthub.field.dto.FieldScheduleResponse.ScheduleSlot;
import com.sporthub.field.dto.FieldScheduleResponse.SubFieldScheduleRow;
import com.sporthub.field.entity.Field;
import com.sporthub.field.entity.PricingRule;
import com.sporthub.field.entity.SubField;
import com.sporthub.field.repository.FieldRepository;
import com.sporthub.field.repository.PricingRuleRepository;
import com.sporthub.field.repository.SubFieldRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

@Service
public class FieldDetailService {

    private static final ZoneId VN_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final DateTimeFormatter TIME_FORMATTER = DateTimeFormatter.ofPattern("HH:mm");

    private final FieldRepository fieldRepository;
    private final SubFieldRepository subFieldRepository;
    private final PricingRuleRepository pricingRuleRepository;
    private final BookingRepository bookingRepository;
    private final FieldService fieldService;

    public FieldDetailService(
            FieldRepository fieldRepository,
            SubFieldRepository subFieldRepository,
            PricingRuleRepository pricingRuleRepository,
            BookingRepository bookingRepository,
            FieldService fieldService
    ) {
        this.fieldRepository = fieldRepository;
        this.subFieldRepository = subFieldRepository;
        this.pricingRuleRepository = pricingRuleRepository;
        this.bookingRepository = bookingRepository;
        this.fieldService = fieldService;
    }

    // ===== 1. LẤY THÔNG TIN CỤM SÂN & GIỜ MỞ CỬA (GET /api/fields/{id}) =====
    @Transactional(readOnly = true)
    public FieldDetailResponse getFieldDetail(Long fieldId) {
        Field field = fieldRepository.findById(fieldId)
                .filter(f -> "ACTIVE".equals(f.getStatus()))
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy cụm sân bóng."));

        List<String> fieldTypes = fieldService.loadSortedFieldTypes(List.of(fieldId))
                .getOrDefault(fieldId, List.of());

        PricingRuleRepository.OperatingHoursRow hours = pricingRuleRepository.findOperatingHoursByFieldId(fieldId);
        String openTime = hours == null ? null : formatTime(hours.getOpenTime());
        String closeTime = hours == null ? null : formatTime(hours.getCloseTime());

        return new FieldDetailResponse(
                field.getId(),
                field.getName(),
                fieldService.formatFullAddress(field),
                field.getWard(),
                field.getLegacyArea(),
                field.getPhone(),
                field.getRating(),
                field.getReviewsCount(),
                field.getCoverImage(),
                field.getGoogleMapsUrl(),
                openTime,
                closeTime,
                fieldTypes
        );
    }

    // ===== 2. LẤY BẢNG LỊCH TRỐNG THEO NGÀY (GET /api/fields/{id}/schedule?date=...) =====
    @Transactional(readOnly = true)
    public FieldScheduleResponse getFieldSchedule(Long fieldId, LocalDate date) {
        if (!fieldRepository.existsById(fieldId)) {
            throw new NoSuchElementException("Không tìm thấy cụm sân bóng.");
        }

        ZonedDateTime nowVn = ZonedDateTime.now(VN_ZONE);
        LocalDate targetDate = date != null ? date : nowVn.toLocalDate();

        // Bước 1: Lấy 3 danh sách từ DB (sân con, khung giá, đơn đang chiếm chỗ trong ngày)
        // [SQL 1] Lấy tất cả sân con đang ACTIVE (vd: Sân 5A, 5B, 7A...)
        List<SubField> activeSubFields = subFieldRepository.findByFieldIdAndStatusOrderByNameAsc(fieldId, "ACTIVE");
        if (activeSubFields.isEmpty()) {
            return new FieldScheduleResponse(fieldId, targetDate.toString(), List.of());
        }

        // [SQL 2] Lấy tất cả khung giờ & giá đang bật của cụm sân (xếp tăng dần theo giờ bắt đầu)
        List<PricingRule> activeRules = pricingRuleRepository.findByFieldIdAndIsActiveTrueOrderByStartTimeAsc(fieldId);
        List<Long> subFieldIds = activeSubFields.stream().map(SubField::getId).toList();

        // [SQL 3] Lấy các đơn trong ngày targetDate đang CONFIRMED hoặc PENDING chưa quá 3 phút
        List<Booking> activeBookings = bookingRepository.findActiveBookingsForSchedule(
                subFieldIds, targetDate, nowVn.toOffsetDateTime()
        );

        // Bước 2: Đổi danh sách đơn sang bảng tra nhanh "subFieldId|startTime" -> BOOKED / HOLDING
        Map<String, String> occupiedMap = buildOccupiedMap(activeBookings);

        // Bước 3: Dựng lần lượt từng tab (Sân 5 -> Sân 7 -> Sân 11)
        List<ScheduleGroup> groups = new ArrayList<>();
        for (String type : FieldService.FIELD_TYPE_ORDER) {
            List<SubField> typeSubFields = activeSubFields.stream()
                    .filter(sf -> type.equals(sf.getFieldType()))
                    .toList();
            List<PricingRule> typeRules = activeRules.stream()
                    .filter(rule -> type.equals(rule.getFieldType()))
                    .toList();

            if (!typeSubFields.isEmpty() && !typeRules.isEmpty()) {
                groups.add(buildScheduleGroup(type, typeSubFields, typeRules, occupiedMap, targetDate, nowVn));
            }
        }

        return new FieldScheduleResponse(fieldId, targetDate.toString(), groups);
    }

    // ===== 3. CÁC HÀM PHỤ NGẮN GỌN =====

    // Đổi danh sách Booking sang Map tra nhanh theo khóa "subFieldId|startTime"
    private Map<String, String> buildOccupiedMap(List<Booking> bookings) {
        Map<String, String> map = new HashMap<>();
        for (Booking booking : bookings) {
            String key = booking.getSubFieldId() + "|" + booking.getStartTime();
            // Ưu tiên giữ BOOKED (đã xác nhận) nếu cùng ô có cả HOLDING
            if ("CONFIRMED".equals(booking.getStatus())) {
                map.put(key, "BOOKED");
            } else {
                map.putIfAbsent(key, "HOLDING");
            }
        }
        return map;
    }

    // Dựng dữ liệu bảng lịch cho 1 Tab (vd: toàn bộ bảng của tab Sân 5)
    private ScheduleGroup buildScheduleGroup(
            String type,
            List<SubField> subFields,
            List<PricingRule> rules,
            Map<String, String> occupiedMap,
            LocalDate targetDate,
            ZonedDateTime nowVn
    ) {
        // 3.1. Tạo danh sách cột khung giờ và tìm giá thấp nhất / cao nhất
        List<ScheduleSlot> slots = new ArrayList<>();
        int minPrice = rules.get(0).getPrice();
        int maxPrice = minPrice;

        for (PricingRule rule : rules) {
            slots.add(toScheduleSlot(rule));
            minPrice = Math.min(minPrice, rule.getPrice());
            maxPrice = Math.max(maxPrice, rule.getPrice());
        }

        // 3.2. Điền trạng thái từng ô cho từng sân con (mỗi sân con là 1 hàng)
        int availableCount = 0;
        List<SubFieldScheduleRow> rows = new ArrayList<>();

        for (SubField subField : subFields) {
            List<String> statuses = new ArrayList<>();
            for (PricingRule rule : rules) {
                String status;
                if (isSlotPast(targetDate, rule.getStartTime(), nowVn)) {
                    status = "PAST";
                } else {
                    String key = subField.getId() + "|" + rule.getStartTime();
                    status = occupiedMap.getOrDefault(key, "AVAILABLE");
                }

                if ("AVAILABLE".equals(status)) {
                    availableCount++;
                }
                statuses.add(status);
            }
            rows.add(new SubFieldScheduleRow(subField.getId(), subField.getName(), subField.getFieldType(), statuses));
        }

        return new ScheduleGroup(type, minPrice, maxPrice, availableCount, slots, rows);
    }

    // Chuyển 1 dòng PricingRule từ DB sang DTO ScheduleSlot gửi cho Frontend
    private ScheduleSlot toScheduleSlot(PricingRule rule) {
        int depositPercent = rule.getDepositPercent() != null ? rule.getDepositPercent().intValue() : 30;
        return new ScheduleSlot(
                rule.getId(),
                formatTime(rule.getStartTime()),
                formatTime(rule.getEndTime()),
                rule.getPrice(),
                Boolean.TRUE.equals(rule.getIsPeakHour()),
                Boolean.TRUE.equals(rule.getAllowPayLater()),
                depositPercent
        );
    }

    // Kiểm tra 1 ca chơi đã quá giờ chưa (so với ngày giờ hiện tại ở Việt Nam)
    private boolean isSlotPast(LocalDate targetDate, LocalTime startTime, ZonedDateTime nowVn) {
        LocalDate today = nowVn.toLocalDate();
        if (targetDate.isBefore(today)) return true;
        if (targetDate.isAfter(today)) return false;
        return !startTime.isAfter(nowVn.toLocalTime());
    }

    // Đổi LocalTime sang "HH:mm" (trả null nếu chưa có giờ)
    private String formatTime(LocalTime time) {
        return time == null ? null : time.format(TIME_FORMATTER);
    }
}
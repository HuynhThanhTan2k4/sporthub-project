package com.sporthub.admin.service;

import com.sporthub.admin.dto.AdminDtos.*;
import com.sporthub.audit.service.AuditService;
import com.sporthub.booking.entity.Booking;
import com.sporthub.booking.repository.BookingRepository;
import com.sporthub.common.exception.ConflictException;
import com.sporthub.common.exception.UnprocessableEntityException;
import com.sporthub.engagement.entity.ContactInquiry;
import com.sporthub.engagement.entity.NewsletterSubscriber;
import com.sporthub.engagement.repository.ContactInquiryRepository;
import com.sporthub.engagement.repository.NewsletterSubscriberRepository;
import com.sporthub.field.entity.Field;
import com.sporthub.field.entity.SubField;
import com.sporthub.field.repository.FieldRepository;
import com.sporthub.field.repository.SubFieldRepository;
import com.sporthub.notification.service.NotificationService;
import com.sporthub.review.dto.ReviewDtos.ReviewResponse;
import com.sporthub.review.entity.Review;
import com.sporthub.review.repository.ReviewRepository;
import com.sporthub.review.service.ReviewService;
import com.sporthub.user.dto.UserResponse;
import com.sporthub.user.entity.User;
import com.sporthub.user.repository.UserRepository;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.*;

@Service
public class AdminManagementService {

    private static final ZoneId VN_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    private final UserRepository userRepository;
    private final FieldRepository fieldRepository;
    private final SubFieldRepository subFieldRepository;
    private final BookingRepository bookingRepository;
    private final ReviewRepository reviewRepository;
    private final ContactInquiryRepository inquiryRepository;
    private final NewsletterSubscriberRepository subscriberRepository;
    private final ReviewService reviewService;
    private final PitchOperationsService pitchOps;
    private final NotificationService notificationService;
    private final AuditService auditService;
    private final PasswordEncoder passwordEncoder;

    public AdminManagementService(
            UserRepository userRepository,
            FieldRepository fieldRepository,
            SubFieldRepository subFieldRepository,
            BookingRepository bookingRepository,
            ReviewRepository reviewRepository,
            ContactInquiryRepository inquiryRepository,
            NewsletterSubscriberRepository subscriberRepository,
            ReviewService reviewService,
            PitchOperationsService pitchOps,
            NotificationService notificationService,
            AuditService auditService,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.fieldRepository = fieldRepository;
        this.subFieldRepository = subFieldRepository;
        this.bookingRepository = bookingRepository;
        this.reviewRepository = reviewRepository;
        this.inquiryRepository = inquiryRepository;
        this.subscriberRepository = subscriberRepository;
        this.reviewService = reviewService;
        this.pitchOps = pitchOps;
        this.notificationService = notificationService;
        this.auditService = auditService;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getAdminDashboard(LocalDate from, LocalDate to) {
        LocalDate end = to != null ? to : LocalDate.now(VN_ZONE).plusDays(7);
        LocalDate start = from != null ? from : LocalDate.now(VN_ZONE).minusDays(6);

        List<Booking> allBookings = bookingRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"));
        Map<Long, SubField> sfMap = new HashMap<>();
        subFieldRepository.findAll().forEach(sf -> sfMap.put(sf.getId(), sf));
        Map<Long, Field> fieldMap = new HashMap<>();
        fieldRepository.findAll().forEach(f -> fieldMap.put(f.getId(), f));

        long totalConfirmedRevenue = 0;
        long totalCollectedRevenue = 0;
        long totalDepositRevenue = 0;
        long confirmedCount = 0;
        long pendingCount = 0;
        long cancelledCount = 0;

        Map<String, long[]> byType = new LinkedHashMap<>();
        for (String t : List.of("Sân 5", "Sân 7", "Sân 11")) {
            byType.put(t, new long[]{0L, 0L});
        }

        Map<Long, long[]> byField = new HashMap<>();
        Map<LocalDate, long[]> byDay = new LinkedHashMap<>();
        for (LocalDate d = start; !d.isAfter(end); d = d.plusDays(1)) {
            byDay.put(d, new long[]{0L, 0L, 0L});
        }

        for (Booking b : allBookings) {
            if ("CONFIRMED".equals(b.getStatus())) {
                confirmedCount++;
                long tot = b.getTotalAmount() != null ? b.getTotalAmount() : 0;
                long paid = b.getPaidAmount() != null ? b.getPaidAmount() : 0;
                totalConfirmedRevenue += tot;
                totalCollectedRevenue += paid;
                if ("QR_DEPOSIT".equals(b.getPaymentMethod())) {
                    totalDepositRevenue += b.getDepositAmount() != null ? b.getDepositAmount() : 0;
                }

                SubField sf = sfMap.get(b.getSubFieldId());
                if (sf != null) {
                    long[] typeStats = byType.computeIfAbsent(sf.getFieldType(), k -> new long[]{0L, 0L});
                    typeStats[0]++;
                    typeStats[1] += tot;

                    long[] fStats = byField.computeIfAbsent(sf.getFieldId(), k -> new long[]{0L, 0L});
                    fStats[0]++;
                    fStats[1] += tot;
                }

                if (!b.getBookingDate().isBefore(start) && !b.getBookingDate().isAfter(end)) {
                    long[] dStats = byDay.computeIfAbsent(b.getBookingDate(), k -> new long[]{0L, 0L, 0L});
                    dStats[0] += tot;
                    dStats[1] += paid;
                    dStats[2]++;
                }
            } else if ("PENDING".equals(b.getStatus())) {
                pendingCount++;
            } else if ("CANCELLED".equals(b.getStatus())) {
                cancelledCount++;
            }
        }

        Map<String, Object> kpis = new LinkedHashMap<>();
        kpis.put("totalConfirmedRevenue", totalConfirmedRevenue);
        kpis.put("totalCollectedRevenue", totalCollectedRevenue);
        kpis.put("totalDepositRevenue", totalDepositRevenue);
        kpis.put("confirmedBookingsCount", confirmedCount);
        kpis.put("pendingBookingsCount", pendingCount);
        kpis.put("cancelledBookingsCount", cancelledCount);
        kpis.put("activeFieldsCount", fieldRepository.countByStatus("ACTIVE"));
        kpis.put("totalUsersCount", userRepository.count());
        kpis.put("pendingOwnersCount", userRepository.countByRoleAndStatus("FIELD_OWNER", "PENDING_APPROVAL"));
        kpis.put("newInquiriesCount", inquiryRepository.countByStatus("NEW"));

        List<Map<String, Object>> revenueByDay = byDay.entrySet().stream().map(e -> Map.<String, Object>of(
                "date", e.getKey().toString(),
                "revenue", e.getValue()[0],
                "collected", e.getValue()[1],
                "bookingsCount", e.getValue()[2]
        )).toList();

        List<Map<String, Object>> fieldTypeBreakdown = byType.entrySet().stream().map(e -> Map.<String, Object>of(
                "fieldType", e.getKey(),
                "bookingsCount", e.getValue()[0],
                "revenue", e.getValue()[1]
        )).toList();

        List<Map<String, Object>> topFields = byField.entrySet().stream()
                .sorted((a, b) -> Long.compare(b.getValue()[1], a.getValue()[1]))
                .limit(5)
                .map(e -> {
                    Field f = fieldMap.get(e.getKey());
                    return Map.<String, Object>of(
                            "fieldId", e.getKey(),
                            "fieldName", f != null ? f.getName() : "Sân #" + e.getKey(),
                            "ward", f != null ? f.getWard() : "",
                            "bookingsCount", e.getValue()[0],
                            "revenue", e.getValue()[1]
                    );
                }).toList();

        List<ManagedBookingItem> recentBookings = allBookings.stream()
                .limit(8)
                .filter(b -> sfMap.containsKey(b.getSubFieldId()) && fieldMap.containsKey(sfMap.get(b.getSubFieldId()).getFieldId()))
                .map(b -> {
                    SubField sf = sfMap.get(b.getSubFieldId());
                    return pitchOps.toManagedBookingItem(b, fieldMap.get(sf.getFieldId()), sf);
                }).toList();

        return Map.of(
                "kpis", kpis,
                "revenueByDay", revenueByDay,
                "fieldTypeBreakdown", fieldTypeBreakdown,
                "topFields", topFields,
                "recentBookings", recentBookings
        );
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getOwnerDashboard(Long ownerId) {
        List<Field> myFields = fieldRepository.findByOwnerIdOrderByIdDesc(ownerId);
        List<Long> fieldIds = myFields.stream().map(Field::getId).toList();
        long activeSubFields = fieldIds.isEmpty() ? 0 : subFieldRepository.countByFieldIdInAndStatus(fieldIds, "ACTIVE");

        List<ManagedBookingItem> myBookings = pitchOps.listFieldsForManagement(ownerId, "FIELD_OWNER", null, null, null, null).isEmpty()
                ? List.of()
                : pitchOps.listManagedBookings(ownerId, "FIELD_OWNER", null, null, null, null, null, null);

        long confirmedCount = 0;
        long pendingCount = 0;
        long confirmedRev = 0;
        long collectedRev = 0;
        for (ManagedBookingItem b : myBookings) {
            if ("CONFIRMED".equals(b.status())) {
                confirmedCount++;
                confirmedRev += b.totalAmount();
                collectedRev += b.paidAmount();
            } else if ("PENDING".equals(b.status())) {
                pendingCount++;
            }
        }

        return Map.of(
                "kpis", Map.of(
                        "totalFields", myFields.size(),
                        "activeSubFields", activeSubFields,
                        "confirmedBookingsCount", confirmedCount,
                        "pendingBookingsCount", pendingCount,
                        "totalConfirmedRevenue", confirmedRev,
                        "totalCollectedRevenue", collectedRev
                ),
                "recentBookings", myBookings.stream().limit(8).toList()
        );
    }

    @Transactional(readOnly = true)
    public List<UserResponse> listUsers(String q, String role, String status) {
        String cleanQ = q == null ? "" : q.trim().toLowerCase(Locale.ROOT);
        String cleanRole = role == null ? "" : role.trim().toUpperCase(Locale.ROOT);
        String cleanStatus = status == null ? "" : status.trim().toUpperCase(Locale.ROOT);

        return userRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"))
                .stream()
                .filter(u -> cleanRole.isEmpty() || cleanRole.equalsIgnoreCase(u.getRole()))
                .filter(u -> cleanStatus.isEmpty() || cleanStatus.equalsIgnoreCase(u.getStatus()))
                .filter(u -> cleanQ.isEmpty()
                        || u.getUsername().toLowerCase(Locale.ROOT).contains(cleanQ)
                        || u.getFullName().toLowerCase(Locale.ROOT).contains(cleanQ)
                        || u.getPhone().toLowerCase(Locale.ROOT).contains(cleanQ)
                        || (u.getEmail() != null && u.getEmail().toLowerCase(Locale.ROOT).contains(cleanQ)))
                .map(UserResponse::from)
                .toList();
    }

    @Transactional
    public UserResponse createUserByAdmin(AdminCreateUserRequest req, Long actorId) {
        String username = req.username().trim();
        String phone = req.phone().trim();
        if (userRepository.existsByUsername(username)) {
            throw new ConflictException("Tên đăng nhập đã được sử dụng.");
        }
        if (userRepository.existsByPhone(phone)) {
            throw new ConflictException("Số điện thoại đã được sử dụng.");
        }
        String email = (req.email() == null || req.email().isBlank()) ? null : req.email().trim().toLowerCase(Locale.ROOT);
        if (email != null && userRepository.existsByEmail(email)) {
            throw new ConflictException("Email đã được sử dụng.");
        }

        OffsetDateTime now = OffsetDateTime.now(ZoneOffset.UTC);
        User user = new User();
        user.setUsername(username);
        user.setFullName(req.fullName().trim());
        user.setPhone(phone);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setRole(req.role());
        user.setStatus("ACTIVE");
        user.setCreatedAt(now);
        user.setUpdatedAt(now);

        User saved = userRepository.save(user);
        auditService.log(actorId, "USER_CREATE", "USER", String.valueOf(saved.getId()),
                "Tạo tài khoản @" + saved.getUsername() + " (" + saved.getRole() + ")", null);
        return UserResponse.from(saved);
    }

    @Transactional
    public UserResponse approveFieldOwner(Long targetUserId, Long actorId) {
        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy người dùng."));
        if (!"FIELD_OWNER".equals(user.getRole())) {
            throw new UnprocessableEntityException("Chỉ phê duyệt cho tài khoản vai trò Chủ sân.");
        }
        user.setStatus("ACTIVE");
        user.setUpdatedAt(OffsetDateTime.now(ZoneOffset.UTC));
        User saved = userRepository.save(user);

        notificationService.notifyUser(
                saved.getId(),
                "OWNER_APPROVED",
                "Tài khoản Chủ sân đã được phê duyệt",
                "Chúc mừng! Tài khoản @" + saved.getUsername() + " đã được kích hoạt. Bạn có thể đăng nhập để quản lý cụm sân ngay.",
                "/owner"
        );
        auditService.log(actorId, "USER_APPROVE_OWNER", "USER", String.valueOf(saved.getId()),
                "Phê duyệt tài khoản Chủ sân @" + saved.getUsername(), null);
        return UserResponse.from(saved);
    }

    @Transactional
    public UserResponse changeUserStatus(Long targetUserId, String status, Long actorId) {
        if (targetUserId.equals(actorId)) {
            throw new UnprocessableEntityException("Không thể tự khóa hoặc thay đổi trạng thái của chính mình.");
        }
        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy người dùng."));
        String prev = user.getStatus();
        user.setStatus(status);
        user.setUpdatedAt(OffsetDateTime.now(ZoneOffset.UTC));
        User saved = userRepository.save(user);

        auditService.log(actorId, "USER_CHANGE_STATUS", "USER", String.valueOf(saved.getId()),
                "Đổi trạng thái @" + saved.getUsername() + ": " + prev + " -> " + status,
                Map.of("before", prev, "after", status));
        return UserResponse.from(saved);
    }

    @Transactional
    public UserResponse changeUserRole(Long targetUserId, String role, Long actorId) {
        if (targetUserId.equals(actorId)) {
            throw new UnprocessableEntityException("Không thể tự thay đổi vai trò của chính mình.");
        }
        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy người dùng."));
        String prev = user.getRole();
        user.setRole(role);
        user.setUpdatedAt(OffsetDateTime.now(ZoneOffset.UTC));
        User saved = userRepository.save(user);

        auditService.log(actorId, "USER_CHANGE_ROLE", "USER", String.valueOf(saved.getId()),
                "Đổi vai trò @" + saved.getUsername() + ": " + prev + " -> " + role,
                Map.of("before", prev, "after", role));
        return UserResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public List<ReviewResponse> listAllReviews() {
        return reviewRepository.findAllByOrderByCreatedAtDesc().stream().map(ReviewResponse::from).toList();
    }

    @Transactional
    public ReviewResponse toggleReviewVisibility(Long reviewId, boolean isVisible, Long actorId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy đánh giá."));
        review.setIsVisible(isVisible);
        Review saved = reviewRepository.save(review);
        reviewService.recalculateFieldRating(saved.getFieldId());
        auditService.log(actorId, "REVIEW_VISIBILITY", "REVIEW", String.valueOf(reviewId),
                (isVisible ? "Hiển thị" : "Ẩn") + " đánh giá #" + reviewId, null);
        return ReviewResponse.from(saved);
    }

    @Transactional
    public void deleteReview(Long reviewId, Long actorId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy đánh giá."));
        Long fieldId = review.getFieldId();
        reviewRepository.delete(review);
        reviewService.recalculateFieldRating(fieldId);
        auditService.log(actorId, "REVIEW_DELETE", "REVIEW", String.valueOf(reviewId),
                "Xóa đánh giá #" + reviewId, null);
    }

    @Transactional(readOnly = true)
    public List<ContactInquiry> listInquiries(String status) {
        String clean = status == null ? "" : status.trim().toUpperCase(Locale.ROOT);
        return inquiryRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .filter(i -> clean.isEmpty() || clean.equalsIgnoreCase(i.getStatus()))
                .toList();
    }

    @Transactional
    public ContactInquiry updateInquiry(Long id, UpdateInquiryRequest req, Long actorId) {
        ContactInquiry inquiry = inquiryRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy yêu cầu liên hệ."));
        inquiry.setStatus(req.status());
        inquiry.setAdminNote(req.adminNote() == null || req.adminNote().isBlank() ? null : req.adminNote().trim());
        inquiry.setHandledBy(actorId);
        inquiry.setUpdatedAt(OffsetDateTime.now(ZoneOffset.UTC));
        ContactInquiry saved = inquiryRepository.save(inquiry);

        auditService.log(actorId, "INQUIRY_UPDATE", "INQUIRY", String.valueOf(id),
                "Cập nhật liên hệ #" + id + " -> " + req.status(), null);
        return saved;
    }

    @Transactional(readOnly = true)
    public List<NewsletterSubscriber> listSubscribers() {
        return subscriberRepository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional
    public byte[] exportBookingsCsv(Long actorId, String actorRole, String q, String status, String paymentStatus, Long fieldId) {
        List<ManagedBookingItem> rows = pitchOps.listManagedBookings(actorId, actorRole, q, status, paymentStatus, fieldId, null, null);
        StringBuilder sb = new StringBuilder("\uFEFF");
        sb.append("Mã đơn,Cụm sân,Sân con,Loại sân,Ngày đá,Khung giờ,Khách hàng,SĐT,Tổng tiền,Đã thu,Thanh toán,Trạng thái\n");
        for (ManagedBookingItem r : rows) {
            sb.append(csv(r.bookingCode())).append(',')
                    .append(csv(r.fieldName())).append(',')
                    .append(csv(r.subFieldName())).append(',')
                    .append(csv(r.fieldType())).append(',')
                    .append(csv(r.bookingDate())).append(',')
                    .append(csv(r.startTime() + " - " + r.endTime())).append(',')
                    .append(csv(r.customerName())).append(',')
                    .append(csv(r.customerPhone())).append(',')
                    .append(r.totalAmount()).append(',')
                    .append(r.paidAmount()).append(',')
                    .append(csv(r.paymentStatus())).append(',')
                    .append(csv(r.status())).append('\n');
        }
        return sb.toString().getBytes(StandardCharsets.UTF_8);
    }

    @Transactional(readOnly = true)
    public byte[] exportUsersCsv(String q, String role, String status) {
        List<UserResponse> rows = listUsers(q, role, status);
        StringBuilder sb = new StringBuilder("\uFEFF");
        sb.append("ID,Username,Họ và tên,Số điện thoại,Email,Vai trò,Trạng thái,Ngày tạo\n");
        for (UserResponse u : rows) {
            sb.append(u.id()).append(',')
                    .append(csv(u.username())).append(',')
                    .append(csv(u.fullName())).append(',')
                    .append(csv(u.phone())).append(',')
                    .append(csv(u.email())).append(',')
                    .append(csv(u.role())).append(',')
                    .append(csv(u.status())).append(',')
                    .append(csv(u.createdAt() != null ? u.createdAt().toString() : "")).append('\n');
        }
        return sb.toString().getBytes(StandardCharsets.UTF_8);
    }

    @Transactional(readOnly = true)
    public byte[] exportFieldsCsv(Long actorId, String actorRole, String q, String ward, String status) {
        List<ManagedFieldResponse> rows = pitchOps.listFieldsForManagement(actorId, actorRole, q, ward, status, null);
        StringBuilder sb = new StringBuilder("\uFEFF");
        sb.append("ID,Tên cụm sân,Phường,Khu vực cũ,Địa chỉ,SĐT,Chủ sân,Số sân con,Đánh giá,Trạng thái\n");
        for (ManagedFieldResponse f : rows) {
            sb.append(f.id()).append(',')
                    .append(csv(f.name())).append(',')
                    .append(csv(f.ward())).append(',')
                    .append(csv(f.legacyArea())).append(',')
                    .append(csv(f.fullAddress())).append(',')
                    .append(csv(f.phone())).append(',')
                    .append(csv(f.ownerName())).append(',')
                    .append(f.subFieldsCount()).append(',')
                    .append(f.rating()).append(',')
                    .append(csv(f.status())).append('\n');
        }
        return sb.toString().getBytes(StandardCharsets.UTF_8);
    }

    private String csv(String value) {
        if (value == null) return "\"\"";
        return "\"" + value.replace("\"", "\"\"") + "\"";
    }
}

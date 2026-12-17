package com.sporthub.admin.controller;

import com.sporthub.admin.dto.AdminDtos.*;
import com.sporthub.admin.service.AdminManagementService;
import com.sporthub.admin.service.PitchOperationsService;
import com.sporthub.audit.service.AuditService;
import com.sporthub.engagement.entity.ContactInquiry;
import com.sporthub.engagement.entity.NewsletterSubscriber;
import com.sporthub.review.dto.ReviewDtos.ReviewResponse;
import com.sporthub.setting.service.SystemSettingService;
import com.sporthub.user.dto.UserResponse;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final PitchOperationsService pitchOps;
    private final AdminManagementService adminMgmt;
    private final AuditService auditService;
    private final SystemSettingService settingService;

    public AdminController(
            PitchOperationsService pitchOps,
            AdminManagementService adminMgmt,
            AuditService auditService,
            SystemSettingService settingService
    ) {
        this.pitchOps = pitchOps;
        this.adminMgmt = adminMgmt;
        this.auditService = auditService;
        this.settingService = settingService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> dashboard(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to
    ) {
        return ResponseEntity.ok(adminMgmt.getAdminDashboard(from, to));
    }

    @GetMapping("/fields")
    public ResponseEntity<List<ManagedFieldResponse>> listFields(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String ward,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long ownerId
    ) {
        return ResponseEntity.ok(pitchOps.listFieldsForManagement(null, "ADMIN", q, ward, status, ownerId));
    }

    @GetMapping("/fields/{id}/manage")
    public ResponseEntity<FieldWorkspaceResponse> getFieldWorkspace(@PathVariable Long id) {
        return ResponseEntity.ok(pitchOps.getFieldWorkspace(id, null, "ADMIN"));
    }

    @PostMapping("/fields")
    public ResponseEntity<ManagedFieldResponse> createField(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody UpsertFieldRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(pitchOps.createField(req, Long.valueOf(jwt.getSubject()), "ADMIN"));
    }

    @PutMapping("/fields/{id}")
    public ResponseEntity<ManagedFieldResponse> updateField(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id,
            @Valid @RequestBody UpsertFieldRequest req
    ) {
        return ResponseEntity.ok(pitchOps.updateField(id, req, Long.valueOf(jwt.getSubject()), "ADMIN"));
    }

    @PatchMapping("/fields/bulk-status")
    public ResponseEntity<Map<String, Object>> bulkUpdateFieldStatus(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody BulkFieldStatusRequest req
    ) {
        int updated = pitchOps.bulkUpdateFieldStatus(req, Long.valueOf(jwt.getSubject()));
        return ResponseEntity.ok(Map.of("updatedCount", updated, "status", req.status()));
    }

    @DeleteMapping("/fields/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteField(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        pitchOps.deleteField(id, Long.valueOf(jwt.getSubject()));
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/fields/{id}/sub-fields")
    public ResponseEntity<SubFieldDto> createSubField(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id,
            @Valid @RequestBody UpsertSubFieldRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(pitchOps.createSubField(id, req, Long.valueOf(jwt.getSubject()), "ADMIN"));
    }

    @PutMapping("/fields/{id}/sub-fields/{subId}")
    public ResponseEntity<SubFieldDto> updateSubField(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id,
            @PathVariable Long subId,
            @Valid @RequestBody UpsertSubFieldRequest req
    ) {
        return ResponseEntity.ok(pitchOps.updateSubField(id, subId, req, Long.valueOf(jwt.getSubject()), "ADMIN"));
    }

    @DeleteMapping("/fields/{id}/sub-fields/{subId}")
    public ResponseEntity<Void> deleteSubField(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id,
            @PathVariable Long subId
    ) {
        pitchOps.deleteSubField(id, subId, Long.valueOf(jwt.getSubject()), "ADMIN");
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/fields/{id}/pricing-rules")
    public ResponseEntity<PricingRuleDto> createPricingRule(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id,
            @Valid @RequestBody UpsertPricingRuleRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(pitchOps.createPricingRule(id, req, Long.valueOf(jwt.getSubject()), "ADMIN"));
    }

    @PutMapping("/fields/{id}/pricing-rules/{ruleId}")
    public ResponseEntity<PricingRuleDto> updatePricingRule(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id,
            @PathVariable Long ruleId,
            @Valid @RequestBody UpsertPricingRuleRequest req
    ) {
        return ResponseEntity.ok(pitchOps.updatePricingRule(id, ruleId, req, Long.valueOf(jwt.getSubject()), "ADMIN"));
    }

    @DeleteMapping("/fields/{id}/pricing-rules/{ruleId}")
    public ResponseEntity<Void> deletePricingRule(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id,
            @PathVariable Long ruleId
    ) {
        pitchOps.deletePricingRule(id, ruleId, Long.valueOf(jwt.getSubject()), "ADMIN");
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/bookings")
    public ResponseEntity<List<ManagedBookingItem>> listBookings(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String paymentStatus,
            @RequestParam(required = false) Long fieldId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateFrom,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateTo
    ) {
        return ResponseEntity.ok(pitchOps.listManagedBookings(
                null, "ADMIN", q, status, paymentStatus, fieldId, dateFrom, dateTo
        ));
    }

    @PatchMapping("/bookings/{id}/payment")
    public ResponseEntity<ManagedBookingItem> reconcilePayment(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id,
            @Valid @RequestBody ReconcilePaymentRequest req
    ) {
        return ResponseEntity.ok(pitchOps.reconcileBookingPayment(id, req, Long.valueOf(jwt.getSubject()), "ADMIN"));
    }

    @PatchMapping("/bookings/{id}/cancel")
    public ResponseEntity<ManagedBookingItem> cancelBooking(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id,
            @Valid @RequestBody AdminCancelBookingRequest req
    ) {
        return ResponseEntity.ok(pitchOps.cancelBookingByStaff(id, req.reason(), Long.valueOf(jwt.getSubject()), "ADMIN"));
    }

    @PostMapping("/bookings/expire-overdue")
    public ResponseEntity<Map<String, Integer>> expireOverdue(@AuthenticationPrincipal Jwt jwt) {
        int expired = pitchOps.expireOverdueBookings(Long.valueOf(jwt.getSubject()));
        return ResponseEntity.ok(Map.of("expiredCount", expired));
    }

    @GetMapping("/users")
    public ResponseEntity<List<UserResponse>> listUsers(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String status
    ) {
        return ResponseEntity.ok(adminMgmt.listUsers(q, role, status));
    }

    @PostMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserResponse> createUser(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody AdminCreateUserRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(adminMgmt.createUserByAdmin(req, Long.valueOf(jwt.getSubject())));
    }

    @PatchMapping("/users/{id}/approve")
    public ResponseEntity<UserResponse> approveOwner(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(adminMgmt.approveFieldOwner(id, Long.valueOf(jwt.getSubject())));
    }

    @PatchMapping("/users/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserResponse> changeUserStatus(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id,
            @Valid @RequestBody ChangeUserStatusRequest req
    ) {
        return ResponseEntity.ok(adminMgmt.changeUserStatus(id, req.status(), Long.valueOf(jwt.getSubject())));
    }

    @PatchMapping("/users/{id}/role")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserResponse> changeUserRole(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id,
            @Valid @RequestBody ChangeUserRoleRequest req
    ) {
        return ResponseEntity.ok(adminMgmt.changeUserRole(id, req.role(), Long.valueOf(jwt.getSubject())));
    }

    @GetMapping("/reviews")
    public ResponseEntity<List<ReviewResponse>> listReviews() {
        return ResponseEntity.ok(adminMgmt.listAllReviews());
    }

    @PatchMapping("/reviews/{id}/visibility")
    public ResponseEntity<ReviewResponse> toggleReview(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id,
            @RequestBody Map<String, Boolean> body
    ) {
        boolean visible = Boolean.TRUE.equals(body.get("isVisible"));
        return ResponseEntity.ok(adminMgmt.toggleReviewVisibility(id, visible, Long.valueOf(jwt.getSubject())));
    }

    @DeleteMapping("/reviews/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteReview(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        adminMgmt.deleteReview(id, Long.valueOf(jwt.getSubject()));
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/inquiries")
    public ResponseEntity<List<ContactInquiry>> listInquiries(@RequestParam(required = false) String status) {
        return ResponseEntity.ok(adminMgmt.listInquiries(status));
    }

    @PatchMapping("/inquiries/{id}")
    public ResponseEntity<ContactInquiry> updateInquiry(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id,
            @Valid @RequestBody UpdateInquiryRequest req
    ) {
        return ResponseEntity.ok(adminMgmt.updateInquiry(id, req, Long.valueOf(jwt.getSubject())));
    }

    @GetMapping("/newsletter")
    public ResponseEntity<List<NewsletterSubscriber>> listNewsletter() {
        return ResponseEntity.ok(adminMgmt.listSubscribers());
    }

    @GetMapping("/settings")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> getSettings() {
        return ResponseEntity.ok(settingService.getAllSettingsMap());
    }

    @PutMapping("/settings")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> updateSettings(
            @AuthenticationPrincipal Jwt jwt,
            @RequestBody Map<String, String> updates
    ) {
        Long actorId = Long.valueOf(jwt.getSubject());
        Map<String, String> updated = settingService.updateSettings(updates, actorId);
        auditService.log(actorId, "SETTING_UPDATE", "SETTING", "system_settings",
                "Cập nhật cấu hình hệ thống (" + updates.keySet() + ")", updates);
        return ResponseEntity.ok(updated);
    }

    @GetMapping("/audit-logs")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> getAuditLogs(
            @RequestParam(required = false) String entityType,
            @RequestParam(required = false) String action,
            @RequestParam(required = false) String q
    ) {
        return ResponseEntity.ok(auditService.listLogs(entityType, action, q));
    }

    @GetMapping("/exports/bookings")
    public ResponseEntity<byte[]> exportBookings(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String paymentStatus,
            @RequestParam(required = false) Long fieldId
    ) {
        byte[] csv = adminMgmt.exportBookingsCsv(null, "ADMIN", q, status, paymentStatus, fieldId);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=sporthub-bookings.csv")
                .contentType(MediaType.parseMediaType("text/csv; charset=UTF-8"))
                .body(csv);
    }

    @GetMapping("/exports/users")
    public ResponseEntity<byte[]> exportUsers(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String status
    ) {
        byte[] csv = adminMgmt.exportUsersCsv(q, role, status);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=sporthub-users.csv")
                .contentType(MediaType.parseMediaType("text/csv; charset=UTF-8"))
                .body(csv);
    }

    @GetMapping("/exports/fields")
    public ResponseEntity<byte[]> exportFields(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String ward,
            @RequestParam(required = false) String status
    ) {
        byte[] csv = adminMgmt.exportFieldsCsv(null, "ADMIN", q, ward, status);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=sporthub-fields.csv")
                .contentType(MediaType.parseMediaType("text/csv; charset=UTF-8"))
                .body(csv);
    }
}

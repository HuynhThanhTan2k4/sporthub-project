package com.sporthub.admin.controller;

import com.sporthub.admin.dto.AdminDtos.*;
import com.sporthub.admin.service.AdminManagementService;
import com.sporthub.admin.service.PitchOperationsService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/owner")
public class OwnerController {

    private final PitchOperationsService pitchOps;
    private final AdminManagementService adminMgmt;

    public OwnerController(PitchOperationsService pitchOps, AdminManagementService adminMgmt) {
        this.pitchOps = pitchOps;
        this.adminMgmt = adminMgmt;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> dashboard(@AuthenticationPrincipal Jwt jwt) {
        return ResponseEntity.ok(adminMgmt.getOwnerDashboard(Long.valueOf(jwt.getSubject())));
    }

    @GetMapping("/fields")
    public ResponseEntity<List<ManagedFieldResponse>> listMyFields(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String status
    ) {
        return ResponseEntity.ok(pitchOps.listFieldsForManagement(
                Long.valueOf(jwt.getSubject()), "FIELD_OWNER", q, null, status, null
        ));
    }

    @GetMapping("/fields/{id}/manage")
    public ResponseEntity<FieldWorkspaceResponse> getFieldWorkspace(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(pitchOps.getFieldWorkspace(id, Long.valueOf(jwt.getSubject()), "FIELD_OWNER"));
    }

    @PostMapping("/fields")
    public ResponseEntity<ManagedFieldResponse> createMyField(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody UpsertFieldRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(pitchOps.createField(req, Long.valueOf(jwt.getSubject()), "FIELD_OWNER"));
    }

    @PutMapping("/fields/{id}")
    public ResponseEntity<ManagedFieldResponse> updateMyField(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id,
            @Valid @RequestBody UpsertFieldRequest req
    ) {
        return ResponseEntity.ok(pitchOps.updateField(id, req, Long.valueOf(jwt.getSubject()), "FIELD_OWNER"));
    }

    @PostMapping("/fields/{id}/sub-fields")
    public ResponseEntity<SubFieldDto> createSubField(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id,
            @Valid @RequestBody UpsertSubFieldRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(pitchOps.createSubField(id, req, Long.valueOf(jwt.getSubject()), "FIELD_OWNER"));
    }

    @PutMapping("/fields/{id}/sub-fields/{subId}")
    public ResponseEntity<SubFieldDto> updateSubField(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id,
            @PathVariable Long subId,
            @Valid @RequestBody UpsertSubFieldRequest req
    ) {
        return ResponseEntity.ok(pitchOps.updateSubField(id, subId, req, Long.valueOf(jwt.getSubject()), "FIELD_OWNER"));
    }

    @DeleteMapping("/fields/{id}/sub-fields/{subId}")
    public ResponseEntity<Void> deleteSubField(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id,
            @PathVariable Long subId
    ) {
        pitchOps.deleteSubField(id, subId, Long.valueOf(jwt.getSubject()), "FIELD_OWNER");
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/fields/{id}/pricing-rules")
    public ResponseEntity<PricingRuleDto> createPricingRule(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id,
            @Valid @RequestBody UpsertPricingRuleRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(pitchOps.createPricingRule(id, req, Long.valueOf(jwt.getSubject()), "FIELD_OWNER"));
    }

    @PutMapping("/fields/{id}/pricing-rules/{ruleId}")
    public ResponseEntity<PricingRuleDto> updatePricingRule(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id,
            @PathVariable Long ruleId,
            @Valid @RequestBody UpsertPricingRuleRequest req
    ) {
        return ResponseEntity.ok(pitchOps.updatePricingRule(id, ruleId, req, Long.valueOf(jwt.getSubject()), "FIELD_OWNER"));
    }

    @DeleteMapping("/fields/{id}/pricing-rules/{ruleId}")
    public ResponseEntity<Void> deletePricingRule(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id,
            @PathVariable Long ruleId
    ) {
        pitchOps.deletePricingRule(id, ruleId, Long.valueOf(jwt.getSubject()), "FIELD_OWNER");
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/bookings")
    public ResponseEntity<List<ManagedBookingItem>> listMyBookings(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String paymentStatus,
            @RequestParam(required = false) Long fieldId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateFrom,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dateTo
    ) {
        return ResponseEntity.ok(pitchOps.listManagedBookings(
                Long.valueOf(jwt.getSubject()), "FIELD_OWNER", q, status, paymentStatus, fieldId, dateFrom, dateTo
        ));
    }

    @PatchMapping("/bookings/{id}/payment")
    public ResponseEntity<ManagedBookingItem> reconcilePayment(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id,
            @Valid @RequestBody ReconcilePaymentRequest req
    ) {
        return ResponseEntity.ok(pitchOps.reconcileBookingPayment(id, req, Long.valueOf(jwt.getSubject()), "FIELD_OWNER"));
    }

    @PatchMapping("/bookings/{id}/cancel")
    public ResponseEntity<ManagedBookingItem> cancelBooking(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id,
            @Valid @RequestBody AdminCancelBookingRequest req
    ) {
        return ResponseEntity.ok(pitchOps.cancelBookingByStaff(id, req.reason(), Long.valueOf(jwt.getSubject()), "FIELD_OWNER"));
    }
}

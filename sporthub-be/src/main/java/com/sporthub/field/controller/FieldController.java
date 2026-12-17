package com.sporthub.field.controller;

import com.sporthub.field.dto.FieldDetailResponse;
import com.sporthub.field.dto.FieldResponse;
import com.sporthub.field.dto.FieldScheduleResponse;
import com.sporthub.field.dto.WardOptionResponse;
import com.sporthub.field.service.FieldDetailService;
import com.sporthub.field.service.FieldService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@RestController
@RequestMapping("/api/fields")
public class FieldController {

    private final FieldService fieldService;
    private final FieldDetailService fieldDetailService;

    public FieldController(FieldService fieldService, FieldDetailService fieldDetailService) {
        this.fieldService = fieldService;
        this.fieldDetailService = fieldDetailService;
    }

    @GetMapping
    public ResponseEntity<List<FieldResponse>> getFields(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) List<String> ward,
            @RequestParam(required = false) List<String> type,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) @DateTimeFormat(pattern = "HH:mm") LocalTime time
    ) {
        return ResponseEntity.ok(fieldService.getFields(q, ward, type, date, time));
    }

    @GetMapping("/featured")
    public ResponseEntity<List<FieldResponse>> getFeaturedFields() {
        return ResponseEntity.ok(fieldService.getFeaturedFields());
    }

    @GetMapping("/wards")
    public ResponseEntity<List<WardOptionResponse>> getWardOptions() {
        return ResponseEntity.ok(fieldService.getWardOptions());
    }

    @GetMapping("/{id}")
    public ResponseEntity<FieldDetailResponse> getFieldDetail(@PathVariable Long id) {
        return ResponseEntity.ok(fieldDetailService.getFieldDetail(id));
    }

    @GetMapping("/{id}/schedule")
    public ResponseEntity<FieldScheduleResponse> getFieldSchedule(
            @PathVariable Long id,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return ResponseEntity.ok(fieldDetailService.getFieldSchedule(id, date));
    }
}

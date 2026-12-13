package com.sporthub.field.dto;

import java.util.List;

public record FieldScheduleResponse(
        Long fieldId,
        String date,
        List<ScheduleGroup> groups
) {
    public record ScheduleGroup(
            String type,
            Integer minPrice,
            Integer maxPrice,
            int availableCount,
            List<ScheduleSlot> slots,
            List<SubFieldScheduleRow> subFields
    ) {}

    public record ScheduleSlot(
            Long id,
            String startTime,
            String endTime,
            Integer price,
            boolean isPeakHour,
            boolean allowPayLater,
            int depositPercent
    ) {}

    public record SubFieldScheduleRow(
            Long id,
            String name,
            String type,
            List<String> statuses
    ) {}
}
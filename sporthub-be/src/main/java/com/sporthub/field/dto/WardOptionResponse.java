package com.sporthub.field.dto;

public record WardOptionResponse(
        String ward,
        String legacyArea,
        String city,
        Long fieldCount
) {}
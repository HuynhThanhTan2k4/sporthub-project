package com.sporthub.field.dto;

import java.math.BigDecimal;
import java.util.List;

public record FieldDetailResponse(
        Long id,
        String name,
        String address,
        String ward,
        String legacyArea,
        String phone,
        BigDecimal rating,
        Integer reviewsCount,
        String coverImage,
        String googleMapsUrl,
        String openTime,
        String closeTime,
        List<String> fieldTypes
) {}
package com.sporthub.field.service;

import com.sporthub.field.dto.WardOptionResponse;
import com.sporthub.field.repository.FieldSpecification;
import com.sporthub.field.dto.FieldResponse;
import com.sporthub.field.entity.Field;
import com.sporthub.field.repository.FieldRepository;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Service
public class FieldService {

    private final FieldRepository fieldRepository;

    public FieldService(FieldRepository fieldRepository) {
        this.fieldRepository = fieldRepository;
    }

    private static final Sort DEFAULT_FIELD_SORT = Sort.by(
            Sort.Order.desc("rating"),
            Sort.Order.desc("reviewsCount")
    );

    // ===== 1. LẤY DANH SÁCH SÂN BÓNG (TÌM KIẾM 2 TẦNG) =====
    @Transactional(readOnly = true)
    public List<FieldResponse> getFields(String q, List<String> wards, List<String> types) {
        Specification<Field> strictSpec = FieldSpecification.buildStrictFilter(q, wards, types);
        List<Field> fields = fieldRepository.findAll(strictSpec, DEFAULT_FIELD_SORT);

        // Chỉ khi Tầng 1 không có kết quả và từ khóa hợp lệ mới kích hoạt Tầng 2 (chữa lỗi chính tả)
        if (fields.isEmpty() && FieldSpecification.canUseFuzzyFallback(q)) {
            Specification<Field> fuzzySpec = FieldSpecification.buildFuzzyFilter(q, wards, types);
            fields = fieldRepository.findAll(fuzzySpec);
        }

        return fields.stream()
                .map(this::mapToResponse)
                .toList();
    }

    // ===== 2. LẤY DANH SÁCH PHƯỜNG/XÃ ĐANG CÓ SÂN =====
    @Transactional(readOnly = true)
    public List<WardOptionResponse> getWardOptions() {
        return fieldRepository.findWardOptions();
    }

    // ===== 3. LẤY TOP 3 SÂN BÓNG NỔI BẬT CHO TRANG CHỦ =====
    @Transactional(readOnly = true)
    public List<FieldResponse> getFeaturedFields() {
        return fieldRepository.findTop3ByRatingGreaterThanEqualOrderByReviewsCountDescRatingDesc(new BigDecimal("4.0"))
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // ===== 4. CHUYỂN ĐỔI ENTITY SANG DTO CHO FRONTEND =====
    private FieldResponse mapToResponse(Field field) {
        String rawTypes = field.getFieldTypes() == null ? "" : field.getFieldTypes();
        List<String> fieldTypes = Arrays.stream(rawTypes.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();

        return new FieldResponse(
                field.getId(),
                field.getName(),
                formatFullAddress(field),
                field.getWard(),
                field.getLegacyArea(),
                field.getPhone(),
                field.getRating(),
                field.getReviewsCount(),
                field.getCoverImage(),
                field.getGoogleMapsUrl(),
                fieldTypes
        );
    }

    // ===== 5. GHÉP ĐỊA CHỈ ĐẦY ĐỦ TỪ CÁC CỘT TÁCH RỜI =====
    private String formatFullAddress(Field field) {
        return Stream.of(field.getStreetAddress(), field.getWard(), field.getCity())
                .filter(part -> part != null && !part.isBlank())
                .map(String::trim)
                .collect(Collectors.joining(", "));
    }
}
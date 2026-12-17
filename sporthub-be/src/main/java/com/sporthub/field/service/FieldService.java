package com.sporthub.field.service;

import com.sporthub.field.dto.FieldResponse;
import com.sporthub.field.dto.WardOptionResponse;
import com.sporthub.field.entity.Field;
import com.sporthub.field.repository.FieldRepository;
import com.sporthub.field.repository.FieldSpecification;
import com.sporthub.field.repository.SubFieldRepository;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Service
public class FieldService {

    static final List<String> FIELD_TYPE_ORDER = List.of("Sân 5", "Sân 7", "Sân 11");
    private static final ZoneId VN_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    private static final Sort DEFAULT_FIELD_SORT = Sort.by(
            Sort.Order.desc("rating"),
            Sort.Order.desc("reviewsCount")
    );

    private final FieldRepository fieldRepository;
    private final SubFieldRepository subFieldRepository;

    public FieldService(FieldRepository fieldRepository, SubFieldRepository subFieldRepository) {
        this.fieldRepository = fieldRepository;
        this.subFieldRepository = subFieldRepository;
    }

    @Transactional(readOnly = true)
    public List<FieldResponse> getFields(
            String q,
            List<String> wards,
            List<String> types,
            LocalDate playDate,
            LocalTime startTime
    ) {
        OffsetDateTime now = OffsetDateTime.now(VN_ZONE);
        Specification<Field> strictSpec = FieldSpecification.buildStrictFilter(
                q, wards, types, playDate, startTime, now
        );
        List<Field> fields = fieldRepository.findAll(strictSpec, DEFAULT_FIELD_SORT);

        if (fields.isEmpty() && FieldSpecification.canUseFuzzyFallback(q)) {
            Specification<Field> fuzzySpec = FieldSpecification.buildFuzzyFilter(
                    q, wards, types, playDate, startTime, now
            );
            fields = fieldRepository.findAll(fuzzySpec);
        }

        return mapFieldsToResponses(fields);
    }

    @Transactional(readOnly = true)
    public List<WardOptionResponse> getWardOptions() {
        return fieldRepository.findWardOptions();
    }

    @Transactional(readOnly = true)
    public List<FieldResponse> getFeaturedFields() {
        List<Field> featuredFields = fieldRepository
                .findTop3ByStatusAndRatingGreaterThanEqualOrderByReviewsCountDescRatingDesc(
                        "ACTIVE",
                        new BigDecimal("4.0")
                );
        return mapFieldsToResponses(featuredFields);
    }

    public List<FieldResponse> mapFieldsToResponses(List<Field> fields) {
        if (fields.isEmpty()) {
            return List.of();
        }

        List<Long> fieldIds = fields.stream().map(Field::getId).toList();
        Map<Long, List<String>> fieldTypesByFieldId = loadSortedFieldTypes(fieldIds);

        return fields.stream()
                .map(field -> mapToResponse(field, fieldTypesByFieldId.getOrDefault(field.getId(), List.of())))
                .toList();
    }

    public Map<Long, List<String>> loadSortedFieldTypes(List<Long> fieldIds) {
        Map<Long, List<String>> result = new HashMap<>();

        for (SubFieldRepository.FieldTypeRow row : subFieldRepository.findActiveFieldTypesByFieldIds(fieldIds)) {
            result.computeIfAbsent(row.getFieldId(), key -> new ArrayList<>())
                    .add(row.getFieldType());
        }

        Comparator<String> typeComparator = Comparator.comparingInt(type -> {
            int idx = FIELD_TYPE_ORDER.indexOf(type);
            return idx == -1 ? Integer.MAX_VALUE : idx;
        });
        result.values().forEach(list -> list.sort(typeComparator));

        return result;
    }

    public String formatFullAddress(Field field) {
        return Stream.of(field.getStreetAddress(), field.getWard(), field.getCity())
                .filter(part -> part != null && !part.isBlank())
                .map(String::trim)
                .collect(Collectors.joining(", "));
    }

    private FieldResponse mapToResponse(Field field, List<String> fieldTypes) {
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
}

package com.sporthub.field.repository;

import com.sporthub.common.util.TextNormalizer;
import com.sporthub.field.entity.Field;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.Expression;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

public final class FieldSpecification {

    private FieldSpecification() {}

    // ===== 1. GHÉP BỘ LỌC TỔNG HỢP THEO CÁC THAM SỐ TÌM KIẾM =====
    public static Specification<Field> buildFilter(String q, List<String> wards, List<String> types) {
        List<Specification<Field>> specs = new ArrayList<>();

        String normalizedKeyword = TextNormalizer.normalize(q);
        if (!normalizedKeyword.isEmpty()) {
            String pattern = "%" + normalizedKeyword + "%";
            specs.add((root, query, cb) -> cb.or(
                    cb.like(unaccentLower(cb, root.get("name")), pattern),
                    cb.like(unaccentLower(cb, root.get("streetAddress")), pattern),
                    cb.like(unaccentLower(cb, root.get("ward")), pattern),
                    cb.like(unaccentLower(cb, cb.coalesce(root.get("legacyArea"), "")), pattern)
            ));
        }

        List<String> normalizedWards = wards == null ? List.of() : wards.stream()
                .map(TextNormalizer::normalize)
                .filter(s -> !s.isEmpty())
                .distinct()
                .toList();
        if (!normalizedWards.isEmpty()) {
            specs.add((root, query, cb) -> unaccentLower(cb, root.get("ward")).in(normalizedWards));
        }

        List<String> normalizedTypes = types == null ? List.of() : types.stream()
                .map(TextNormalizer::normalize)
                .filter(s -> !s.isEmpty())
                .distinct()
                .toList();
        if (!normalizedTypes.isEmpty()) {
            specs.add((root, query, cb) -> {
                Expression<String> wrappedTypes = cb.concat(
                        cb.concat(", ", unaccentLower(cb, root.get("fieldTypes"))),
                        ","
                );
                Predicate[] typePredicates = normalizedTypes.stream()
                        .map(type -> cb.like(wrappedTypes, "%, " + type + ",%"))
                        .toArray(Predicate[]::new);
                return cb.or(typePredicates);
            });
        }

        return specs.isEmpty() ? Specification.unrestricted() : Specification.allOf(specs);
    }

    // ===== 2. HÀM GỌI UNACCENT + LOWER CỦA POSTGRESQL =====
    private static Expression<String> unaccentLower(CriteriaBuilder cb, Expression<String> expression) {
        return cb.lower(cb.function("unaccent", String.class, expression));
    }
}
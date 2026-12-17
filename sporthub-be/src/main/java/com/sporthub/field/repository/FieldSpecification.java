package com.sporthub.field.repository;

import com.sporthub.booking.entity.Booking;
import com.sporthub.common.util.TextNormalizer;
import com.sporthub.field.entity.Field;
import com.sporthub.field.entity.PricingRule;
import com.sporthub.field.entity.SubField;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Expression;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;
import org.springframework.data.jpa.domain.Specification;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;

public final class FieldSpecification {

    private static final double FUZZY_FALLBACK_THRESHOLD = 0.60;
    private static final List<String> DIGIT_BOUNDARIES = List.of(" ", ",", ".", "-", ")", "/");

    private FieldSpecification() {}

    public static Specification<Field> buildStrictFilter(
            String q,
            List<String> wards,
            List<String> types,
            LocalDate playDate,
            LocalTime startTime,
            OffsetDateTime now
    ) {
        return buildFilter(q, wards, types, playDate, startTime, now, false);
    }

    public static Specification<Field> buildFuzzyFilter(
            String q,
            List<String> wards,
            List<String> types,
            LocalDate playDate,
            LocalTime startTime,
            OffsetDateTime now
    ) {
        return buildFilter(q, wards, types, playDate, startTime, now, true);
    }

    public static boolean canUseFuzzyFallback(String q) {
        String normalizedKeyword = TextNormalizer.normalize(q);
        if (normalizedKeyword.length() < 4) {
            return false;
        }
        char lastChar = normalizedKeyword.charAt(normalizedKeyword.length() - 1);
        return !Character.isDigit(lastChar);
    }

    // ===== GHÉP BỘ LỌC CHUẨN: ACTIVE AND TỪ KHÓA q AND PHƯỜNG AND LOẠI SÂN AND CÒN CA TRỐNG =====
    private static Specification<Field> buildFilter(
            String q,
            List<String> wards,
            List<String> types,
            LocalDate playDate,
            LocalTime startTime,
            OffsetDateTime now,
            boolean isFuzzy
    ) {
        List<Specification<Field>> specs = new ArrayList<>();
        specs.add((root, query, cb) -> cb.equal(root.get("status"), "ACTIVE"));

        String normalizedKeyword = TextNormalizer.normalize(q);
        List<String> normalizedWards = normalizeList(wards);

        if (!normalizedKeyword.isEmpty()) {
            String rawLower = q == null ? "" : q.trim().toLowerCase();
            specs.add((root, query, cb) -> isFuzzy
                    ? buildFuzzyKeywordPredicate(root, query, cb, normalizedKeyword)
                    : buildStrictKeywordPredicate(root, cb, normalizedKeyword, rawLower));
        }

        if (!normalizedWards.isEmpty()) {
            specs.add((root, query, cb) -> unaccentLower(cb, root.get("ward")).in(normalizedWards));
        }

        addTypeSpec(specs, types);
        addAvailabilitySpec(specs, types, playDate, startTime, now);

        return Specification.allOf(specs);
    }

    private static void addTypeSpec(List<Specification<Field>> specs, List<String> types) {
        List<String> normalizedTypes = normalizeList(types);
        if (normalizedTypes.isEmpty()) {
            return;
        }

        specs.add((root, query, cb) -> {
            Subquery<Long> subQuery = query.subquery(Long.class);
            Root<SubField> subRoot = subQuery.from(SubField.class);
            subQuery.select(subRoot.get("id")).where(
                    cb.equal(subRoot.get("fieldId"), root.get("id")),
                    cb.equal(subRoot.get("status"), "ACTIVE"),
                    unaccentLower(cb, subRoot.get("fieldType")).in(normalizedTypes)
            );
            return cb.exists(subQuery);
        });
    }

    // Lọc cụm sân có ít nhất 1 sân con ACTIVE có cấu hình khung giờ startTime và chưa bị BOOKED / HOLDING
    private static void addAvailabilitySpec(
            List<Specification<Field>> specs,
            List<String> types,
            LocalDate playDate,
            LocalTime startTime,
            OffsetDateTime now
    ) {
        if (startTime == null) {
            return;
        }
        LocalDate effectiveDate = playDate != null ? playDate : LocalDate.now();
        List<String> normalizedTypes = normalizeList(types);

        specs.add((root, query, cb) -> {
            Subquery<Long> sfSub = query.subquery(Long.class);
            Root<SubField> sf = sfSub.from(SubField.class);
            Root<PricingRule> pr = sfSub.from(PricingRule.class);

            Subquery<Long> bkSub = sfSub.subquery(Long.class);
            Root<Booking> bk = bkSub.from(Booking.class);
            Predicate confirmed = cb.equal(bk.get("status"), "CONFIRMED");
            Predicate holding = cb.and(
                    cb.equal(bk.get("status"), "PENDING"),
                    cb.greaterThan(bk.get("expiresAt"), now)
            );
            bkSub.select(bk.get("id")).where(
                    cb.equal(bk.get("subFieldId"), sf.get("id")),
                    cb.equal(bk.get("bookingDate"), effectiveDate),
                    cb.equal(bk.get("startTime"), startTime),
                    cb.or(confirmed, holding)
            );

            List<Predicate> sfPredicates = new ArrayList<>();
            sfPredicates.add(cb.equal(sf.get("fieldId"), root.get("id")));
            sfPredicates.add(cb.equal(sf.get("status"), "ACTIVE"));
            sfPredicates.add(cb.equal(pr.get("fieldId"), root.get("id")));
            sfPredicates.add(cb.equal(pr.get("fieldType"), sf.get("fieldType")));
            sfPredicates.add(cb.isTrue(pr.get("isActive")));
            sfPredicates.add(cb.equal(pr.get("startTime"), startTime));
            if (!normalizedTypes.isEmpty()) {
                sfPredicates.add(unaccentLower(cb, sf.get("fieldType")).in(normalizedTypes));
            }
            sfPredicates.add(cb.not(cb.exists(bkSub)));

            sfSub.select(sf.get("id")).where(sfPredicates.toArray(Predicate[]::new));
            return cb.exists(sfSub);
        });
    }

    private static Predicate buildStrictKeywordPredicate(
            Root<Field> root, CriteriaBuilder cb, String normalizedKeyword, String rawLower
    ) {
        char lastChar = normalizedKeyword.charAt(normalizedKeyword.length() - 1);
        boolean endsWithDigit = Character.isDigit(lastChar);
        List<Expression<String>> columns = searchableColumns(root, cb);

        if (endsWithDigit || normalizedKeyword.length() < 4) {
            List<Predicate> predicates = new ArrayList<>();
            for (Expression<String> col : columns) {
                predicates.add(matchesExactOrDigitBoundary(cb, col, normalizedKeyword, endsWithDigit));
            }
            return cb.or(predicates.toArray(Predicate[]::new));
        }

        String strictPhrase = normalizeForFuzzy(normalizedKeyword);
        if (!rawLower.startsWith("dương ") && strictPhrase.startsWith("duong ") && strictPhrase.length() > 6) {
            strictPhrase = strictPhrase.substring(6).trim();
        }
        strictPhrase = strictPhrase.replaceFirst("^san (bong da|da bong|bong|banh)\\s+", "san ");

        String orderedPattern = "%" + String.join("%", strictPhrase.split("\\s+")) + "%";
        boolean isGluedKeyword = !strictPhrase.contains(" ");

        List<Predicate> predicates = new ArrayList<>();
        for (Expression<String> col : columns) {
            Expression<String> targetExpr = searchableExpr(cb, col);
            if (isGluedKeyword) {
                targetExpr = cb.function("replace", String.class, targetExpr, cb.literal(" "), cb.literal(""));
            }
            predicates.add(cb.like(targetExpr, orderedPattern));
        }
        return cb.or(predicates.toArray(Predicate[]::new));
    }

    private static Predicate buildFuzzyKeywordPredicate(
            Root<Field> root, CriteriaQuery<?> query, CriteriaBuilder cb, String normalizedKeyword
    ) {
        String fuzzyKeyword = normalizeForFuzzy(normalizedKeyword);
        Expression<Double> scoreExpr = cb.function(
                "word_similarity", Double.class, cb.literal(fuzzyKeyword), combinedSearchableText(root, cb)
        );

        if (query != null && query.getResultType() != Long.class && query.getResultType() != long.class) {
            query.orderBy(
                    cb.desc(scoreExpr),
                    cb.desc(root.get("rating")),
                    cb.desc(root.get("reviewsCount"))
            );
        }

        return cb.greaterThanOrEqualTo(scoreExpr, FUZZY_FALLBACK_THRESHOLD);
    }

    private static Predicate matchesExactOrDigitBoundary(
            CriteriaBuilder cb, Expression<String> col, String normalizedKeyword, boolean endsWithDigit
    ) {
        Expression<String> normalizedCol = unaccentLower(cb, col);
        if (!endsWithDigit) {
            return cb.like(normalizedCol, "%" + normalizedKeyword + "%");
        }

        Expression<String> paddedCol = cb.concat(" ", cb.concat(normalizedCol, " "));
        List<Predicate> predicates = new ArrayList<>();
        for (String sep : DIGIT_BOUNDARIES) {
            predicates.add(cb.like(paddedCol, "%" + normalizedKeyword + sep + "%"));
        }
        return cb.or(predicates.toArray(Predicate[]::new));
    }

    private static List<String> normalizeList(List<String> values) {
        if (values == null) {
            return List.of();
        }
        return values.stream()
                .map(TextNormalizer::normalize)
                .filter(s -> !s.isEmpty())
                .distinct()
                .toList();
    }

    private static List<Expression<String>> searchableColumns(Root<Field> root, CriteriaBuilder cb) {
        Expression<String> name = root.get("name");
        Expression<String> streetAddress = root.get("streetAddress");
        Expression<String> ward = root.get("ward");
        Expression<String> legacyArea = cb.coalesce(root.get("legacyArea"), "");
        return List.of(name, streetAddress, ward, legacyArea);
    }

    private static Expression<String> combinedSearchableText(Root<Field> root, CriteriaBuilder cb) {
        List<Expression<String>> columns = searchableColumns(root, cb);
        Expression<String> fullText = columns.get(0);
        for (int i = 1; i < columns.size(); i++) {
            fullText = cb.concat(cb.concat(fullText, " "), columns.get(i));
        }
        return searchableExpr(cb, fullText);
    }

    private static Expression<String> unaccentLower(CriteriaBuilder cb, Expression<String> expr) {
        return cb.lower(cb.function("unaccent", String.class, expr));
    }

    private static Expression<String> searchableExpr(CriteriaBuilder cb, Expression<String> expr) {
        return cb.function("replace", String.class, unaccentLower(cb, expr), cb.literal("y"), cb.literal("i"));
    }

    private static String normalizeForFuzzy(String normalizedKeyword) {
        return normalizedKeyword.replace('y', 'i');
    }
}

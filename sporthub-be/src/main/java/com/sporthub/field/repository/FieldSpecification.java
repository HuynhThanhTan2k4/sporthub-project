package com.sporthub.field.repository;

import com.sporthub.common.util.TextNormalizer;
import com.sporthub.field.entity.Field;
import com.sporthub.field.entity.SubField;
import jakarta.persistence.criteria.Subquery;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Expression;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

public final class FieldSpecification {

    private static final double FUZZY_FALLBACK_THRESHOLD = 0.60;
    private static final List<String> DIGIT_BOUNDARIES = List.of(" ", ",", ".", "-", ")", "/");

    private FieldSpecification() {}

    // ===== 1. ĐIỂM VÀO CÔNG KHAI: TẦNG 1 (KHỚP CHẶT) & TẦNG 2 (TÌM MỜ DỰ PHÒNG) =====
    public static Specification<Field> buildStrictFilter(String q, List<String> wards, List<String> types) {
        return buildFilter(q, wards, types, false);
    }

    public static Specification<Field> buildFuzzyFilter(String q, List<String> wards, List<String> types) {
        return buildFilter(q, wards, types, true);
    }

    public static boolean canUseFuzzyFallback(String q) {
        String normalizedKeyword = TextNormalizer.normalize(q);
        if (normalizedKeyword.length() < 4) {
            return false;
        }
        char lastChar = normalizedKeyword.charAt(normalizedKeyword.length() - 1);
        return !Character.isDigit(lastChar);
    }

    // ===== 2. GHÉP BỘ LỌC CHUNG: (TỪ KHÓA q OR PHƯỜNG) AND LOẠI SÂN =====
    private static Specification<Field> buildFilter(String q, List<String> wards, List<String> types, boolean isFuzzy) {
        List<Specification<Field>> specs = new ArrayList<>();
        String normalizedKeyword = TextNormalizer.normalize(q);
        List<String> normalizedWards = normalizeList(wards);

        if (!normalizedKeyword.isEmpty() || !normalizedWards.isEmpty()) {
            String rawLower = q == null ? "" : q.trim().toLowerCase();
            specs.add((root, query, cb) -> {
                List<Predicate> keywordOrWard = new ArrayList<>();

                if (!normalizedKeyword.isEmpty()) {
                    Predicate keywordPredicate = isFuzzy
                            ? buildFuzzyKeywordPredicate(root, query, cb, normalizedKeyword)
                            : buildStrictKeywordPredicate(root, cb, normalizedKeyword, rawLower);
                    keywordOrWard.add(keywordPredicate);
                }

                if (!normalizedWards.isEmpty()) {
                    keywordOrWard.add(unaccentLower(cb, root.get("ward")).in(normalizedWards));
                }

                return cb.or(keywordOrWard.toArray(Predicate[]::new));
            });
        }

        addTypeSpec(specs, types);
        return specs.isEmpty() ? Specification.unrestricted() : Specification.allOf(specs);
    }

    // Lọc cụm sân có ít nhất 1 sân con ACTIVE thuộc loại sân được chọn (EXISTS tránh trùng dòng)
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

    // ===== 3. XỬ LÝ TỪ KHÓA TẦNG 1 (KHỚP CHẶT) & TẦNG 2 (TÌM MỜ PG_TRGM) =====
    private static Predicate buildStrictKeywordPredicate(
            Root<Field> root, CriteriaBuilder cb, String normalizedKeyword, String rawLower
    ) {
        char lastChar = normalizedKeyword.charAt(normalizedKeyword.length() - 1);
        boolean endsWithDigit = Character.isDigit(lastChar);
        List<Expression<String>> columns = searchableColumns(root, cb);

        // Từ khóa ngắn (< 4 ký tự) hoặc kết thúc bằng số (vd: "quan 1"): giữ ranh giới số
        if (endsWithDigit || normalizedKeyword.length() < 4) {
            List<Predicate> predicates = new ArrayList<>();
            for (Expression<String> col : columns) {
                predicates.add(matchesExactOrDigitBoundary(cb, col, normalizedKeyword, endsWithDigit));
            }
            return cb.or(predicates.toArray(Predicate[]::new));
        }

        String strictPhrase = normalizeForFuzzy(normalizedKeyword);

        // Bỏ tiền tố "đường " khi tìm địa chỉ, nhưng giữ nguyên nếu gõ tên đường "Dương..."
        if (!rawLower.startsWith("dương ") && strictPhrase.startsWith("duong ") && strictPhrase.length() > 6) {
            strictPhrase = strictPhrase.substring(6).trim();
        }
        // Đồng bộ "sân bóng đá / sân đá bóng / sân bóng / sân banh <tên>" về "sân <tên>"
        strictPhrase = strictPhrase.replaceFirst("^san (bong da|da bong|bong|banh)\\s+", "san ");

        String orderedPattern = "%" + String.join("%", strictPhrase.split("\\s+")) + "%";
        boolean isGluedKeyword = !strictPhrase.contains(" ");

        List<Predicate> predicates = new ArrayList<>();
        for (Expression<String> col : columns) {
            Expression<String> targetExpr = searchableExpr(cb, col);
            // Khi người dùng gõ dính liền không dấu cách (vd: "TânBình", "ThủĐức", "ChảoLửa"),
            // lược khoảng trắng của cột để so khớp ngay ở Tầng 1 mà vẫn giữ đúng thứ tự chữ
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

        // Ưu tiên xếp sân có điểm tương đồng cao nhất lên đầu (bỏ qua khi query COUNT)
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

    // ===== 4. HÀM HỖ TRỢ CHUẨN HÓA POSTGRESQL =====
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
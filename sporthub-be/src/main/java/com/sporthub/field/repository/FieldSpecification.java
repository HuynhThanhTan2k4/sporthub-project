package com.sporthub.field.repository;

import com.sporthub.common.util.TextNormalizer;
import com.sporthub.field.entity.Field;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.Expression;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

public final class FieldSpecification {

    private static final double SIMILARITY_THRESHOLD = 0.45;

    private FieldSpecification() {}

    // ===== 1. GHÉP BỘ LỌC TỔNG HỢP THEO CÁC THAM SỐ TÌM KIẾM =====
    public static Specification<Field> buildFilter(String q, List<String> wards, List<String> types) {
        List<Specification<Field>> specs = new ArrayList<>();

        String normalizedKeyword = TextNormalizer.normalize(q);
        if (!normalizedKeyword.isEmpty()) {
            specs.add((root, query, cb) -> {
                Predicate keywordPredicate = buildKeywordPredicate(root, cb, normalizedKeyword);

                // Khi có từ khóa q, ưu tiên xếp sân khớp sát nhất lên đầu (bỏ qua khi query COUNT)
                if (query != null && query.getResultType() != Long.class && query.getResultType() != long.class) {
                    Expression<Double> scoreExpr = wordSimilarity(
                            cb,
                            normalizeForFuzzy(normalizedKeyword),
                            combinedSearchableText(root, cb)
                    );
                    query.orderBy(
                            cb.desc(scoreExpr),
                            cb.desc(root.get("rating")),
                            cb.desc(root.get("reviewsCount"))
                    );
                }

                return keywordPredicate;
            });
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

    // ===== 2. KHỚP TỪ KHÓA: CHẶN DÍNH SỐ VỚI "QUẬN 1" & TÌM MỜ PG_TRGM VỚI CHỮ =====
    private static Predicate buildKeywordPredicate(
            Root<Field> root,
            CriteriaBuilder cb,
            String normalizedKeyword
    ) {
        char lastChar = normalizedKeyword.charAt(normalizedKeyword.length() - 1);

        // Từ khóa ngắn (< 4 ký tự) hoặc kết thúc bằng số (vd: "quan 1"): giữ ranh giới số để không dính "quan 10/11/12"
        if (Character.isDigit(lastChar) || normalizedKeyword.length() < 4) {
            return cb.or(
                    matchesKeyword(cb, root.get("name"), normalizedKeyword),
                    matchesKeyword(cb, root.get("streetAddress"), normalizedKeyword),
                    matchesKeyword(cb, root.get("ward"), normalizedKeyword),
                    matchesKeyword(cb, cb.coalesce(root.get("legacyArea"), ""), normalizedKeyword)
            );
        }

        String fuzzyKeyword = normalizeForFuzzy(normalizedKeyword);
        String pattern = "%" + fuzzyKeyword + "%";

        Predicate substringMatch = cb.or(
                cb.like(searchableExpr(cb, root.get("name")), pattern),
                cb.like(searchableExpr(cb, root.get("streetAddress")), pattern),
                cb.like(searchableExpr(cb, root.get("ward")), pattern),
                cb.like(searchableExpr(cb, cb.coalesce(root.get("legacyArea"), "")), pattern)
        );

        Predicate trigramMatch = cb.greaterThanOrEqualTo(
                wordSimilarity(cb, fuzzyKeyword, combinedSearchableText(root, cb)),
                SIMILARITY_THRESHOLD
        );

        return cb.or(substringMatch, trigramMatch);
    }

    private static Predicate matchesKeyword(
            CriteriaBuilder cb,
            Expression<String> expression,
            String normalizedKeyword
    ) {
        Expression<String> normalizedCol = unaccentLower(cb, expression);
        char lastChar = normalizedKeyword.charAt(normalizedKeyword.length() - 1);

        if (Character.isDigit(lastChar)) {
            Expression<String> paddedCol = cb.concat(" ", cb.concat(normalizedCol, " "));
            return cb.or(
                    cb.like(paddedCol, "%" + normalizedKeyword + " %"),
                    cb.like(paddedCol, "%" + normalizedKeyword + ",%"),
                    cb.like(paddedCol, "%" + normalizedKeyword + ".%"),
                    cb.like(paddedCol, "%" + normalizedKeyword + "-%"),
                    cb.like(paddedCol, "%" + normalizedKeyword + ")%"),
                    cb.like(paddedCol, "%" + normalizedKeyword + "/%")
            );
        }

        return cb.like(normalizedCol, "%" + normalizedKeyword + "%");
    }

    // ===== 3. HÀM CHUẨN HÓA POSTGRESQL (UNACCENT + ĐỒNG BỘ Y/I + PG_TRGM) =====
    private static Expression<String> unaccentLower(CriteriaBuilder cb, Expression<String> expression) {
        return cb.lower(cb.function("unaccent", String.class, expression));
    }

    private static Expression<String> searchableExpr(CriteriaBuilder cb, Expression<String> expression) {
        return cb.function("replace", String.class, unaccentLower(cb, expression), cb.literal("y"), cb.literal("i"));
    }

    private static String normalizeForFuzzy(String normalizedKeyword) {
        return normalizedKeyword.replace('y', 'i');
    }

    private static Expression<String> combinedSearchableText(Root<Field> root, CriteriaBuilder cb) {
        Expression<String> fullText = cb.concat(
                cb.concat(
                        cb.concat(root.get("name"), " "),
                        cb.concat(root.get("streetAddress"), " ")
                ),
                cb.concat(
                        cb.concat(root.get("ward"), " "),
                        cb.coalesce(root.get("legacyArea"), "")
                )
        );
        return searchableExpr(cb, fullText);
    }

    private static Expression<Double> wordSimilarity(
            CriteriaBuilder cb,
            String keyword,
            Expression<String> targetText
    ) {
        return cb.function("word_similarity", Double.class, cb.literal(keyword), targetText);
    }
}
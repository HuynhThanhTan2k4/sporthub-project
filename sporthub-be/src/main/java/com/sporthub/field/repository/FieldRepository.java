package com.sporthub.field.repository;

import com.sporthub.field.dto.WardOptionResponse;
import com.sporthub.field.entity.Field;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.util.List;

public interface FieldRepository extends JpaRepository<Field, Long>, JpaSpecificationExecutor<Field> {

    List<Field> findTop3ByStatusAndRatingGreaterThanEqualOrderByReviewsCountDescRatingDesc(
            String status,
            BigDecimal minRating
    );

    List<Field> findByOwnerIdOrderByIdDesc(Long ownerId);

    long countByStatus(String status);

    @Query("""
            SELECT new com.sporthub.field.dto.WardOptionResponse(
                f.ward,
                COALESCE(MAX(f.legacyArea), ''),
                f.city,
                COUNT(f)
            )
            FROM Field f
            WHERE f.status = 'ACTIVE'
            GROUP BY f.ward, f.city
            ORDER BY COUNT(f) DESC, f.ward ASC
            """)
    List<WardOptionResponse> findWardOptions();
}

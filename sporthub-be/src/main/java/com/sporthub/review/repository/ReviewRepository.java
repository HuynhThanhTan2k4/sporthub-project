package com.sporthub.review.repository;

import com.sporthub.review.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Set;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    List<Review> findTop6ByIsVisibleTrueOrderByCreatedAtDesc();

    List<Review> findByFieldIdAndIsVisibleTrueOrderByCreatedAtDesc(Long fieldId);

    List<Review> findAllByOrderByCreatedAtDesc();

    boolean existsByBookingId(Long bookingId);

    @Query("SELECT r.bookingId FROM Review r WHERE r.bookingId IN :bookingIds")
    Set<Long> findReviewedBookingIds(@Param("bookingIds") Collection<Long> bookingIds);

    List<Review> findByFieldIdAndIsVisibleTrue(Long fieldId);
}

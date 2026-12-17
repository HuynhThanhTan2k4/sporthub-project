package com.sporthub.review.controller;

import com.sporthub.review.dto.ReviewDtos.CreateReviewRequest;
import com.sporthub.review.dto.ReviewDtos.ReviewResponse;
import com.sporthub.review.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @GetMapping("/api/reviews/featured")
    public ResponseEntity<List<ReviewResponse>> getFeaturedReviews() {
        return ResponseEntity.ok(reviewService.getFeaturedReviews());
    }

    @GetMapping("/api/fields/{fieldId}/reviews")
    public ResponseEntity<List<ReviewResponse>> getFieldReviews(@PathVariable Long fieldId) {
        return ResponseEntity.ok(reviewService.getFieldReviews(fieldId));
    }

    @PostMapping("/api/reviews")
    public ResponseEntity<ReviewResponse> createReview(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody CreateReviewRequest request
    ) {
        Long userId = Long.valueOf(jwt.getSubject());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(reviewService.createReview(userId, request));
    }
}

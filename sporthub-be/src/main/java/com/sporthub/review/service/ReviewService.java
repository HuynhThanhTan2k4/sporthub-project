package com.sporthub.review.service;

import com.sporthub.booking.entity.Booking;
import com.sporthub.booking.repository.BookingRepository;
import com.sporthub.common.exception.ConflictException;
import com.sporthub.common.exception.ForbiddenException;
import com.sporthub.common.exception.UnprocessableEntityException;
import com.sporthub.field.entity.Field;
import com.sporthub.field.entity.SubField;
import com.sporthub.field.repository.FieldRepository;
import com.sporthub.field.repository.SubFieldRepository;
import com.sporthub.review.dto.ReviewDtos.CreateReviewRequest;
import com.sporthub.review.dto.ReviewDtos.ReviewResponse;
import com.sporthub.review.entity.Review;
import com.sporthub.review.repository.ReviewRepository;
import com.sporthub.user.entity.User;
import com.sporthub.user.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.NoSuchElementException;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final BookingRepository bookingRepository;
    private final SubFieldRepository subFieldRepository;
    private final FieldRepository fieldRepository;
    private final UserRepository userRepository;

    public ReviewService(
            ReviewRepository reviewRepository,
            BookingRepository bookingRepository,
            SubFieldRepository subFieldRepository,
            FieldRepository fieldRepository,
            UserRepository userRepository
    ) {
        this.reviewRepository = reviewRepository;
        this.bookingRepository = bookingRepository;
        this.subFieldRepository = subFieldRepository;
        this.fieldRepository = fieldRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<ReviewResponse> getFeaturedReviews() {
        return reviewRepository.findTop6ByIsVisibleTrueOrderByCreatedAtDesc()
                .stream()
                .map(ReviewResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ReviewResponse> getFieldReviews(Long fieldId) {
        return reviewRepository.findByFieldIdAndIsVisibleTrueOrderByCreatedAtDesc(fieldId)
                .stream()
                .map(ReviewResponse::from)
                .toList();
    }

    @Transactional
    public ReviewResponse createReview(Long currentUserId, CreateReviewRequest request) {
        Booking booking = bookingRepository.findById(request.bookingId())
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy đơn đặt sân."));

        if (booking.getUserId() == null || !booking.getUserId().equals(currentUserId)) {
            throw new ForbiddenException("Bạn chỉ có thể đánh giá đơn đặt sân thuộc tài khoản của mình.");
        }
        if (!"CONFIRMED".equals(booking.getStatus())) {
            throw new UnprocessableEntityException("Chỉ có thể đánh giá các đơn đặt sân đã xác nhận thành công.");
        }
        if (reviewRepository.existsByBookingId(booking.getId())) {
            throw new ConflictException("Bạn đã gửi đánh giá cho đơn đặt sân này rồi.");
        }

        SubField subField = subFieldRepository.findById(booking.getSubFieldId()).orElseThrow();
        Field field = fieldRepository.findById(subField.getFieldId()).orElseThrow();
        User user = userRepository.findById(currentUserId).orElseThrow();

        Review review = new Review();
        review.setBookingId(booking.getId());
        review.setFieldId(field.getId());
        review.setUserId(currentUserId);
        review.setReviewerName(user.getFullName());
        review.setFieldSnapshotName(field.getName() + " (" + subField.getFieldType() + ")");
        review.setRating(request.rating());
        review.setComment(request.comment().trim());
        review.setIsVisible(true);
        review.setCreatedAt(OffsetDateTime.now(ZoneOffset.UTC));

        Review saved = reviewRepository.saveAndFlush(review);
        recalculateFieldRating(field.getId());

        return ReviewResponse.from(saved);
    }

    @Transactional
    public void recalculateFieldRating(Long fieldId) {
        Field field = fieldRepository.findById(fieldId).orElse(null);
        if (field == null) return;

        List<Review> visible = reviewRepository.findByFieldIdAndIsVisibleTrue(fieldId);
        if (visible.isEmpty()) {
            return;
        }
        double avg = visible.stream().mapToInt(r -> r.getRating().intValue()).average().orElse(5.0);
        field.setRating(BigDecimal.valueOf(avg).setScale(1, RoundingMode.HALF_UP));
        field.setReviewsCount(Math.max(field.getReviewsCount(), visible.size()));
        field.setUpdatedAt(OffsetDateTime.now(ZoneOffset.UTC));
        fieldRepository.save(field);
    }
}

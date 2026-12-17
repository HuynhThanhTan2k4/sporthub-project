package com.sporthub.review.dto;

import com.sporthub.review.entity.Review;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.OffsetDateTime;

public final class ReviewDtos {

    private ReviewDtos() {}

    public record CreateReviewRequest(
            @NotNull(message = "Vui lòng chọn đơn đặt sân để đánh giá.")
            Long bookingId,

            @NotNull(message = "Vui lòng chọn số sao đánh giá.")
            @Min(value = 1, message = "Số sao tối thiểu là 1.")
            @Max(value = 5, message = "Số sao tối đa là 5.")
            Short rating,

            @NotBlank(message = "Vui lòng nhập nhận xét của bạn.")
            @Size(min = 5, max = 1000, message = "Nhận xét từ 5 đến 1000 ký tự.")
            String comment
    ) {}

    public record ReviewResponse(
            Long id,
            Long bookingId,
            Long fieldId,
            String userName,
            String fieldName,
            int rating,
            String comment,
            boolean isVisible,
            OffsetDateTime createdAt
    ) {
        public static ReviewResponse from(Review r) {
            return new ReviewResponse(
                    r.getId(),
                    r.getBookingId(),
                    r.getFieldId(),
                    r.getReviewerName(),
                    r.getFieldSnapshotName(),
                    r.getRating() != null ? r.getRating() : 5,
                    r.getComment(),
                    Boolean.TRUE.equals(r.getIsVisible()),
                    r.getCreatedAt()
            );
        }
    }
}

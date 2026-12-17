package com.sporthub.engagement.controller;

import com.sporthub.common.exception.ConflictException;
import com.sporthub.engagement.entity.ContactInquiry;
import com.sporthub.engagement.entity.NewsletterSubscriber;
import com.sporthub.engagement.repository.ContactInquiryRepository;
import com.sporthub.engagement.repository.NewsletterSubscriberRepository;
import com.sporthub.notification.service.NotificationService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@RestController
public class EngagementController {

    public record CreateInquiryRequest(
            @NotBlank(message = "Vui lòng chọn vai trò.")
            @Pattern(regexp = "PLAYER|FIELD_OWNER", message = "Vai trò liên hệ không hợp lệ.")
            String senderRole,

            @NotBlank(message = "Vui lòng nhập họ và tên.")
            @Size(min = 2, max = 150, message = "Họ và tên từ 2 đến 150 ký tự.")
            String fullName,

            @NotBlank(message = "Vui lòng nhập số điện thoại.")
            @Pattern(regexp = "^0[35789][0-9]{8}$", message = "Số điện thoại không hợp lệ.")
            String phone,

            @NotBlank(message = "Vui lòng nhập nội dung trao đổi.")
            @Size(min = 5, max = 1000, message = "Nội dung từ 5 đến 1000 ký tự.")
            String message
    ) {}

    public record SubscribeRequest(
            @NotBlank(message = "Vui lòng nhập địa chỉ email.")
            @Email(message = "Địa chỉ email không hợp lệ.")
            @Size(max = 254, message = "Email tối đa 254 ký tự.")
            String email
    ) {}

    private final ContactInquiryRepository inquiryRepository;
    private final NewsletterSubscriberRepository subscriberRepository;
    private final NotificationService notificationService;

    public EngagementController(
            ContactInquiryRepository inquiryRepository,
            NewsletterSubscriberRepository subscriberRepository,
            NotificationService notificationService
    ) {
        this.inquiryRepository = inquiryRepository;
        this.subscriberRepository = subscriberRepository;
        this.notificationService = notificationService;
    }

    @PostMapping("/api/inquiries")
    @Transactional
    public ResponseEntity<Map<String, Object>> submitInquiry(@Valid @RequestBody CreateInquiryRequest request) {
        OffsetDateTime now = OffsetDateTime.now(ZoneOffset.UTC);
        ContactInquiry inquiry = new ContactInquiry();
        inquiry.setSenderRole(request.senderRole());
        inquiry.setFullName(request.fullName().trim());
        inquiry.setPhone(request.phone().trim());
        inquiry.setMessage(request.message().trim());
        inquiry.setStatus("NEW");
        inquiry.setCreatedAt(now);
        inquiry.setUpdatedAt(now);
        ContactInquiry saved = inquiryRepository.save(inquiry);

        String roleTitle = "FIELD_OWNER".equals(saved.getSenderRole()) ? "Đăng ký hợp tác Chủ sân" : "Yêu cầu hỗ trợ Người chơi";
        notificationService.notifyRoles(
                List.of("ADMIN", "STAFF"),
                "NEW_INQUIRY",
                roleTitle + " mới",
                saved.getFullName() + " (" + saved.getPhone() + "): " + saved.getMessage(),
                "/admin/operations"
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "id", saved.getId(),
                "message", "Đã gửi yêu cầu thành công! Đội ngũ SPORTHUB sẽ liên hệ lại sớm nhất."
        ));
    }

    @PostMapping("/api/newsletter/subscribe")
    @Transactional
    public ResponseEntity<Map<String, String>> subscribeNewsletter(@Valid @RequestBody SubscribeRequest request) {
        String cleanEmail = request.email().trim().toLowerCase(Locale.ROOT);
        if (subscriberRepository.existsByEmail(cleanEmail)) {
            throw new ConflictException("Email này đã đăng ký nhận thông báo sân trống trước đó.");
        }
        NewsletterSubscriber sub = new NewsletterSubscriber();
        sub.setEmail(cleanEmail);
        sub.setStatus("ACTIVE");
        sub.setCreatedAt(OffsetDateTime.now(ZoneOffset.UTC));
        subscriberRepository.save(sub);

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "message", "Đăng ký nhận thông báo sân trống hàng tuần thành công!"
        ));
    }
}

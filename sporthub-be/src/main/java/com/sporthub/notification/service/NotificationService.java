package com.sporthub.notification.service;

import com.sporthub.common.exception.ForbiddenException;
import com.sporthub.notification.dto.NotificationListResponse;
import com.sporthub.notification.dto.NotificationResponse;
import com.sporthub.notification.entity.Notification;
import com.sporthub.notification.repository.NotificationRepository;
import com.sporthub.user.entity.User;
import com.sporthub.user.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.Collection;
import java.util.List;
import java.util.NoSuchElementException;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationService(NotificationRepository notificationRepository, UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public NotificationListResponse getUserNotifications(Long userId) {
        long unreadCount = notificationRepository.countByUserIdAndIsReadFalse(userId);
        List<NotificationResponse> items = notificationRepository
                .findTop30ByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(NotificationResponse::from)
                .toList();
        return new NotificationListResponse(unreadCount, items);
    }

    @Transactional
    public NotificationResponse markAsRead(Long userId, Long notificationId) {
        Notification notif = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy thông báo."));

        if (!notif.getUserId().equals(userId)) {
            throw new ForbiddenException("Bạn không có quyền truy cập thông báo của người dùng khác.");
        }

        if (!Boolean.TRUE.equals(notif.getIsRead())) {
            notif.setIsRead(true);
            notif = notificationRepository.save(notif);
        }
        return NotificationResponse.from(notif);
    }

    @Transactional
    public NotificationListResponse markAllAsRead(Long userId) {
        notificationRepository.markAllAsReadByUserId(userId);
        return getUserNotifications(userId);
    }

    @Transactional
    public void notifyUser(Long userId, String type, String title, String message, String targetUrl) {
        if (userId == null) return;
        Notification n = new Notification();
        n.setUserId(userId);
        n.setType(type);
        n.setTitle(title);
        n.setMessage(message);
        n.setTargetUrl(targetUrl);
        n.setIsRead(false);
        n.setCreatedAt(OffsetDateTime.now(ZoneOffset.UTC));
        notificationRepository.save(n);
    }

    @Transactional
    public void notifyRoles(Collection<String> roles, String type, String title, String message, String targetUrl) {
        List<User> recipients = userRepository.findByRoleInAndStatus(roles, "ACTIVE");
        if (recipients.isEmpty()) return;

        OffsetDateTime now = OffsetDateTime.now(ZoneOffset.UTC);
        List<Notification> batch = recipients.stream().map(u -> {
            Notification n = new Notification();
            n.setUserId(u.getId());
            n.setType(type);
            n.setTitle(title);
            n.setMessage(message);
            n.setTargetUrl(targetUrl);
            n.setIsRead(false);
            n.setCreatedAt(now);
            return n;
        }).toList();
        notificationRepository.saveAll(batch);
    }
}

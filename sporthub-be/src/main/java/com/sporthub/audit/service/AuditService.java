package com.sporthub.audit.service;

import com.sporthub.audit.entity.AuditLog;
import com.sporthub.audit.repository.AuditLogRepository;
import com.sporthub.user.entity.User;
import com.sporthub.user.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.json.JsonMapper;

import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class AuditService {

    private final AuditLogRepository auditLogRepository;
    private final UserRepository userRepository;
    private final JsonMapper jsonMapper = JsonMapper.builder().build();

    public AuditService(AuditLogRepository auditLogRepository, UserRepository userRepository) {
        this.auditLogRepository = auditLogRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public void log(Long actorId, String action, String entityType, String entityId, String summary, Object metadataObj) {
        User actor = actorId != null ? userRepository.findById(actorId).orElse(null) : null;

        AuditLog entry = new AuditLog();
        entry.setActorId(actorId);
        entry.setActorUsername(actor != null ? actor.getUsername() : "system");
        entry.setActorRole(actor != null ? actor.getRole() : "ADMIN");
        entry.setAction(action);
        entry.setEntityType(entityType);
        entry.setEntityId(entityId == null ? "-" : entityId);
        entry.setSummary(summary.length() > 300 ? summary.substring(0, 300) : summary);
        entry.setCreatedAt(OffsetDateTime.now(ZoneOffset.UTC));

        if (metadataObj != null) {
            try {
                entry.setMetadata(jsonMapper.writeValueAsString(metadataObj));
            } catch (Exception ignored) {
                entry.setMetadata(String.valueOf(metadataObj));
            }
        }
        auditLogRepository.save(entry);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> listLogs(String entityType, String action, String q) {
        String cleanType = entityType == null ? "" : entityType.trim().toUpperCase(Locale.ROOT);
        String cleanAction = action == null ? "" : action.trim().toUpperCase(Locale.ROOT);
        String cleanQ = q == null ? "" : q.trim().toLowerCase(Locale.ROOT);

        List<AuditLog> items = auditLogRepository.findTop200ByOrderByCreatedAtDesc()
                .stream()
                .filter(item -> cleanType.isEmpty() || cleanType.equalsIgnoreCase(item.getEntityType()))
                .filter(item -> cleanAction.isEmpty() || cleanAction.equalsIgnoreCase(item.getAction()))
                .filter(item -> cleanQ.isEmpty()
                        || item.getSummary().toLowerCase(Locale.ROOT).contains(cleanQ)
                        || item.getActorUsername().toLowerCase(Locale.ROOT).contains(cleanQ)
                        || item.getEntityId().toLowerCase(Locale.ROOT).contains(cleanQ))
                .toList();

        return Map.of("items", items);
    }
}

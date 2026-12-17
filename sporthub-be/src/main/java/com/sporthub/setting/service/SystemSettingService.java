package com.sporthub.setting.service;

import com.sporthub.setting.entity.SystemSetting;
import com.sporthub.setting.repository.SystemSettingRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class SystemSettingService {

    public record BankQrInfo(
            String bankName,
            String bankBin,
            String accountNo,
            String accountName,
            String transferContent,
            int amount,
            String vietQrUrl
    ) {}

    private final SystemSettingRepository repository;

    public SystemSettingService(SystemSettingRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public String getString(String key, String defaultValue) {
        return repository.findById(key)
                .map(SystemSetting::getSettingValue)
                .filter(v -> v != null && !v.isBlank())
                .orElse(defaultValue);
    }

    @Transactional(readOnly = true)
    public int getInt(String key, int defaultValue) {
        String raw = getString(key, null);
        if (raw == null) return defaultValue;
        try {
            return Integer.parseInt(raw.trim());
        } catch (NumberFormatException ex) {
            return defaultValue;
        }
    }

    @Transactional(readOnly = true)
    public BankQrInfo buildBankQr(String bookingCode, int amount) {
        String bankName = getString("payment.bank_name", "MB Bank (Ngân hàng Quân Đội)");
        String bankBin = getString("payment.bank_bin", "970422");
        String accountNo = getString("payment.account_no", "0901234567");
        String accountName = getString("payment.account_name", "SPORTHUB VIET NAM");

        String encodedInfo = URLEncoder.encode(bookingCode, StandardCharsets.UTF_8);
        String encodedName = URLEncoder.encode(accountName, StandardCharsets.UTF_8);
        String vietQrUrl = String.format(
                "https://img.vietqr.io/image/%s-%s-compact2.png?amount=%d&addInfo=%s&accountName=%s",
                bankBin, accountNo, Math.max(0, amount), encodedInfo, encodedName
        );

        return new BankQrInfo(bankName, bankBin, accountNo, accountName, bookingCode, amount, vietQrUrl);
    }

    @Transactional(readOnly = true)
    public Map<String, String> getAllSettingsMap() {
        Map<String, String> map = new LinkedHashMap<>();
        for (SystemSetting s : repository.findAll()) {
            map.put(s.getSettingKey(), s.getSettingValue());
        }
        return map;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getPublicSettings() {
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("bankName", getString("payment.bank_name", "MB Bank (Ngân hàng Quân Đội)"));
        out.put("bankBin", getString("payment.bank_bin", "970422"));
        out.put("accountNo", getString("payment.account_no", "0901234567"));
        out.put("accountName", getString("payment.account_name", "SPORTHUB VIET NAM"));
        out.put("holdSeconds", getInt("booking.hold_seconds", 180));
        out.put("cancelBeforeMinutes", getInt("booking.cancel_before_minutes", 120));
        out.put("hotline", getString("platform.hotline", "028 3896 8641"));
        out.put("email", getString("platform.email", "lienhe@sporthub.vn"));
        return out;
    }

    @Transactional
    public Map<String, String> updateSettings(Map<String, String> updates, Long actorId) {
        OffsetDateTime now = OffsetDateTime.now(ZoneOffset.UTC);
        for (Map.Entry<String, String> entry : updates.entrySet()) {
            if (entry.getKey() == null || entry.getKey().isBlank() || entry.getValue() == null) continue;
            SystemSetting setting = repository.findById(entry.getKey()).orElseGet(() -> {
                SystemSetting created = new SystemSetting();
                created.setSettingKey(entry.getKey().trim());
                return created;
            });
            setting.setSettingValue(entry.getValue().trim());
            setting.setUpdatedBy(actorId);
            setting.setUpdatedAt(now);
            repository.save(setting);
        }
        return getAllSettingsMap();
    }
}

package com.sporthub.field.repository;

import com.sporthub.field.entity.PricingRule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalTime;
import java.util.List;

public interface PricingRuleRepository extends JpaRepository<PricingRule, Long> {

    // Projection nhận giờ mở cửa sớm nhất và đóng cửa muộn nhất của cụm sân
    interface OperatingHoursRow {
        LocalTime getOpenTime();
        LocalTime getCloseTime();
    }

    // ===== 1. LẤY TOÀN BỘ KHUNG GIỜ ĐANG BẬT CỦA CỤM SÂN (XẾP TĂNG DẦN THEO GIỜ BẮT ĐẦU) =====
    List<PricingRule> findByFieldIdAndIsActiveTrueOrderByStartTimeAsc(Long fieldId);

    List<PricingRule> findByFieldIdOrderByFieldTypeAscStartTimeAsc(Long fieldId);

    // ===== 2. TÍNH GIỜ HOẠT ĐỘNG ĐỘNG TỪ MIN(start_time) VÀ MAX(end_time) =====
    @Query("""
            SELECT MIN(p.startTime) AS openTime, MAX(p.endTime) AS closeTime
            FROM PricingRule p
            WHERE p.fieldId = :fieldId AND p.isActive = true
            """)
    OperatingHoursRow findOperatingHoursByFieldId(@Param("fieldId") Long fieldId);
}
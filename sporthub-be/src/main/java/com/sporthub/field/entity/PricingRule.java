package com.sporthub.field.entity;

import jakarta.persistence.*;
import java.time.LocalTime;

@Entity
@Table(name = "pricing_rules")
public class PricingRule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "field_id", nullable = false)
    private Long fieldId;

    @Column(name = "field_type", nullable = false, length = 20)
    private String fieldType;

    @Column(name = "start_time", nullable = false)
    private LocalTime startTime;

    @Column(name = "end_time", nullable = false)
    private LocalTime endTime;

    @Column(name = "price", nullable = false)
    private Integer price;

    @Column(name = "is_peak_hour", nullable = false)
    private Boolean isPeakHour = false;

    @Column(name = "allow_pay_later", nullable = false)
    private Boolean allowPayLater = true;

    // Bắt buộc dùng Short để khớp SMALLINT (int2) khi ddl-auto=validate
    @Column(name = "deposit_percent", nullable = false)
    private Short depositPercent = 30;

    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getFieldId() { return fieldId; }
    public void setFieldId(Long fieldId) { this.fieldId = fieldId; }

    public String getFieldType() { return fieldType; }
    public void setFieldType(String fieldType) { this.fieldType = fieldType; }

    public LocalTime getStartTime() { return startTime; }
    public void setStartTime(LocalTime startTime) { this.startTime = startTime; }

    public LocalTime getEndTime() { return endTime; }
    public void setEndTime(LocalTime endTime) { this.endTime = endTime; }

    public Integer getPrice() { return price; }
    public void setPrice(Integer price) { this.price = price; }

    public Boolean getIsPeakHour() { return isPeakHour; }
    public void setIsPeakHour(Boolean isPeakHour) { this.isPeakHour = isPeakHour; }

    public Boolean getAllowPayLater() { return allowPayLater; }
    public void setAllowPayLater(Boolean allowPayLater) { this.allowPayLater = allowPayLater; }

    public Short getDepositPercent() { return depositPercent; }
    public void setDepositPercent(Short depositPercent) { this.depositPercent = depositPercent; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
}
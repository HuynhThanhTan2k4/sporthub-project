package com.sporthub.field.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "fields")
public class Field {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "owner_id", nullable = false)
    private Long ownerId;

    @Column(name = "name", nullable = false, length = 150)
    private String name;

    @Column(name = "street_address", nullable = false, length = 200)
    private String streetAddress;

    @Column(name = "ward", nullable = false, length = 100)
    private String ward;

    @Column(name = "city", nullable = false, length = 100)
    private String city = "TP.HCM";

    @Column(name = "legacy_area", length = 100)
    private String legacyArea;

    @Column(name = "field_types", nullable = false, length = 100)
    private String fieldTypes;

    @Column(name = "phone", nullable = false, length = 20)
    private String phone;

    @Column(name = "cover_image", length = 500)
    private String coverImage;

    @Column(name = "google_maps_url", length = 500)
    private String googleMapsUrl;

    // Bắt buộc dùng BigDecimal (precision=2, scale=1) để khớp DECIMAL(2, 1) khi ddl-auto=validate
    @Column(name = "rating", nullable = false, precision = 2, scale = 1)
    private BigDecimal rating;

    @Column(name = "reviews_count", nullable = false)
    private Integer reviewsCount;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getOwnerId() {
        return ownerId;
    }

    public void setOwnerId(Long ownerId) {
        this.ownerId = ownerId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getStreetAddress() {
        return streetAddress;
    }

    public void setStreetAddress(String streetAddress) {
        this.streetAddress = streetAddress;
    }

    public String getWard() {
        return ward;
    }

    public void setWard(String ward) {
        this.ward = ward;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getLegacyArea() {
        return legacyArea;
    }

    public void setLegacyArea(String legacyArea) {
        this.legacyArea = legacyArea;
    }

    public String getFieldTypes() {
        return fieldTypes;
    }

    public void setFieldTypes(String fieldTypes) {
        this.fieldTypes = fieldTypes;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getCoverImage() {
        return coverImage;
    }

    public void setCoverImage(String coverImage) {
        this.coverImage = coverImage;
    }

    public String getGoogleMapsUrl() {
        return googleMapsUrl;
    }

    public void setGoogleMapsUrl(String googleMapsUrl) {
        this.googleMapsUrl = googleMapsUrl;
    }

    public BigDecimal getRating() {
        return rating;
    }

    public void setRating(BigDecimal rating) {
        this.rating = rating;
    }

    public Integer getReviewsCount() {
        return reviewsCount;
    }

    public void setReviewsCount(Integer reviewsCount) {
        this.reviewsCount = reviewsCount;
    }
}
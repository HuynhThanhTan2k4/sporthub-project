package com.sporthub.booking.repository;

import com.sporthub.booking.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    // ===== 1. LẤY CÁC ĐƠN ĐANG CHIẾM CHỖ TRONG NGÀY ĐỂ VẼ LỊCH BƯỚC 1 =====
    // Chỉ tính CONFIRMED hoặc PENDING chưa quá hạn expiresAt (đơn PENDING quá hạn tự coi là trống)
    @Query("""
            SELECT b
            FROM Booking b
            WHERE b.subFieldId IN :subFieldIds
              AND b.bookingDate = :bookingDate
              AND (
                    b.status = 'CONFIRMED'
                    OR (b.status = 'PENDING' AND b.expiresAt > :now)
                  )
            """)
    List<Booking> findActiveBookingsForSchedule(
            @Param("subFieldIds") List<Long> subFieldIds,
            @Param("bookingDate") LocalDate bookingDate,
            @Param("now") OffsetDateTime now
    );
}
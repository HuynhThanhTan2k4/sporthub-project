package com.sporthub.booking.repository;

import com.sporthub.booking.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long>, JpaSpecificationExecutor<Booking> {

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

    Optional<Booking> findByBookingCode(String bookingCode);

    boolean existsByBookingCode(String bookingCode);

    List<Booking> findByUserIdOrderByCreatedAtDesc(Long userId);

    @Modifying
    @Query("""
            UPDATE Booking b
            SET b.status = 'EXPIRED', b.updatedAt = :now
            WHERE b.status = 'PENDING' AND b.expiresAt <= :now
            """)
    int expireOverduePendingBookings(@Param("now") OffsetDateTime now);
}

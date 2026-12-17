package com.sporthub.booking.controller;

import com.sporthub.booking.dto.BookingOrderResponse;
import com.sporthub.booking.dto.CancelBookingRequest;
import com.sporthub.booking.dto.ConfirmBookingRequest;
import com.sporthub.booking.dto.HoldBookingRequest;
import com.sporthub.booking.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping("/hold")
    public ResponseEntity<BookingOrderResponse> holdBooking(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody HoldBookingRequest request
    ) {
        Long userId = jwt != null ? Long.valueOf(jwt.getSubject()) : null;
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(bookingService.holdBooking(request, userId));
    }

    @GetMapping("/{bookingCode}")
    public ResponseEntity<BookingOrderResponse> getBooking(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable String bookingCode,
            @RequestParam(required = false) String phone
    ) {
        Long userId = jwt != null ? Long.valueOf(jwt.getSubject()) : null;
        String role = jwt != null ? jwt.getClaimAsString("role") : null;
        return ResponseEntity.ok(bookingService.getBookingByCode(bookingCode, userId, role, phone));
    }

    @PostMapping("/{bookingCode}/confirm")
    public ResponseEntity<BookingOrderResponse> confirmBooking(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable String bookingCode,
            @Valid @RequestBody ConfirmBookingRequest request
    ) {
        Long userId = jwt != null ? Long.valueOf(jwt.getSubject()) : null;
        String role = jwt != null ? jwt.getClaimAsString("role") : null;
        return ResponseEntity.ok(bookingService.confirmBooking(bookingCode, request, userId, role));
    }

    @PostMapping("/{bookingCode}/cancel")
    public ResponseEntity<BookingOrderResponse> cancelBooking(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable String bookingCode,
            @Valid @RequestBody(required = false) CancelBookingRequest request
    ) {
        Long userId = jwt != null ? Long.valueOf(jwt.getSubject()) : null;
        String role = jwt != null ? jwt.getClaimAsString("role") : null;
        return ResponseEntity.ok(bookingService.cancelBooking(bookingCode, request, userId, role));
    }
}

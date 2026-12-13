
package com.movieticket.backend.controller;

import com.movieticket.backend.dto.BookingResponse;
import com.movieticket.backend.dto.CreateBookingRequest;
import com.movieticket.backend.service.BookingService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    // POST: Create booking
    @PostMapping
    public ResponseEntity<BookingResponse> createBooking(
            @Valid @RequestBody CreateBookingRequest request,
            Authentication authentication) {

        BookingResponse response =
                bookingService.createBooking(
                        request,
                        authentication.getName()
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // GET: Retrieve logged-in customer's booking history
    @GetMapping("/my")
    public ResponseEntity<List<BookingResponse>> getMyBookings(
            Authentication authentication) {

        return ResponseEntity.ok(
                bookingService.getMyBookings(
                        authentication.getName()
                )
        );
    }

    // GET: Retrieve one booking by reference
    @GetMapping("/{bookingReference}")
    public ResponseEntity<BookingResponse> getMyBooking(
            @PathVariable String bookingReference,
            Authentication authentication) {

        return ResponseEntity.ok(
                bookingService.getMyBooking(
                        bookingReference,
                        authentication.getName()
                )
        );
    }
}

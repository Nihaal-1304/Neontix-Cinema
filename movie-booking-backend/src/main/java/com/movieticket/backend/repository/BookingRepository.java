
package com.movieticket.backend.repository;

import com.movieticket.backend.entity.Booking;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    // Find booking using its unique reference
    Optional<Booking> findByBookingReference(String bookingReference);

    // Retrieve all bookings belonging to a customer
    List<Booking> findAllByUser_IdOrderByCreatedAtDesc(Long userId);

    // Retrieve confirmed bookings belonging to a customer
    List<Booking> findAllByUser_IdAndStatusOrderByCreatedAtDesc(
            Long userId,
            Booking.BookingStatus status
    );

    // Check whether a booking reference already exists
    boolean existsByBookingReference(String bookingReference);
}

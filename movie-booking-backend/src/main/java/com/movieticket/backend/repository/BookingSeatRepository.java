
package com.movieticket.backend.repository;

import com.movieticket.backend.entity.Booking;
import com.movieticket.backend.entity.BookingSeat;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BookingSeatRepository
        extends JpaRepository<BookingSeat, Long> {

    // Retrieve all seats belonging to a booking
    List<BookingSeat> findAllByBooking_IdOrderByIdAsc(
            Long bookingId
    );

    // Retrieve confirmed seats for a particular showtime
    List<BookingSeat> findAllByShowtime_IdAndBooking_Status(
            Long showtimeId,
            Booking.BookingStatus status
    );

    // Check whether a seat is already reserved for a showtime
    boolean existsByShowtime_IdAndSeat_IdAndBooking_Status(
            Long showtimeId,
            Long seatId,
            Booking.BookingStatus status
    );
}

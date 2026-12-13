
package com.movieticket.backend.repository;

import com.movieticket.backend.entity.Seat;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SeatRepository extends JpaRepository<Seat, Long> {

    // Retrieve all active seats for a screen
    List<Seat> findAllByScreen_IdAndActiveTrueOrderByRowLabelAscSeatNumberAsc(
            Long screenId
    );

    // Find a particular seat
    Optional<Seat> findByScreen_IdAndRowLabelAndSeatNumberAndActiveTrue(
            Long screenId,
            String rowLabel,
            Integer seatNumber
    );

    // Check whether a seat already exists in a screen
    boolean existsByScreen_IdAndRowLabelAndSeatNumber(
            Long screenId,
            String rowLabel,
            Integer seatNumber
    );
}

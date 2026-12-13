
package com.movieticket.backend.repository;

import com.movieticket.backend.entity.Showtime;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface ShowtimeRepository
        extends JpaRepository<Showtime, Long> {

    // Retrieve all upcoming active showtimes
    List<Showtime>
    findAllByActiveTrueAndShowDateTimeAfterOrderByShowDateTimeAsc(
            LocalDateTime currentDateTime
    );

    // Retrieve upcoming showtimes for a particular movie
    List<Showtime>
    findAllByMovie_IdAndActiveTrueAndShowDateTimeAfterOrderByShowDateTimeAsc(
            Long movieId,
            LocalDateTime currentDateTime
    );

    // Retrieve upcoming showtimes for a particular screen
    List<Showtime>
    findAllByScreen_IdAndActiveTrueAndShowDateTimeAfterOrderByShowDateTimeAsc(
            Long screenId,
            LocalDateTime currentDateTime
    );

    // Find one active showtime
    Optional<Showtime> findByIdAndActiveTrue(Long id);

    // Check for an existing screen and showtime combination
    boolean existsByScreen_IdAndShowDateTime(
            Long screenId,
            LocalDateTime showDateTime
    );

    // Lock a showtime while processing a booking transaction
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT s
        FROM Showtime s
        WHERE s.id = :id
        AND s.active = true
    """)
    Optional<Showtime> findActiveShowtimeForUpdate(
            @Param("id") Long id
    );
}

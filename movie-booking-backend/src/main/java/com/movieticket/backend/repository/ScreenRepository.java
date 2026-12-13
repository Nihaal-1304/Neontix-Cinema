
package com.movieticket.backend.repository;

import com.movieticket.backend.entity.Screen;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ScreenRepository extends JpaRepository<Screen, Long> {

    // Get all active screens
    List<Screen> findAllByActiveTrueOrderByScreenNameAsc();

    // Get active screens belonging to a cinema
    List<Screen> findAllByCinema_IdAndActiveTrueOrderByScreenNameAsc(
            Long cinemaId
    );

    // Find a specific active screen
    Optional<Screen> findByIdAndActiveTrue(Long id);
}


package com.movieticket.backend.repository;

import com.movieticket.backend.entity.Movie;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MovieRepository extends JpaRepository<Movie, Long> {

    // Get all active movies
    List<Movie> findAllByActiveTrueOrderByIdDesc();

    // Find one active movie using its ID
    Optional<Movie> findByIdAndActiveTrue(Long id);

}

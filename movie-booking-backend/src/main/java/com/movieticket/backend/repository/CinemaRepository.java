
package com.movieticket.backend.repository;

import com.movieticket.backend.entity.Cinema;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CinemaRepository extends JpaRepository<Cinema, Long> {

    // Retrieve all active cinemas
    List<Cinema> findAllByActiveTrueOrderByNameAsc();

    // Retrieve active cinemas in a particular city
    List<Cinema> findAllByCityIgnoreCaseAndActiveTrueOrderByNameAsc(
            String city
    );

}


package com.movieticket.backend.controller;

import com.movieticket.backend.dto.CinemaRequest;
import com.movieticket.backend.dto.CinemaResponse;
import com.movieticket.backend.service.CinemaService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cinemas")
public class CinemaController {

    private final CinemaService cinemaService;

    public CinemaController(CinemaService cinemaService) {
        this.cinemaService = cinemaService;
    }

    // GET: Retrieve all active cinemas
    @GetMapping
    public ResponseEntity<List<CinemaResponse>> getAllCinemas() {

        return ResponseEntity.ok(
                cinemaService.getAllCinemas()
        );
    }

    // GET: Retrieve cinemas by city
    @GetMapping("/city/{city}")
    public ResponseEntity<List<CinemaResponse>> getCinemasByCity(
            @PathVariable String city) {

        return ResponseEntity.ok(
                cinemaService.getCinemasByCity(city)
        );
    }

    // GET: Retrieve a cinema by ID
    @GetMapping("/{id}")
    public ResponseEntity<CinemaResponse> getCinemaById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                cinemaService.getCinemaById(id)
        );
    }

    // POST: Create a cinema
    @PostMapping
    public ResponseEntity<CinemaResponse> createCinema(
            @Valid @RequestBody CinemaRequest request) {

        CinemaResponse response =
                cinemaService.createCinema(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // PUT: Update a cinema
    @PutMapping("/{id}")
    public ResponseEntity<CinemaResponse> updateCinema(
            @PathVariable Long id,
            @Valid @RequestBody CinemaRequest request) {

        return ResponseEntity.ok(
                cinemaService.updateCinema(id, request)
        );
    }

    // DELETE: Soft-delete a cinema
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCinema(
            @PathVariable Long id) {

        cinemaService.deleteCinema(id);

        return ResponseEntity.noContent().build();
    }
}

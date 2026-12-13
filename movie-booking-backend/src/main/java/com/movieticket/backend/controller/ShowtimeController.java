
package com.movieticket.backend.controller;

import com.movieticket.backend.dto.ShowtimeRequest;
import com.movieticket.backend.dto.ShowtimeResponse;
import com.movieticket.backend.service.ShowtimeService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/showtimes")
public class ShowtimeController {

    private final ShowtimeService showtimeService;

    public ShowtimeController(ShowtimeService showtimeService) {
        this.showtimeService = showtimeService;
    }

    // GET: Retrieve all upcoming showtimes
    @GetMapping
    public ResponseEntity<List<ShowtimeResponse>> getAllShowtimes() {

        return ResponseEntity.ok(
                showtimeService.getAllUpcomingShowtimes()
        );
    }

    // GET: Retrieve upcoming showtimes for a movie
    @GetMapping("/movie/{movieId}")
    public ResponseEntity<List<ShowtimeResponse>> getShowtimesByMovie(
            @PathVariable Long movieId) {

        return ResponseEntity.ok(
                showtimeService.getShowtimesByMovie(movieId)
        );
    }

    // GET: Retrieve upcoming showtimes for a screen
    @GetMapping("/screen/{screenId}")
    public ResponseEntity<List<ShowtimeResponse>> getShowtimesByScreen(
            @PathVariable Long screenId) {

        return ResponseEntity.ok(
                showtimeService.getShowtimesByScreen(screenId)
        );
    }

    // GET: Retrieve a showtime by ID
    @GetMapping("/{id}")
    public ResponseEntity<ShowtimeResponse> getShowtimeById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                showtimeService.getShowtimeById(id)
        );
    }

    // POST: Create a showtime
    @PostMapping
    public ResponseEntity<ShowtimeResponse> createShowtime(
            @Valid @RequestBody ShowtimeRequest request) {

        ShowtimeResponse response =
                showtimeService.createShowtime(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // PUT: Update a showtime
    @PutMapping("/{id}")
    public ResponseEntity<ShowtimeResponse> updateShowtime(
            @PathVariable Long id,
            @Valid @RequestBody ShowtimeRequest request) {

        return ResponseEntity.ok(
                showtimeService.updateShowtime(id, request)
        );
    }

    // DELETE: Soft-delete a showtime
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteShowtime(
            @PathVariable Long id) {

        showtimeService.deleteShowtime(id);

        return ResponseEntity.noContent().build();
    }
}

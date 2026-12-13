package com.movieticket.backend.controller;

import com.movieticket.backend.dto.GenerateSeatsRequest;
import com.movieticket.backend.dto.SeatResponse;
import com.movieticket.backend.service.SeatService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/screens/{screenId}/seats")
public class SeatController {

    private final SeatService seatService;

    public SeatController(SeatService seatService) {
        this.seatService = seatService;
    }

    // GET: Retrieve seats and reservation state for an optional showtime.
    @GetMapping
    public ResponseEntity<List<SeatResponse>> getSeatsByScreen(
            @PathVariable Long screenId,
            @RequestParam(required = false) Long showtimeId) {
        return ResponseEntity.ok(seatService.getSeatsByScreen(screenId, showtimeId));
    }

    // POST: Generate seats for a screen (ADMIN only through SecurityConfig).
    @PostMapping("/generate")
    public ResponseEntity<List<SeatResponse>> generateSeats(
            @PathVariable Long screenId,
            @Valid @RequestBody GenerateSeatsRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(seatService.generateSeats(screenId, request));
    }
}

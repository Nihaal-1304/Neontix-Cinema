
package com.movieticket.backend.controller;

import com.movieticket.backend.dto.ScreenRequest;
import com.movieticket.backend.dto.ScreenResponse;
import com.movieticket.backend.service.ScreenService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/screens")
public class ScreenController {

    private final ScreenService screenService;

    public ScreenController(ScreenService screenService) {
        this.screenService = screenService;
    }

    // GET: Retrieve all active screens
    @GetMapping
    public ResponseEntity<List<ScreenResponse>> getAllScreens() {

        return ResponseEntity.ok(
                screenService.getAllScreens()
        );
    }

    // GET: Retrieve screens belonging to a cinema
    @GetMapping("/cinema/{cinemaId}")
    public ResponseEntity<List<ScreenResponse>> getScreensByCinema(
            @PathVariable Long cinemaId) {

        return ResponseEntity.ok(
                screenService.getScreensByCinema(cinemaId)
        );
    }

    // GET: Retrieve a screen by ID
    @GetMapping("/{id}")
    public ResponseEntity<ScreenResponse> getScreenById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                screenService.getScreenById(id)
        );
    }

    // POST: Create a screen
    @PostMapping
    public ResponseEntity<ScreenResponse> createScreen(
            @Valid @RequestBody ScreenRequest request) {

        ScreenResponse response =
                screenService.createScreen(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // PUT: Update a screen
    @PutMapping("/{id}")
    public ResponseEntity<ScreenResponse> updateScreen(
            @PathVariable Long id,
            @Valid @RequestBody ScreenRequest request) {

        return ResponseEntity.ok(
                screenService.updateScreen(id, request)
        );
    }

    // DELETE: Soft-delete a screen
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteScreen(
            @PathVariable Long id) {

        screenService.deleteScreen(id);

        return ResponseEntity.noContent().build();
    }
}

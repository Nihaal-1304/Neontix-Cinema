package com.movieticket.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record ScreenRequest(

        @NotNull(message = "Cinema ID is required")
        @Positive(message = "Invalid cinema ID")
        Long cinemaId,

        @NotBlank(message = "Screen name is required")
        @Size(max = 50)
        String screenName,

        @NotNull(message = "Total seats is required")
        @Positive(message = "Total seats must be positive")
        Integer totalSeats

) {
}
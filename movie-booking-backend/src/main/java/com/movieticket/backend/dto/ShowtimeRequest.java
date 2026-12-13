
package com.movieticket.backend.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ShowtimeRequest(

        @NotNull(message = "Movie ID is required")
        @Positive(message = "Invalid movie ID")
        Long movieId,

        @NotNull(message = "Screen ID is required")
        @Positive(message = "Invalid screen ID")
        Long screenId,

        @NotNull(message = "Show date and time are required")
        @Future(message = "Showtime must be in the future")
        LocalDateTime showDateTime,

        @NotNull(message = "Ticket price is required")
        @DecimalMin(value = "0.01", message = "Ticket price must be positive")
        @Digits(integer = 8, fraction = 2)
        BigDecimal ticketPrice

) {
}

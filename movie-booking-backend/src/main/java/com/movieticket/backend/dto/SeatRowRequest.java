
package com.movieticket.backend.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record SeatRowRequest(

        @NotBlank(message = "Row label is required")
        @Size(max = 5)
        String rowLabel,

        @Min(value = 1, message = "At least one seat is required")
        @Max(value = 50, message = "Maximum 50 seats per row")
        Integer seatCount,

        @NotBlank(message = "Seat type is required")
        @Pattern(
            regexp = "STANDARD|PREMIUM|RECLINER",
            message = "Invalid seat type"
        )
        String seatType

) {
}

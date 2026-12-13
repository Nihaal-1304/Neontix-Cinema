
package com.movieticket.backend.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.util.List;

public record CreateBookingRequest(

        @NotNull(message = "Showtime ID is required")
        @Positive(message = "Invalid showtime ID")
        Long showtimeId,

        @NotEmpty(message = "Select at least one seat")
        @Size(max = 8, message = "Maximum 8 seats per booking")
        List<@NotNull @Positive Long> seatIds

) {
}

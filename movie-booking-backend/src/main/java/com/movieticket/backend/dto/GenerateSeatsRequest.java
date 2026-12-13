
package com.movieticket.backend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

import java.util.List;

public record GenerateSeatsRequest(

        @NotEmpty(message = "At least one seat row is required")
        @Size(max = 20, message = "Maximum 20 rows allowed")
        List<@Valid SeatRowRequest> rows

) {
}

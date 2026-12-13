
package com.movieticket.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CinemaRequest(

        @NotBlank(message = "Cinema name is required")
        @Size(max = 150)
        String name,

        @NotBlank(message = "Address is required")
        @Size(max = 255)
        String address,

        @NotBlank(message = "City is required")
        @Size(max = 100)
        String city,

        @NotBlank(message = "State is required")
        @Size(max = 100)
        String state,

        @Size(max = 15)
        String postalCode,

        @Size(max = 20)
        String phone

) {
}


package com.movieticket.backend.dto;

public record CinemaResponse(

        Long id,

        String name,

        String address,

        String city,

        String state,

        String postalCode,

        String phone,

        boolean active

) {
}

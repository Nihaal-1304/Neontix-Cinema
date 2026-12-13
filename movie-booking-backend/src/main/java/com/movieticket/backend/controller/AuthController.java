
package com.movieticket.backend.controller;

import com.movieticket.backend.dto.LoginRequest;
import com.movieticket.backend.dto.LoginResponse;
import com.movieticket.backend.dto.RegisterRequest;
import com.movieticket.backend.service.AuthService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    // ADMIN LOGIN
    @PostMapping("/login")
    public ResponseEntity<?> adminLogin(
            @Valid @RequestBody LoginRequest request) {

        try {
            LoginResponse response = authService.login(request);

            return ResponseEntity.ok(response);

        } catch (BadCredentialsException exception) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body("Invalid email or password");

        } catch (DisabledException exception) {

            return ResponseEntity
                    .status(HttpStatus.FORBIDDEN)
                    .body("Your account is disabled");
        }
    }

    // CUSTOMER REGISTRATION
    @PostMapping("/register")
    public ResponseEntity<LoginResponse> register(
            @Valid @RequestBody RegisterRequest request) {

        LoginResponse response =
                authService.register(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // CUSTOMER LOGIN
    @PostMapping("/customer/login")
    public ResponseEntity<?> customerLogin(
            @Valid @RequestBody LoginRequest request) {

        try {
            LoginResponse response =
                    authService.customerLogin(request);

            return ResponseEntity.ok(response);

        } catch (BadCredentialsException exception) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body("Invalid email or password");

        } catch (DisabledException exception) {

            return ResponseEntity
                    .status(HttpStatus.FORBIDDEN)
                    .body("Your account is disabled");
        }
    }
}
